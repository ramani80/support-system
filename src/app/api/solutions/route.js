import { NextResponse } from 'next/server';
import  dbConnect from '../../lib/mongodb';
import Solution from '../../models/solution';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export const config = {
  runtime: 'edge',
};

// GET /api/solutions - Get all solutions
export async function GET(req) {
  try {
    await dbConnect();


    const { searchParams } = new URL(req.url);
    const hierarchy = searchParams.get('hierarchy');
    const published = searchParams.get('published');
    
    let query = {};
    if (hierarchy) query.hierarchy = hierarchy;
    if (published) query.published = published === 'true';

    const solutions = await Solution.find(query)
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email');

    return NextResponse.json({ success: true, data: solutions });
  } catch (error) {
    console.error('Error fetching solutions:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch solutions' },
      { status: 500 }
    );
  }
}

// POST /api/solutions - Create a new solution
// /api/solutions route.js (POST)
export async function POST(req) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await req.json();
    // Add the current user as creator
    data.createdBy = session.user.id; // <-- make sure this matches your User _id

    const solution = await Solution.create(data);

    return NextResponse.json(
      { success: true, data: solution },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating solution:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create solution' },
      { status: 500 }
    );
  }
}

// PATCH /api/solutions/:id - Update an existing solution
export async function PATCH(req) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = req.query;
    const data = await req.json();

    // Ensure the solution exists
    const existingSolution = await Solution.findById(id);
    if (!existingSolution) {
      return NextResponse.json(
        { success: false, error: 'Solution not found' },
        { status: 404 }
      );
    }

    // Ensure the user is the creator of the solution
    if (existingSolution.createdBy.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Update the solution
    Object.assign(existingSolution, data);
    await existingSolution.save();

    return NextResponse.json(
      { success: true, data: existingSolution },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating solution:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update solution' },
      { status: 500 }
    );
  }
}
