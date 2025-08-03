// app/api/contacts/route.js
import dbConnect from '../../lib/mongodb';
import Contact from '../../models/Contact';
import Company from '../../models/Company'; // <--- IMPORTANT: Ensure Company model is imported here


export async function GET() {
  await dbConnect(); // Connect to the MongoDB database

  try {
    // Find all contacts and POPULATE the 'company' field to get company details
    // This line is crucial for fetching the company object instead of just its ID.
    const contacts = await Contact.find({}).populate('company');
    return Response.json(contacts, { status: 200 }); // Return contacts with a 200 OK status
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 }); // Handle server errors
  }
}

 
export async function POST(req) {
  await dbConnect(); // Connect to the MongoDB database

  try {
    const data = await req.json(); // Parse the request body as JSON

    // If a company name is provided, find its ObjectId
    let companyId = null;
    if (data.company) {
      const companyDoc = await Company.findOne({ name: data.company });
      if (!companyDoc) {
        // If company not found, return a 400 error
        return Response.json({ message: 'Company not found' }, { status: 400 });
      }
      companyId = companyDoc._id; // Get the ObjectId of the company
    }

    // Create the new contact with the company ObjectId
    const newContact = await Contact.create({ ...data, company: companyId });

    // After creating, you might want to populate it for the response if needed
    // For POST, it's common to return the newly created resource, often populated
    const populatedContact = await Contact.findById(newContact._id).populate('company');

    return Response.json(populatedContact, { status: 201 }); // Return the created contact with a 201 Created status
  } catch (error) {
    console.error('Error creating contact:', error);
    // Handle validation errors or other creation issues
    return Response.json({ message: error.message || 'Failed to create contact' }, { status: 500 });
  }
}
