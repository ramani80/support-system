// src/app/api/agents/route.js
import dbConnect from '../../lib/mongodb';
import User from '../../models/User';
import Agent from '../../models/Agent';
import Group from '../../models/Group';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import crypto from 'crypto'; // Import the crypto module for generating tokens
import { sendActivationEmail } from '../../lib/emailService'; // Import the email service

export async function POST(request) {
    await dbConnect();
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const body = await request.json();

        const {
            name,
            email,
            password,
            role,
            agentType,
            workType,
            profileImage,
            timezone,
            language,
            signature,
            roles,
            ticketVisibility,
            groups: groupNameFromRequest,
            company,
            phoneNumber,
            department,
            location,
        } = body;

        console.log('Starting execution for email:', email);

        if (!name || !email || !password || !role) {
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({ success: false, message: 'Core fields (name, email, password, role) are required.' }, { status: 400 });
        }

        console.log('1. Checking for existing user...');
        const existingUser = await User.findOne({ email }).session(session);
        if (existingUser) {
            console.log('ERROR: User found, aborting transaction.');
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({ success: false, message: 'A user with this email already exists.' }, { status: 409 });
        }
        console.log('1. User check complete. No existing user found.');

        let groupObjectId = null;
        if (groupNameFromRequest && groupNameFromRequest !== 'none') {
            console.log(`Attempting to find group with name: "${groupNameFromRequest}"`);
            const foundGroup = await Group.findOne({ name: groupNameFromRequest }).session(session);
            if (foundGroup) {
                groupObjectId = foundGroup._id;
            } else {
                console.warn(`Group "${groupNameFromRequest}" NOT FOUND.`);
            }
        }
        
        console.log('2. Creating and saving newUser...');
        const newUser = new User({ name, email, password, role });
        await newUser.save({ session });
        console.log('2. newUser saved successfully. ID:', newUser._id);

        if (['agent', 'admin', 'superadmin'].includes(newUser.role)) {
            console.log('3. Creating and saving newAgentProfile...');
            
            // --- NEW: Generate Activation Token and Expiration ---
            const activationToken = crypto.randomBytes(32).toString('hex');
            const activationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now

            const newAgentProfile = new Agent({ 
                userId: newUser._id,
                email,
                agentType,
                workType,
                profileImage,
                timezone,
                language,
                signature,
                roles,
                ticketVisibility,
                group: groupObjectId,
                company,
                phoneNumber,
                department,
                location,
                activationToken, // Save the new token
                activationTokenExpires, // Save the new expiration time
                isActivated: false, // Ensure the account is marked as not activated
            });
            await newAgentProfile.save({ session });
            console.log('3. newAgentProfile saved successfully. ID:', newAgentProfile._id);

            if (groupObjectId) {
                await Group.findByIdAndUpdate(
                    groupObjectId,
                    { $addToSet: { agents: newAgentProfile._id } },
                    { new: true, runValidators: true, session }
                );
            }
            
            // --- NEW: Send Activation Email ---
            const activationLink = `${process.env.NEXTAUTH_URL}/activate-account?token=${activationToken}`;
            try {
                await sendActivationEmail(email, name, activationLink);
            } catch (emailError) {
                console.error('Failed to send activation email. Aborting transaction.', emailError);
                throw new Error('Failed to send activation email.'); // This will trigger the catch block below
            }
        }

        console.log('4. Committing transaction...');
        await session.commitTransaction();
        session.endSession();
        console.log('4. Transaction committed successfully.');

        return NextResponse.json({ success: true, message: 'User and agent profile created successfully. Activation email sent.' }, { status: 201 });

    } catch (err) {
        console.error('--- A serious error occurred! ---');
        console.error('Create agent error (transaction will be aborted):', err);
        await session.abortTransaction();
        session.endSession();

        if (err.name === 'ValidationError') {
            const errors = Object.keys(err.errors).map(key => err.errors[key].message);
            return NextResponse.json({ success: false, message: `Validation failed: ${errors.join(', ')}` }, { status: 400 });
        }

        if (err.code === 11000) {
            return NextResponse.json({ success: false, message: 'A user with this email already exists.' }, { status: 409 });
        }

        if (err.message === 'Failed to send activation email.') {
            return NextResponse.json({ success: false, message: 'User created, but failed to send activation email. Please try again later.' }, { status: 500 });
        }

        return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 });
    }
}
// --- GET method (for fetching agents for AgentListPage) ---
// This method does not modify data, so it remains unchanged.
export async function GET() {
    try {
        await dbConnect();

        const agents = await Agent.find({})
            .populate({
                path: 'userId',
                model: User,
                select: 'name email role',
            })
            .populate({
                path: 'group',
                model: Group,
                select: 'name',
            })
            .lean();

        const formattedAgents = agents.map(agent => ({
            _id: agent._id,
            profileImage: agent.profileImage,
            email: agent.userId?.email || 'N/A',
            name: agent.userId?.name || 'N/A',
            role: agent.userId?.role || 'N/A',
            agentType: agent.agentType,
            language: agent.language,
            roles: agent.roles,
            group: agent.group ? { _id: agent.group._id, name: agent.group.name } : null,
            workType: agent.workType,
            timezone: agent.timezone,
            signature: agent.signature,
            ticketVisibility: agent.ticketVisibility,
            phoneNumber: agent.phoneNumber,
            department: agent.department,
            location: agent.location,
            isActivated: agent.isActivated,
        }));

        return NextResponse.json(formattedAgents, { status: 200 });
    } catch (error) {
        console.error('Failed to fetch agents:', error);
        return NextResponse.json({ error: 'Failed to fetch agents' }, { status: 500 });
    }
}