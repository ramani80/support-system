// src/app/api/agents/[id]/route.js
import dbConnect from '../../../lib/mongodb';
import Agent from '../../../models/Agent';
import Group from '../../../models/Group'; // Import the Group model
import User from '../../../models/User'; // Import the User model
import { NextResponse } from 'next/server'; // Needed for Response.json in Next.js App Router

// GET agent by ID
export async function GET(request, context) {
  try {
    await dbConnect();
    const { params } = context;
    const resolvedParams = await params;

    // Populate the 'group' field AND 'userId' field
    const agent = await Agent.findById(resolvedParams.id)
      .populate('group', 'name') // Populate group name with only the 'name' field
      .populate({
        path: 'userId', // Path to the User reference in the Agent model
        model: User,    // The model to use for population
        select: 'name email role', // Select only necessary fields from User
      })
      .lean(); // Use .lean() for performance as we're just reading data

    if (!agent) {
      return NextResponse.json({ success: false, message: 'Agent not found' }, { status: 404 });
    }

    // Flatten the agent data for the frontend to easily consume
    // This ensures fields like email, name, and role (from userId) are at the top level
    const formattedAgent = {
      _id: agent._id, // Agent's own ID
      profileImage: agent.profileImage,
      email: agent.userId?.email || '', // Get email from populated User, default to empty string
      name: agent.userId?.name || '',   // Get name from populated User, default to empty string
      role: agent.userId?.role || '',   // Get role from populated User, default to empty string
      agentType: agent.agentType,
      language: agent.language,
      roles: agent.roles, // Agent-specific roles array
      group: agent.group ? { _id: agent.group._id, name: agent.group.name } : null, // Ensure group is an object with name or null
      workType: agent.workType,
      timezone: agent.timezone,
      signature: agent.signature,
      ticketVisibility: agent.ticketVisibility,
      phoneNumber: agent.phoneNumber,
      department: agent.department,
      location: agent.location,
      isActivated: agent.isActivated,
      // Add any other agent-specific fields that the edit form needs
    };

    // Return the formatted agent data with success flag for consistency
    return NextResponse.json({ success: true, data: formattedAgent }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch agent by ID:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch agent' }, { status: 500 });
  }
}

// UPDATE agent by ID
export async function PUT(request, context) {
  try {
    await dbConnect();
    const { params } = context;
    const resolvedParams = await params;
    const data = await request.json();

    // Fetch the current agent to determine the old group ID before update
    const currentAgent = await Agent.findById(resolvedParams.id);
    if (!currentAgent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Get the old group ID (convert to string for strict comparison)
    const oldGroupId = currentAgent.group ? currentAgent.group.toString() : null;

    let newAssignedGroupId = null; // Variable to hold the ObjectId of the new group

    // Handle group assignment from frontend payload (expects data.groups as an array of names)
    if (data.groups && Array.isArray(data.groups) && data.groups.length > 0 && data.groups[0] !== 'none') {
      const groupName = data.groups[0];
      const group = await Group.findOne({ name: groupName }); // Find group by name
      if (group) {
        data.group = group._id; // Set agent's 'group' field to the found Group's ObjectId
        newAssignedGroupId = group._id.toString(); // Store the new group's ObjectId as string
      } else {
        console.warn(`Group with name "${groupName}" not found during PUT. Agent group will be set to null.`);
        data.group = null; // If group name not found, set agent's group to null
      }
      delete data.groups; // Remove the temporary 'groups' array from the update payload
    } else {
      data.group = null; // If no group is selected or 'none' is explicitly sent, unassign agent from group
    }

    // Perform the update on the Agent document
    const updatedAgent = await Agent.findByIdAndUpdate(resolvedParams.id, data, { new: true });

    if (!updatedAgent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // NEW LOGIC: Manage Group's 'agents' array based on group changes
    // Compare old group and new group IDs to determine if a change occurred
    if (oldGroupId !== newAssignedGroupId) {
      // If agent was previously in a group, remove them from that group's 'agents' array
      if (oldGroupId) {
        await Group.findByIdAndUpdate(
          oldGroupId,
          { $pull: { agents: updatedAgent._id } }, // Remove agent's ID from the old group
          { new: true }
        );
        console.log(`Agent ${updatedAgent._id} removed from old group ${oldGroupId}`);
      }
      // If agent is now assigned to a new group, add them to that group's 'agents' array
      if (newAssignedGroupId) {
        await Group.findByIdAndUpdate(
          newAssignedGroupId,
          { $addToSet: { agents: updatedAgent._id } }, // Add agent's ID (using $addToSet prevents duplicates)
          { new: true, runValidators: true } // runValidators ensures schema validations are applied
        );
        console.log(`Agent ${updatedAgent._id} added to new group ${newAssignedGroupId}`);
      }
    }
    // END NEW LOGIC

    // Populate the response of the PUT for consistency with GET, showing the group name
    // Re-fetch and populate to ensure the response contains the latest populated data
    const populatedAgent = await Agent.findById(updatedAgent._id)
      .populate('group', 'name')
      .populate({
        path: 'userId', // Populate userId for consistency if needed on client after update
        model: User,
        select: 'name email role',
      })
      .lean(); // Use lean for performance

    // Flatten the populated agent for the response
    const formattedUpdatedAgent = {
      _id: populatedAgent._id,
      profileImage: populatedAgent.profileImage,
      email: populatedAgent.userId?.email || '',
      name: populatedAgent.userId?.name || '',
      role: populatedAgent.userId?.role || '',
      agentType: populatedAgent.agentType,
      language: populatedAgent.language,
      roles: populatedAgent.roles,
      group: populatedAgent.group ? { _id: populatedAgent.group._id, name: populatedAgent.group.name } : null,
      workType: populatedAgent.workType,
      timezone: populatedAgent.timezone,
      signature: populatedAgent.signature,
      ticketVisibility: populatedAgent.ticketVisibility,
      phoneNumber: populatedAgent.phoneNumber,
      department: populatedAgent.department,
      location: populatedAgent.location,
      isActivated: populatedAgent.isActivated,
    };


    return NextResponse.json({ success: true, data: formattedUpdatedAgent }, { status: 200 });
  } catch (err) {
    console.error('Update agent error:', err);
    // Handle Mongoose validation errors specifically
    if (err.name === 'ValidationError') {
      const errors = Object.keys(err.errors).map(key => err.errors[key].message);
      return NextResponse.json({ success: false, message: `Validation failed: ${errors.join(', ')}` }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Update failed', details: err.message }, { status: 500 });
  }
}

// DELETE agent by ID
export async function DELETE(request, context) {
  try {
    await dbConnect();
    const { params } = context;
    const resolvedParams = await params;

    // Fetch the agent *before* deleting to get their group ID and userId
    const agentToDelete = await Agent.findById(resolvedParams.id);
    if (!agentToDelete) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    const userIdToDelete = agentToDelete.userId; // Get the associated userId

    // Delete the Agent document
    await Agent.findByIdAndDelete(resolvedParams.id);
    console.log(`Agent ${resolvedParams.id} deleted.`);

    // NEW LOGIC: Delete the associated User document
    if (userIdToDelete) {
      await User.findByIdAndDelete(userIdToDelete);
      console.log(`Associated User ${userIdToDelete} deleted.`);
    }
    // END NEW LOGIC

    // NEW LOGIC: Remove the deleted agent's ID from their assigned Group's 'agents' array
    if (agentToDelete.group) { // Only if the agent was assigned to a group
      await Group.findByIdAndUpdate(
        agentToDelete.group, // The group's _id
        { $pull: { agents: agentToDelete._id } }, // Remove the agent's _id from the 'agents' array
        { new: true }
      );
      console.log(`Agent ${agentToDelete._id} removed from group ${agentToDelete.group}`);
    }
    // END NEW LOGIC

    return NextResponse.json({ success: true, message: 'Agent and associated user deleted successfully' }, { status: 200 });
  } catch (err) {
    console.error('Delete error:', err);
    return NextResponse.json({ success: false, error: 'Delete failed', details: err.message }, { status: 500 });
  }
}
