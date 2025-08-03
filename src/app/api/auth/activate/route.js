// src/app/api/auth/activate/route.js
import dbConnect from '../../../lib/mongodb';
import Agent from '../../../models/Agent';
import { NextResponse } from 'next/server';

/**
 * Handles GET requests to verify an activation token.
 * This route is hit when a user clicks the activation link in their email.
 * It checks if the token is valid and not expired, and if the account is not already activated.
 * If valid, it returns the agent's email, which is then used by the frontend to redirect
 * to the password setting page.
 *
 * @param {Request} request - The incoming Next.js request object.
 * @returns {NextResponse} - JSON response indicating success or error.
 */
export async function GET(request) {
  await dbConnect(); // Connect to the MongoDB database

  // Extract the 'token' query parameter from the URL
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  // If no token is provided, return a 400 Bad Request error
  if (!token) {
    return NextResponse.json({ error: 'Activation token is missing.' }, { status: 400 });
  }

  try {
    // Find an agent with the provided activation token
    // Ensure the token has not expired ($gt: new Date())
    // Ensure the account is not already activated (isActivated: false)
    const agent = await Agent.findOne({
      activationToken: token,
      activationTokenExpires: { $gt: new Date() }, // Check if token is still valid (greater than current date)
      isActivated: false // Ensure the account has not been activated yet
    });

    // If no agent is found with a valid, unexpired, unactivated token
    if (!agent) {
      return NextResponse.json({ error: 'Invalid or expired activation link. Or account already activated.' }, { status: 400 });
    }

    // If the token is valid, return success and the agent's email.
    // IMPORTANT: We do NOT activate the account or clear the token here.
    // That happens in the /api/auth/set-password route AFTER the user sets their password.
    return NextResponse.json({ success: true, email: agent.email });

  } catch (error) {
    console.error('Error during activation token verification:', error);
    // Return a generic server error for unexpected issues
    return NextResponse.json({ error: 'Server error during activation verification.' }, { status: 500 });
  }
}
