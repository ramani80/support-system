// src/app/api/groups/[id]/route.js
import  dbConnect  from '../../../lib/mongodb';
import Group from '../../../models/Group';

export async function GET(req, { params }) {
  try {
    await dbConnect();
    const { id } = params;
    const group = await Group.findById(id);
    if (!group) {
      return Response.json({ success: false, error: 'Group not found' }, { status: 404 });
    }
    return Response.json({ success: true, data: group }, { status: 200 });
  } catch (err) {
    console.error('Error fetching group:', err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await dbConnect();
    const { id } = params;
    const data = await req.json();
    const updatedGroup = await Group.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!updatedGroup) {
      return Response.json({ success: false, error: 'Group not found' }, { status: 404 });
    }
    return Response.json({ success: true, message: 'Group updated successfully', data: updatedGroup }, { status: 200 });
  } catch (err) {
    console.error('Error updating group:', err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await dbConnect();
    const { id } = params;
    const deletedGroup = await Group.findByIdAndDelete(id);
    if (!deletedGroup) {
      return Response.json({ success: false, error: 'Group not found' }, { status: 404 });
    }
    return Response.json({ success: true, message: 'Group deleted successfully' }, { status: 200 });
  } catch (err) {
    console.error('Error deleting group:', err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}