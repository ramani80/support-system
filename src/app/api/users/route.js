// pages/api/users.js
import dbConnect from '../../lib/mongodb';
import User from '../../models/User'; // Import the core User model
// bcrypt is no longer needed here as hashing is in the model's pre-save hook

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    if (!name ||!email ||!password) {
      return new Response(JSON.stringify({ success: false, message: 'All fields are required' }), { status: 400 });
    }

    await dbConnect();

    const existing = await User.findOne({ email });
    if (existing) {
      return new Response(JSON.stringify({ success: false, message: 'Email already exists' }), { status: 409 });
    }

    // Password hashing is now handled by the pre('save') hook in the User model
    const user = new User({ name, email, password, role: 'user' }); // Pass plain password, default role 'user'
    await user.save(); // This will trigger the password hashing

    return new Response(JSON.stringify({ success: true, message: 'User created successfully' }), { status: 201 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ success: false, message: 'Internal server error' }), { status: 500 });
  }
}