// src/app/api/groups/route.js
import dbConnect from '../../lib/mongodb';
import Group from '../../models/Group';
import Agent from '../../models/Agent'; // <-- Import Agent model to work with it if you keep ref: 'Agent'

export async function POST(req) {
  try {
    await dbConnect();
    const data = await req.json();
    const group = new Group(data);
    await group.save();
    return Response.json({ success: true, message: 'Group created successfully', data: group }, { status: 201 });
  } catch (err) {
    console.error('Error creating group:', err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await dbConnect();

    // Option 1: Using .populate() and then mapping to count (simpler for small-medium agent lists)
    const groups = await Group.find({})
                              .populate('agents', '_id'); // Populate only the _id of agents to count them

    // Transform the groups to include the activeAgents count
    const groupsWithAgentCount = groups.map(group => {
        // Mongoose document might need .lean() to be mutable, or convert to plain object
        const groupObject = group.toObject(); // Convert Mongoose document to plain JS object

        // The 'agents' array here will contain agent _id's because we populated with '_id'
        groupObject.activeAgents = groupObject.agents ? groupObject.agents.length : 0;

        // Optionally, you might want to remove the raw 'agents' array from the response
        delete groupObject.agents;

        return groupObject;
    });

    return Response.json({ success: true, data: groupsWithAgentCount }, { status: 200 });

    /*
    // Option 2: Using Mongoose Aggregation (more performant for very large agent lists)
    // This is more complex but directly calculates the count in the DB.
    const groups = await Group.aggregate([
      {
        $lookup: {
          from: 'agents', // The collection name for your Agent model (usually pluralized, lowercase)
          localField: 'agents', // The field in the Group model
          foreignField: '_id', // The field in the 'agents' collection
          as: 'populatedAgents' // Temporary field to hold the joined agents
        }
      },
      {
        $addFields: {
          activeAgents: { $size: '$populatedAgents' } // Calculate the size of the array
        }
      },
      {
        $project: {
          populatedAgents: 0, // Exclude the raw populatedAgents array from the final output
          // Include all other fields you want to return, e.g.,
          name: 1,
          description: 1,
          businessHours: 1,
          createdAt: 1,
          updatedAt: 1,
          __v: 1 // Include other fields if needed
        }
      }
    ]);

    return Response.json({ success: true, data: groups }, { status: 200 });
    */

  } catch (err) {
    console.error('Error fetching groups:', err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}