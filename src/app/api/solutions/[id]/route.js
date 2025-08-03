import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import Solution from '../../../models/solution';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

// GET /api/solutions/[id] - Get a specific solution
export async function GET(req, { params }) {
  try {
    await dbConnect();

    const { id } = params;
    
    const solution = await Solution.findById(id)
      .populate('createdBy', 'name email')
      .lean();

    if (!solution) {
      return NextResponse.json(
        { success: false, error: 'Solution not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: solution });
  } catch (error) {
    console.error('Error fetching solution:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch solution' },
      { status: 500 }
    );
  }
}

// PATCH /api/solutions/[id] - Update a specific solution
export async function PATCH(req, { params }) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = params;
    const data = await req.json();

    // Find the existing solution
    const existingSolution = await Solution.findById(id);
    if (!existingSolution) {
      return NextResponse.json(
        { success: false, error: 'Solution not found' },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (existingSolution.createdBy.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized to update this solution' },
        { status: 403 }
      );
    }

    // Update the solution
    const updatedSolution = await Solution.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    return NextResponse.json(
      { success: true, data: updatedSolution },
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

// DELETE /api/solutions/[id] - Delete a specific solution
export async function DELETE(req, { params }) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = params;

    // Find the solution
    const solution = await Solution.findById(id);
    if (!solution) {
      return NextResponse.json(
        { success: false, error: 'Solution not found' },
        { status: 404 }
      );
    }

    // Check if user is the creator
    if (solution.createdBy.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized to delete this solution' },
        { status: 403 }
      );
    }

    await Solution.findByIdAndDelete(id);

    return NextResponse.json(
      { success: true, message: 'Solution deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting solution:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete solution' },
      { status: 500 }
    );
  }
}