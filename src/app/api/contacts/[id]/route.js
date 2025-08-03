// app/api/contacts/[id]/route.js
import dbConnect from '../../../lib/mongodb';
import Contact from '../../../models/Contact';
import Company from '../../../models/Company'; // <--- IMPORTANT: Ensure Company model is imported here


export async function GET(req, context) {
  await dbConnect(); // Connect to the MongoDB database
  // Await context.params to resolve the Promise before destructuring
  const { id } = await context.params; // FIX: Await context.params

  try {
    // Find the contact by ID and POPULATE the 'company' field
    // This line is crucial for fetching the company object instead of just its ID.
    const contact = await Contact.findById(id).populate('company');
    if (!contact) {
      return Response.json({ message: 'Contact not found' }, { status: 404 }); // Return 404 if contact is not found
    }
    return Response.json(contact, { status: 200 }); // Return the contact with a 200 OK status
  } catch (error) {
    console.error('Error fetching contact by ID:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 }); // Handle server errors
  }
}


export async function PUT(req, context) {
  await dbConnect(); // Connect to the MongoDB database
  // Await context.params to resolve the Promise before destructuring
  const { id } = await context.params; // FIX: Await context.params
  const body = await req.json(); // Parse the request body as JSON

  try {
    let companyId = null; // Initialize companyId to null

    if (body.company) {
      if (typeof body.company === 'object' && body.company._id) {
        // If body.company is already a populated object (e.g., from an edit form that didn't change company), use its _id
        companyId = body.company._id;
      } else if (typeof body.company === 'string' && body.company.length > 0) {
        // If body.company is a string, assume it's a company name and find its _id
        const companyDoc = await Company.findOne({ name: body.company });
        if (!companyDoc) {
          return Response.json({ message: 'Company not found' }, { status: 400 });
        }
        companyId = companyDoc._id;
      }
      // If body.company is an empty string, companyId remains null, which is desired.
    }

    // Update the contact by ID with the new data, ensuring companyId is correctly set
    const updatedContact = await Contact.findByIdAndUpdate(
      id,
      { ...body, company: companyId }, // Use the resolved companyId
      { new: true, runValidators: true } // Return the updated document and run schema validators
    ).populate('company'); // <--- IMPORTANT: Populate company to return full details in the response

    if (!updatedContact) {
      return Response.json({ message: 'Contact not found' }, { status: 404 }); // Return 404 if contact is not found
    }

    return Response.json(updatedContact, { status: 200 }); // Return the updated contact with a 200 OK status
  } catch (error) {
    console.error('Error updating contact:', error);
    // Handle validation errors or other update issues
    return Response.json({ message: error.message || 'Failed to update contact' }, { status: 500 });
  }
}


export async function DELETE(req, context) {
  await dbConnect(); // Connect to the MongoDB database
  // Await context.params to resolve the Promise before destructuring
  const { id } = await context.params; // FIX: Await context.params

  try {
    // Find and delete the contact by ID
    const deletedContact = await Contact.findByIdAndDelete(id);

    if (!deletedContact) {
      return Response.json({ message: 'Contact not found' }, { status: 404 }); // Return 404 if contact is not found
    }

    return Response.json({ message: 'Contact deleted successfully' }, { status: 200 }); // Return success message with a 200 OK status
  } catch (error) {
    console.error('Error deleting contact:', error);
    return Response.json({ message: 'Internal server error' }, { status: 500 }); // Handle server errors
  }
}
