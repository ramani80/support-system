import { NextResponse } from 'next/server';
import dbConnect from '../../lib/mongodb'; // Default import for dbConnect
import Company from '../../models/Company';

// GET handler: Fetch all companies
export async function GET() {
  try {
    await dbConnect(); // Connect to the database
    const companies = await Company.find({}); // Fetch all companies
    return NextResponse.json(companies, { status: 200 }); // Return companies with 200 OK
  } catch (error) {
    console.error('Error fetching companies:', error.message);
    // Return a 500 Internal Server Error for unexpected errors
    return NextResponse.json({ error: 'Failed to fetch companies' }, { status: 500 });
  }
}

// POST handler: Create a new company
export async function POST(req) {
  try {
    await dbConnect(); // Connect to the database
    const body = await req.json(); // Parse the request body

    const company = new Company(body); // Create a new Company instance
    await company.save(); // Save the new company to the database

    return NextResponse.json(company, { status: 201 }); // Return the created company with 201 Created status
  } catch (error) {
    console.error('Error creating company:', error);
    // Return a 500 Internal Server Error, including the error message from Mongoose validation if available
    return NextResponse.json({ error: error.message || 'Failed to create company' }, { status: 500 });
  }
}
