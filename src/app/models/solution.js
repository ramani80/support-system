import mongoose from 'mongoose';

const SolutionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  content: {
    type: String,
    required: [true, 'Content is required']
  },
  hierarchy: {
    type: String,
    required: [true, 'Hierarchy is required'],
  },
  tags: [{
    type: String,
    trim: true
  }],
  seoTitle: {
    type: String,
    trim: true
  },
  seoDescription: {
    type: String,
    trim: true
  },
  published: {
    type: Boolean,
    default: false
  },
 createdBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true
},

  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
SolutionSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.models.Solution || mongoose.model('Solution', SolutionSchema);
