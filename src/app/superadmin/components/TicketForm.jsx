'use client';

import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from "../../../components/ui/card"; 
import { Input } from "../../../components/ui/input"; 
import { Button } from "../../../components/ui/button"; 
import { Alert, AlertDescription } from "../../../components/ui/alert"; 
import { Badge } from "../../../components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "../../../components/ui/avatar"; 
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../../components/ui/select"; 
import { RadioGroup, RadioGroupItem } from "../../../components/ui/radio-group";
import { Label } from "../../../components/ui/label"; 
import { Textarea } from "../../../components/ui/textarea";
import { Progress } from "../../../components/ui/progress"; 
import {
  Paperclip,
  X,
  Save,
  Upload,
  Clock,
  AlertTriangle,
  AlertCircle
} from 'lucide-react';

export default function TicketForm({ initialValues, onSubmit, mode = 'create' }) {
  const router = useRouter();
  // Ensure fileName is initialized from initialValues for edit mode
  const [fileName, setFileName] = useState(initialValues?.fileName || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOtherIssueType, setShowOtherIssueType] = useState(false);
  const [otherIssueType, setOtherIssueType] = useState('');
  const [contacts, setContacts] = useState([]);
  const [showAddContact, setShowAddContact] = useState(false);

  // Fetch contacts for dropdown and handle new contact from URL
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const res = await fetch('/api/contacts');
        const data = await res.json();
        setContacts(data || []);

        // Logic for pre-selecting contact if `contactId` is in URL query
        const urlParams = new URLSearchParams(window.location.search);
        const newContactId = urlParams.get('contactId');

        if (newContactId && data) {
          formik.setFieldValue('contact', newContactId);
          const found = data.find(c => c._id === newContactId);
          if (found) {
            formik.setFieldValue('email', found.email || '');
            formik.setFieldValue('phone', found.phone || '');
          }
          // Clean up URL to prevent re-applying on refresh
          const newUrl = window.location.pathname;
          window.history.replaceState({}, document.title, newUrl);
        }
      } catch (error) {
        console.error("Failed to fetch contacts:", error);
      }
    };
    fetchContacts();
  }, []); // Run only once on mount

  // Effect to handle issueType 'Other' for initial values in edit mode
  useEffect(() => {
    if (mode === 'edit' && initialValues?.issueType && !['Technical', 'Billing', 'Account', 'General', 'Bug Report', 'Feature Request'].includes(initialValues.issueType)) {
      setShowOtherIssueType(true);
      setOtherIssueType(initialValues.issueType);
    } else {
      setShowOtherIssueType(false);
      setOtherIssueType('');
    }
    // Also reset fileName when initialValues change (for re-initialization)
    setFileName(initialValues?.fileName || '');
  }, [initialValues, mode]);


  const validationSchema = Yup.object({
    contact: Yup.string()
      .required('Contact is required')
      .min(3, 'Contact must be at least 3 characters') // This min/max might be better for contact name, but contact here is ID
      .max(50, 'Contact must not exceed 50 characters'),
    email: Yup.string()
      .email('Please enter a valid email address')
      .required('Email is required'),
    phone: Yup.string()
      .required('Phone number is required')
      .matches(/^[0-9]{10}$/, 'Phone number must be exactly 10 digits'),
    issueType: Yup.string()
      .required('Issue type is required')
      .min(3, 'Issue type must be at least 3 characters')
      .max(100, 'Issue type must not exceed 100 characters'),
    priority: Yup.string()
      .required('Priority is required')
      .oneOf(['Low', 'Medium', 'High'], 'Please select a valid priority level'),
    subject: Yup.string()
      .required('Subject is required')
      .min(5, 'Subject must be at least 5 characters')
      .max(200, 'Subject must not exceed 200 characters'),
    description: Yup.string()
      .required('Description is required')
      .min(10, 'Description must be at least 10 characters')
      .max(2000, 'Description must not exceed 2000 characters'),
    file: Yup.mixed().nullable()
  });

  const formik = useFormik({
    initialValues: initialValues || {
      _id: '', // Crucial for edit mode PUT request
      contact: '',
      email: '',
      phone: '',
      ticketId: `TICKET-${Date.now()}`, // Only for create mode, will be overwritten by initialValues in edit
      issueType: '',
      priority: '',
      status: 'Open', // Default for create
      subject: '',
      description: '',
      file: null,
      fileName: '' // For managing display of existing file
    },
    validationSchema,
    enableReinitialize: true, // This is key for updating form when initialValues prop changes
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        // Ensure status is handled correctly for create vs edit
        const submissionValues = {
          ...values,
          // If in create mode, explicitly set status to 'Open' if not already
          status: mode === 'create' ? 'Open' : (values.status || 'Open')
        };

        // If an onSubmit prop is provided, delegate to it (e.g., EditTicket's handleSubmit)
        if (onSubmit) {
          await onSubmit({ ...submissionValues, fileName }); // Pass fileName for backend
          setIsSubmitting(false); // Make sure to reset state after onSubmit finishes
          return; // Prevent default internal submission
        }

        // If no onSubmit prop, handle internal API call (e.g., for CreateTicket)
        const { file, ...payloadData } = submissionValues;
        const payload = { ...payloadData, fileName }; // Send fileName, not the file object

        const url = mode === 'create' ? '/api/tickets' : `/api/tickets/${values._id}`;
        const method = mode === 'create' ? 'POST' : 'PUT';

        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || 'Failed to save ticket');
        }

        alert('Ticket saved successfully!');
        router.push(mode === 'create' ? '/superadmin/tickets' : '/tickets'); // Adjust redirect based on mode
      } catch (err) {
        console.error('Error saving ticket:', err);
        alert(`Error saving ticket: ${err.message}`);
        // Re-throw the error to be caught by the parent's onSubmit if delegated
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    }
  });


  // This useEffect will update formik values when initialValues prop changes,
  // especially important for 'edit' mode when data is fetched asynchronously.
  useEffect(() => {
    if (initialValues) {
      // Manually set values if formik's reinitialize doesn't catch all nuances
      // For most cases, enableReinitialize: true is enough.
      // However, for complex dependencies or derived states (like showOtherIssueType),
      // explicit setting based on prop changes might be needed.
      formik.setValues({
        ...initialValues,
        ticketId: initialValues.ticketId || `TICKET-${Date.now()}`, // Ensure a default for create, but use existing for edit
        status: initialValues.status || (mode === 'create' ? 'Open' : ''),
      });
    }
  }, [initialValues, mode]);


  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('File size must be less than 5MB');
        e.target.value = null; // Clear the input
        setFileName('');
        formik.setFieldValue('file', null);
        return;
      }

      const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'application/pdf',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ];

      if (!allowedTypes.includes(file.type)) {
        alert('Only images (JPG, PNG, GIF), PDFs, and documents (DOC, DOCX, TXT) are allowed');
        e.target.value = null; // Clear the input
        setFileName('');
        formik.setFieldValue('file', null);
        return;
      }

      setFileName(file.name);
      formik.setFieldValue('file', file);
    } else {
      setFileName(''); // Clear fileName if no file is selected
      formik.setFieldValue('file', null);
    }
  };

  const handleIssueTypeChange = (value) => {
    if (value === 'Other') {
      setShowOtherIssueType(true);
      formik.setFieldValue('issueType', ''); // Clear current issueType to force 'Other' input
    } else {
      setShowOtherIssueType(false);
      setOtherIssueType(''); // Clear 'other' input
      formik.setFieldValue('issueType', value);
    }
  };

  const handleOtherIssueTypeChange = (e) => {
    const value = e.target.value;
    setOtherIssueType(value);
    formik.setFieldValue('issueType', value); // Set actual issueType to the 'other' value
  };

  const handleRemoveFile = () => {
    setFileName('');
    formik.setFieldValue('file', null);
    // If you need to clear the file from the backend on edit,
    // you'd need to add a flag to the formik values (e.g., `clearFile: true`)
    // and handle that in your PUT API.
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Card className="p-8 shadow-sm border border-gray-100 bg-white">
        <div className="space-y-10">
          {/* Customer Information Section */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Customer Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <Label htmlFor="contact">Contact *</Label>
                <Select
                  name="contact"
                  value={formik.values.contact || "none"}
                  onValueChange={value => {
                    if (value === "none") {
                      formik.setFieldValue('contact', '');
                      formik.setFieldValue('email', ''); // Clear email/phone if 'Add New'
                      formik.setFieldValue('phone', '');
                      setShowAddContact(true);
                    } else {
                      formik.setFieldValue('contact', value);
                      const found = contacts.find(c => c._id === value);
                      if (found) {
                        formik.setFieldValue('email', found.email || '');
                        formik.setFieldValue('phone', found.phone || '');
                        setShowAddContact(false);
                      }
                    }
                  }}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="bg-white border border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 h-9 text-sm transition-colors rounded-md">
                    <SelectValue placeholder="Select contact" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-200 shadow-sm rounded-md">
                    <SelectItem value="none">Add New Contact</SelectItem>
                    {contacts.map(contact => (
                      <SelectItem key={contact._id} value={contact._id}>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-blue-50 text-blue-600 border border-blue-100">
                              {contact.name?.charAt(0)?.toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{contact.name}</p>
                            <p className="text-xs text-slate-500">{contact.email}</p>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formik.touched.contact && formik.errors.contact && (
                  <p className="text-sm text-red-500 mt-1">{formik.errors.contact}</p>
                )}
                {showAddContact && (
                  <Button
                    variant="outline"
                    className="mt-2"
                    onClick={() => {
                      const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
                      router.push(`/contacts/create?returnUrl=${returnUrl}`);
                    }}
                  >
                    Add New Contact
                  </Button>
                )}
              </div>

              <div>
                <Label htmlFor="ticketId">Ticket ID</Label>
                <Input
                  id="ticketId"
                  name="ticketId"
                  value={formik.values.ticketId || ''}
                  disabled
                  className="h-9 bg-gray-50 border border-gray-300 text-gray-500 text-sm hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-colors rounded-md"
                />
              </div>

              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  type="email"
                  id="email"
                  name="email"
                  value={formik.values.email || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="agent@company.com"
                  className="h-9 bg-white border border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-sm transition-colors rounded-md"
                  error={formik.touched.email && formik.errors.email}
                />
                 {formik.touched.email && formik.errors.email && (
                  <p className="text-sm text-red-500 mt-1">{formik.errors.email}</p>
                )}
              </div>

              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formik.values.phone || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="10-digit phone number"
                  className="h-9 bg-white border border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-sm transition-colors rounded-md"
                  error={formik.touched.phone && formik.errors.phone}
                />
                 {formik.touched.phone && formik.errors.phone && (
                  <p className="text-sm text-red-500 mt-1">{formik.errors.phone}</p>
                )}
              </div>
            </div>
          </div>

          {/* Issue Details Section */}
          <div>
            <h2 className="text-xl font-semibold text-slate-900 mb-6">
              Issue Details
            </h2>

            <div className="space-y-6">
              <div>
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  name="subject"
                  value={formik.values.subject || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Brief summary of the issue"
                  className="h-9 bg-white border border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-sm transition-colors rounded-md"
                  error={formik.touched.subject && formik.errors.subject}
                />
                 {formik.touched.subject && formik.errors.subject && (
                  <p className="text-sm text-red-500 mt-1">{formik.errors.subject}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="issueType">Issue Type *</Label>
                  <Select
                    name="issueType"
                    value={showOtherIssueType ? 'Other' : (formik.values.issueType || "none")}
                    onValueChange={handleIssueTypeChange}
                  >
                    <SelectTrigger id="issueType" className="h-9 bg-white border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-sm transition-colors">
                      <SelectValue placeholder="Select issue type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200 shadow-sm rounded-md">
                      <SelectItem value="none" className="text-gray-500">Select issue type</SelectItem>
                      <SelectItem value="Technical" className="text-gray-700">Technical Issue</SelectItem>
                      <SelectItem value="Billing" className="text-gray-700">Billing Issue</SelectItem>
                      <SelectItem value="Account" className="text-gray-700">Account Issue</SelectItem>
                      <SelectItem value="General" className="text-gray-700">General Inquiry</SelectItem>
                      <SelectItem value="Bug Report" className="text-gray-700">Bug Report</SelectItem>
                      <SelectItem value="Feature Request" className="text-gray-700">Feature Request</SelectItem>
                      <SelectItem value="Other" className="text-gray-700">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {formik.touched.issueType && formik.errors.issueType && (
                    <p className="text-sm text-red-500 mt-1">{formik.errors.issueType}</p>
                  )}

                  {showOtherIssueType && (
                    <Input
                      className="mt-2"
                      value={otherIssueType}
                      onChange={handleOtherIssueTypeChange}
                      onBlur={formik.handleBlur}
                      placeholder="Please specify the issue type"
                      error={formik.touched.issueType && formik.errors.issueType}
                    />
                  )}
                </div>

                <div>
                  <Label htmlFor="priority">Priority Level *</Label>
                  <Select
                    name="priority"
                    value={formik.values.priority || "none"}
                    onValueChange={(value) => formik.setFieldValue('priority', value === "none" ? "" : value)}
                  >
                    <SelectTrigger id="priority" className="h-9 bg-white border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-sm transition-colors">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200 shadow-sm rounded-md">
                      <SelectItem value="none">Select priority</SelectItem>
                      <SelectItem value="Low">
                        <div className="flex items-center gap-2">
                          <Badge variant="success">Low</Badge>
                          <span>Low Priority</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="Medium">
                        <div className="flex items-center gap-2">
                          <Badge variant="warning">Med</Badge>
                          <span>Medium Priority</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="High">
                        <div className="flex items-center gap-2">
                          <Badge variant="destructive">High</Badge>
                          <span>High Priority</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {formik.touched.priority && formik.errors.priority && (
                    <p className="text-sm text-red-500 mt-1">{formik.errors.priority}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Detailed Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formik.values.description || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Provide a comprehensive description of the issue..."
                  className="min-h-[120px] bg-white border border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 text-sm transition-colors rounded-md"
                  error={formik.touched.description && formik.errors.description}
                />
                 {formik.touched.description && formik.errors.description && (
                  <p className="text-sm text-red-500 mt-1">{formik.errors.description}</p>
                )}
              </div>
            </div>
          </div>

          {/* File Upload Section */}
          <div>
            <h2 className="text-xl font-semibold text-slate-900 mb-6">
              Attachments
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              Upload files to help describe your issue (Optional)
            </p>

            <div className="border border-dashed border-gray-200 rounded-lg p-8 text-center bg-gray-50/50 hover:bg-gray-50 hover:border-gray-300 transition-colors">
              <Upload className="h-10 w-10 text-gray-400 mx-auto mb-4" />
              <h3 className="text-base font-medium text-gray-700 mb-1">
                Drop files here or click to browse
              </h3>
              <p className="text-sm text-gray-500 mb-2">
                Maximum file size: 5MB
              </p>
              <p className="text-xs text-gray-400 mb-6">
                Supported: JPG, PNG, GIF, PDF, DOC, DOCX, TXT
              </p>
              <Button
                variant="outline"
                className="bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                asChild
              >
                <label className="cursor-pointer">
                  <Paperclip className="h-4 w-4 mr-2" />
                  Choose Files
                  <input type="file" className="hidden" onChange={handleFileChange} />
                </label>
              </Button>

              {(fileName || formik.values.file) && ( // Show if a file is uploaded or fileName exists from initialValues
                <Alert variant="success" className="mt-6 max-w-md mx-auto flex items-center justify-between">
                  <AlertDescription className="flex items-center gap-2">
                    <Paperclip className="h-4 w-4" />
                    Attached: {fileName || formik.values.file?.name}
                  </AlertDescription>
                  <Button variant="ghost" size="sm" onClick={handleRemoveFile}>
                    <X className="h-4 w-4" />
                  </Button>
                </Alert>
              )}
            </div>
          </div>

          {/* Status Section (for edit mode) */}
          {mode === 'edit' && (
            <div>
              <h2 className="text-xl font-semibold text-slate-900 mb-6">
                Status
              </h2>
              <div className="min-h-[200px]">
                <Label className="mb-4 block">Current Status</Label>
                <RadioGroup
                  name="status" // Add name for Formik to track
                  value={formik.values.status || 'Open'} // Ensure default 'Open'
                  onValueChange={(value) => formik.setFieldValue('status', value)}
                  className="space-y-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Open" id="status-open" />
                    <Label htmlFor="status-open" className="flex-1">
                      <span className="font-medium">Open</span>
                      <p className="text-sm text-slate-500">
                        Ticket is active and awaiting resolution
                      </p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="In Progress" id="status-progress" />
                    <Label htmlFor="status-progress" className="flex-1">
                      <span className="font-medium">In Progress</span>
                      <p className="text-sm text-slate-500">
                        Currently being worked on
                      </p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Resolved" id="status-resolved" />
                    <Label htmlFor="status-resolved" className="flex-1">
                      <span className="font-medium">Resolved</span>
                      <p className="text-sm text-slate-500">
                        Issue has been resolved
                      </p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Closed" id="status-closed" />
                    <Label htmlFor="status-closed" className="flex-1">
                      <span className="font-medium">Closed</span>
                      <p className="text-sm text-slate-500">
                        Ticket is closed and archived
                      </p>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Loading Progress Bar */}
      {isSubmitting && (
        <div className="mt-6">
          <Progress value={null} className="w-full" />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4 mt-8">
        <Button
          type="button"
          variant="outline"
          className="min-w-[120px] bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="min-w-[160px] bg-blue-600 hover:bg-blue-700 text-white border-0"
          disabled={isSubmitting || !formik.isValid}
        >
          {isSubmitting ? 'Saving...' : (mode === 'create' ? 'Create Ticket' : 'Update Ticket')}
        </Button>
      </div>
    </form>
  );
}