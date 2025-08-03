// lib/validationSchemas.js
import * as Yup from 'yup';

// Common email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Agent Form Validation Schema



export const agentValidationSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, 'Name is too short')
    .max(50, 'Name is too long')
    .required('Agent name is required'),
  agentType: Yup.string()
    .oneOf(['agent', 'admin'], 'Invalid agent type') // Updated agent types
    .required('Agent type is required'),
  workType: Yup.string()
    .oneOf(['fulltime', 'occasional'], 'Invalid work type')
    .required('Work type is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email address is required'),
  // Password is required only for NEW agent creation (admin provides it)
  password: Yup.string().when('isEdit', {
    is: false, // Only apply this rule if isEdit is false (i.e., creating a new agent)
    then: (schema) => schema
      .min(8, 'Password must be at least 8 characters')
      .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
      .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .matches(/[0-9]/, 'Password must contain at least one number')
      .matches(/[^a-zA-Z0-9]/, 'Password must contain at least one special character')
      .required('Password is required for new agents'),
    otherwise: (schema) => schema.notRequired(), // Not required in edit mode
  }),
  profileImage: Yup.string().nullable(),
  timezone: Yup.string().required('Timezone is required'),
  language: Yup.string().required('Language is required'),
  signature: Yup.string().max(500, 'Signature is too long').nullable(),
  roles: Yup.array()
    .of(Yup.string())
    .min(1, 'At least one role is required')
    .required('Roles are required'),
  // --- IMPORTANT: ticketVisibility is now an array ---
  ticketVisibility: Yup.array()
    .of(Yup.string().oneOf(['all', 'group', 'assigned'], 'Invalid ticket visibility option'))
    .min(1, 'At least one ticket visibility option is required') // Or .nullable() if none can be selected
    .required('Ticket visibility is required'),
  // --- END IMPORTANT ---
  group: Yup.string().nullable(), // 'none' or group name
  isEdit: Yup.boolean(), // This field is used for conditional validation, not saved to DB
});
// Company Form Validation Schema
export const companyValidationSchema = Yup.object().shape({
  name: Yup.string().required('Company Name is required').min(2, 'Company name must be at least 2 characters'),
  description: Yup.string().nullable(),
  notes: Yup.string().nullable(),
  domain: Yup.string().nullable(),
  healthScore: Yup.string().nullable(),
  accountTier: Yup.string().nullable(),
  renewalDate: Yup.date().nullable().min(new Date(), 'Renewal Date cannot be in the past'),
  industry: Yup.string().nullable(),
});

// Contact Form Validation Schema
export const contactValidationSchema = Yup.object().shape({
  name: Yup.string().required('Full Name is required').min(2, 'Name must be at least 2 characters'),
  title: Yup.string().nullable(),
  company: Yup.string().nullable(), // Can be an ID or name, depending on how you store it
  email: Yup.string().matches(emailRegex, 'Invalid email address').required('Email Address is required'),
  phone: Yup.string().matches(/^\+?[\d\s-()]+$/, 'Invalid phone number format').nullable(),
  workPhone: Yup.string().matches(/^\+?[\d\s-()]+$/, 'Invalid work phone number format').nullable(),
  twitter: Yup.string().matches(/^@?([a-zA-Z0-9_]{1,15})$/, 'Invalid Twitter handle (must start with @ and be 1-15 chars)').nullable(),
  facebook: Yup.string().nullable(),
  tags: Yup.array().of(Yup.string()).nullable(),
  timezone: Yup.string().nullable(),
  profileImage: Yup.string().nullable(),
});

// Email Form Validation Schema
export const emailValidationSchema = Yup.object().shape({
  from: Yup.string().required('Sender is required'),
  to: Yup.string().matches(emailRegex, 'Invalid recipient email address').required('Recipient email is required'),
  cc: Yup.array().of(Yup.string().matches(emailRegex, 'Invalid CC email address')).nullable(),
  bcc: Yup.array().of(Yup.string().matches(emailRegex, 'Invalid BCC email address')).nullable(),
  subject: Yup.string().required('Subject is required').min(3, 'Subject must be at least 3 characters'),
  description: Yup.string().required('Description is required').min(10, 'Description must be at least 10 characters'),
  priority: Yup.string().required('Priority is required').oneOf(['Low', 'Medium', 'High', 'Urgent'], 'Invalid priority selected'),
  status: Yup.string().required('Status is required').oneOf(['Open', 'Pending', 'In Progress', 'Resolved', 'Closed'], 'Invalid status selected'),
  tags: Yup.string().nullable().test('is-valid-tags', 'Each tag must be between 2-20 characters and comma-separated', (value) => {
    if (!value) return true;
    const tags = value.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    return tags.every(tag => tag.length >= 2 && tag.length <= 20);
  }),
  group: Yup.string().nullable(),
  type: Yup.string().nullable(),
  referenceNumber: Yup.string().nullable(),
  sendAnother: Yup.boolean().nullable(),
  attachments: Yup.array().nullable(), // Assuming attachments are handled separately or as URLs
});

// Group Form Validation Schema
export const groupValidationSchema = Yup.object().shape({
  name: Yup.string().required('Group Name is required').min(2, 'Group name must be at least 2 characters'),
  description: Yup.string().nullable(),
  businessHours: Yup.string().required('Business Hours are required'),
  addAgentsInNextStep: Yup.boolean().nullable(),
});

// Ticket Form Validation Schema
export const ticketValidationSchema = Yup.object().shape({
  contact: Yup.string().required('Contact is required'),
  email: Yup.string().matches(emailRegex, 'Invalid email address').required('Email is required'),
  phone: Yup.string().matches(/^\+?[\d\s-()]{7,15}$/, 'Invalid phone number format').required('Phone number is required'), // Adjusted regex for more flexibility
  issueType: Yup.string().required('Issue type is required').min(3, 'Issue type must be at least 3 characters'),
  priority: Yup.string().required('Priority is required').oneOf(['Low', 'Medium', 'High'], 'Please select a valid priority level'),
  subject: Yup.string().required('Subject is required').min(5, 'Subject must be at least 5 characters'),
  description: Yup.string().required('Description is required').min(10, 'Description must be at least 10 characters'),
  file: Yup.mixed().nullable() // File validation typically handled in component for size/type
});
