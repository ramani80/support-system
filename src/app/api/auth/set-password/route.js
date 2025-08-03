// src/app/api/auth/set-password/route.js
import dbConnect from '../../../lib/mongodb';
import Agent from '../../../models/Agent';
import User from '../../../models/User';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function POST(request) {
    await dbConnect();
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { email, token, newPassword } = await request.json();

        if (!email || !token || !newPassword) {
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({ success: false, message: 'Required fields are missing.' }, { status: 400 });
        }

        // 1. Find the agent with a matching, unexpired, and unactivated token
        const agent = await Agent.findOne({
            email,
            activationToken: token,
            activationTokenExpires: { $gt: new Date() },
            isActivated: false,
        }).session(session);

        if (!agent) {
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({ success: false, message: 'Invalid or expired activation link.' }, { status: 400 });
        }

        // 2. Find the corresponding User document
        const user = await User.findById(agent.userId).session(session);

        if (!user) {
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({ success: false, message: 'User not found.' }, { status: 404 });
        }

        // 3. Update the user's password
        user.password = newPassword; // The pre-save hook on the User model should handle hashing
        await user.save({ session });

        // 4. Update the agent profile to activate the account and clear the token
        agent.activationToken = undefined;
        agent.activationTokenExpires = undefined;
        agent.isActivated = true;
        await agent.save({ session });

        // 5. Commit the transaction
        await session.commitTransaction();
        session.endSession();

        return NextResponse.json({ success: true, message: 'Password set successfully.' }, { status: 200 });

    } catch (err) {
        console.error('Password reset error (transaction will be aborted):', err);
        await session.abortTransaction();
        session.endSession();

        if (err.name === 'ValidationError') {
            const errors = Object.keys(err.errors).map(key => err.errors[key].message);
            return NextResponse.json({ success: false, message: `Validation failed: ${errors.join(', ')}` }, { status: 400 });
        }

        return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 });
    }
}