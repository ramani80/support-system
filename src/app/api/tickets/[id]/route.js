import dbConnect from '../../../lib/mongodb';
import Ticket from '../../../models/Ticket';
import Agent from '../../../models/Agent'; // Import your Agent model
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    await dbConnect();
    const data = await req.json();
    // If assignedTo is provided as an email, convert it to an ObjectId
    if (data.assignedTo) {
      const agent = await Agent.findOne({ email: data.assignedTo });
      if (agent) {
        data.assignedTo = agent._id;
      } else {
        // Handle case where agent email is not found, e.g., set to null or throw error
        console.warn(`Agent with email ${data.assignedTo} not found. Setting assignedTo to null.`);
        data.assignedTo = null;
      }
    }
    const ticket = await Ticket.create(data);
    return NextResponse.json({ success: true, data: ticket });
  } catch (error) {
    console.error("Error creating ticket:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req, context) {
  try {
    await dbConnect();
    const { params } = context;
    // Await params to ensure it's resolved before accessing properties
    const resolvedParams = await params; 
    const ticket = await Ticket.findById(resolvedParams.id)
                               .populate('assignedTo', 'name email'); // Populate agent's name and email

    if (!ticket) {
      return NextResponse.json({ success: false, error: "Ticket not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: ticket });
  } catch (error) {
    console.error("Error fetching single ticket:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req, context) {
  await dbConnect();
  const { params } = context;
  // Await params to ensure it's resolved before accessing properties
  const resolvedParams = await params; 
  const data = await req.json();

  try {
    // If assignedTo is provided in the request body, find the agent's _id
    if (data.assignedTo) {
      const agent = await Agent.findOne({ email: data.assignedTo });
      if (agent) {
        data.assignedTo = agent._id; // Replace email with agent's ObjectId
      } else {
        // If agent not found, set assignedTo to null or handle as an error
        console.warn(`Agent with email ${data.assignedTo} not found during update. Setting assignedTo to null.`);
        data.assignedTo = null;
      }
    } else if (data.assignedTo === null) {
        // Explicitly allow unassigning an agent by setting assignedTo to null
        data.assignedTo = null;
    }

    const updatedTicket = await Ticket.findByIdAndUpdate(
      resolvedParams.id,
      data,
      { new: true, runValidators: true }
    );

    if (!updatedTicket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updatedTicket });
  } catch (error) {
    console.error("Error updating ticket:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, context) {
  try {
    await dbConnect();
    const { params } = context;
    // Await params to ensure it's resolved before accessing properties
    const resolvedParams = await params; 
    const deleted = await Ticket.findByIdAndDelete(resolvedParams.id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Ticket deleted successfully' });
  } catch (error) {
    console.error("Error deleting ticket:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}