import dbConnect from '../../lib/mongodb';
import Ticket from '../../models/Ticket';
import { NextResponse } from 'next/server'; // Assuming you're using Next.js App Router

export async function GET() {
  try {
    await dbConnect();
    // Populate the 'assignedTo' field to get agent's name
    const tickets = await Ticket.find().sort({ createdAt: -1 })
                                .populate('assignedTo', 'name'); // Select 'name' field from the Agent model

    return NextResponse.json(tickets);
  } catch (error) {
    console.error("Error fetching all tickets:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const data = await req.json();
    // The POST request to /api/tickets will typically create a new ticket.
    // If assignedTo is part of the initial creation, ensure it's an ObjectId.
    // You might need to add agent lookup logic here too if tickets are created with agent emails.
    const ticket = await Ticket.create(data);
    return NextResponse.json(ticket);
  } catch (error) {
    console.error("Error creating new ticket:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}