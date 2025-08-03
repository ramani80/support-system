// models/Group.js

import mongoose from 'mongoose';

const GroupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true, // group names should ideally be unique
    trim: true
  },

  description: {
    type: String,
    default: ''
  },

  businessHours: {
    type: String,
    enum: [
      'General working hours',
      '24/7 Support',
      'Business hours (9 AM - 6 PM)',
      'Extended hours (8 AM - 10 PM)',
      'Weekend only',
      'Weekdays only'
    ],
    default: 'General working hours'
  },

  agents: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agent'
    }
  ],

  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.Group || mongoose.model('Group', GroupSchema);
