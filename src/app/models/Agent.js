// models/Agent.js
import mongoose from 'mongoose';

const agentSchema = new mongoose.Schema({
  // Reference to the User model, ensuring a one-to-one relationship
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References the 'User' model
    required: true,
    unique: true, // Ensures each User can only have one Agent profile
  },
   email: {
    type: String,
    required: true // Making it required ensures it's always populated
  },
  // Agent-specific details
  agentType: { type: String, default: null }, // Example: 'Support', 'Sales'
  workType: { type: String, default: null }, // Example: 'Full-time', 'Part-time'
  profileImage: { type: String, default: null }, // URL or base64
  timezone: { type: String, default: null },
  language: { type: String, default: null },
  signature: { type: String, default: null },
  roles: { type: [String], default: [] }, // Optional: Specific capabilities/permissions for agents (e.g.,)
  ticketVisibility: { type: [String], default: ['all'] }, // e.g., ['all', 'assigned', 'group']
  group: { // An agent belongs to one group
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    default: null,
  },
  company: { // An agent belongs to one company
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company', // Assuming you have a Company model
    default: null,
  },
  phoneNumber: { type: String, default: null },
  department: { type: String, default: null },
  location: { type: String, default: null },

  // Activation Fields (if specific to agents or managed separately from core user activation)
  activationToken: {
    type: String,
    unique: true,
    sparse: true // Allows null values, but unique for non-null
  },
  activationTokenExpires: {
    type: Date
  },
  isActivated: {
    type: Boolean,
    default: false
  },
}, { timestamps: true });

export default mongoose.models.Agent || mongoose.model('Agent', agentSchema);