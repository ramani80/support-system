// models/Contact.js
import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
  },

  title: String,
  phone: {
    type: String,
    required: true,
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company', // optional – if the contact belongs to a company
  },
  role: {
    type: String,
    default: 'Customer', // Could be customer, manager, etc.
  },

 
  workPhone: String,
  twitter: String,
  facebook: String,
  tags: [String],
  timezone: String,
  profileImage: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Agent or Admin who created this contact
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

export default mongoose.models.Contact || mongoose.model('Contact', contactSchema);
