import mongoose from 'mongoose';

// Define the schema for the Company model
const CompanySchema = new mongoose.Schema({
  // Company Name - Mandatory field
  name: {
    type: String,
    required: [true, 'Company name is required'], // 'name' is required
    trim: true, // Trim whitespace from the beginning and end of the string
    unique: true, // Ensure company names are unique
    minlength: [2, 'Company name must be at least 2 characters long'],
    maxlength: [100, 'Company name cannot exceed 100 characters'],
  },
  // Description of the company
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  // Additional notes about the company
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
  },
  // Domain of the company (e.g., technology, healthcare)
  domain: {
    type: String,
    enum: ['technology', 'healthcare', 'finance', 'retail', 'manufacturing', 'education', 'other'], // Enumerate allowed values
    default: 'other', // Default value if not provided
  },
  // Health score of the company
  healthScore: {
    type: String,
    enum: ['excellent', 'good', 'average', 'poor', 'unknown'], // Enumerate allowed values
    default: 'unknown',
  },
  // Account tier of the company
  accountTier: {
    type: String,
    enum: ['enterprise', 'professional', 'standard', 'basic'], // Enumerate allowed values
    default: 'basic',
  },
  // Renewal date for contracts or subscriptions
  renewalDate: {
    type: Date, // Store as a Date object
    // You can add validation here, e.g., min: new Date() to ensure it's a future date
  },
  // Industry the company belongs to
  industry: {
    type: String,
    enum: ['technology', 'healthcare', 'finance', 'manufacturing', 'retail', 'education', 'consulting', 'real-estate', 'other'], // Enumerate allowed values
    default: 'other',
  },
  // Array of ObjectIds referencing Contact documents associated with this company
  contacts: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact', // 'Contact' is the name of the Mongoose model for contacts
    },
  ],
  // Array of ObjectIds referencing User documents who are agents/admins for this company
  agents: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // 'User' is the name of the Mongoose model for users (agents/admins)
    },
  ],
  // ObjectId referencing the User document who created this company entry
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // 'User' is the name of the Mongoose model for users
  },
}, {
  timestamps: true, // Adds createdAt and updatedAt timestamps automatically
});

// Create the Mongoose model from the schema
// If the model already exists, use it; otherwise, create a new one.
const Company = mongoose.models.Company || mongoose.model('Company', CompanySchema);

export default Company;
