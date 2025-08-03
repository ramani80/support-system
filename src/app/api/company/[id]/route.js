import dbConnect from '../../../lib/mongodb';
import Company from '../../../models/Company'; // Corrected import path
import { NextResponse } from 'next/server'; // Import NextResponse for consistent responses

// GET handler: Fetch a single company by ID
export async function GET(req, context) {
  await dbConnect(); // Connect to the database

  // Await context.params before destructuring 'id'
  const { id } = await context.params;

  try {
    const company = await Company.findById(id);

    if (!company) {
      // If no company is found, return a 404 Not Found response
      return NextResponse.json({ message: 'Company not found' }, { status: 404 });
    }

    // Return the found company with a 200 OK status
    return NextResponse.json(company, { status: 200 });
  } catch (error) {
    console.error(`Error fetching company with ID ${id}:`, error);
    // Return a 500 Internal Server Error for unexpected errors
    return NextResponse.json({ error: 'Failed to fetch company' }, { status: 500 });
  }
}

// PUT handler: Update a company by ID
export async function PUT(req, context) {
  await dbConnect(); // Connect to the database

  // Await context.params before destructuring 'id'
  const { id } = await context.params;
  const body = await req.json(); // Parse the request body

  try {
    // Find and update the company.
    // `new: true` returns the updated document.
    // `runValidators: true` applies schema validators during update.
    const updatedCompany = await Company.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedCompany) {
      // If no company is found to update, return a 404 Not Found response
      return NextResponse.json({ message: 'Company not found' }, { status: 404 });
    }

    // Return the updated company with a 200 OK status
    return NextResponse.json(updatedCompany, { status: 200 });
  } catch (error) {
    console.error(`Error updating company with ID ${id}:`, error);
    // Return a 500 Internal Server Error for unexpected errors or validation failures
    return NextResponse.json({ error: error.message || 'Failed to update company' }, { status: 500 });
  }
}

// DELETE handler: Delete a company by ID
export async function DELETE(req, context) {
  await dbConnect(); // Connect to the database

  // Await context.params before destructuring 'id'
  const { id } = await context.params;

  try {
    const deletedCompany = await Company.findByIdAndDelete(id);

    if (!deletedCompany) {
      // If no company is found to delete, return a 404 Not Found response
      return NextResponse.json({ message: 'Company not found' }, { status: 404 });
    }

    // Return a success message with a 200 OK status
    return NextResponse.json({ message: 'Company deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error(`Error deleting company with ID ${id}:`, error);
    // Return a 500 Internal Server Error for unexpected errors
    return NextResponse.json({ error: 'Failed to delete company' }, { status: 500 });
  }
}
