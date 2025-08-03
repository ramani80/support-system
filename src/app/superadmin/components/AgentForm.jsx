'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Formik, Form, ErrorMessage } from 'formik';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Card } from '../../../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import {
  Camera,
  Trash2,
  Info,
  User,
  Plus, // Re-introduced Plus icon for Roles section
  Users // Keep Users icon for the 'No groups available' message
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { agentValidationSchema } from '../lib/validationSchemas'; // Assuming this path is correct

const AgentForm = ({ onSubmit, initialData = {}, isEdit = false }) => {
  const router = useRouter();
  const [imagePreview, setImagePreview] = useState(initialData?.profileImage ?? null);
  const [currentRole, setCurrentRole] = useState('none'); // Re-introduced currentRole state for Roles dropdown
  const [serverError, setServerError] = useState('');
  const [availableGroups, setAvailableGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(true);

  // Initial values for Formik
  const initialFormikValues = {
    name: initialData?.name ?? '',
    agentType: initialData?.agentType ?? 'agent', // Default to 'agent' as per new requirement
    workType: initialData?.workType ?? 'fulltime',
    email: initialData?.email ?? '',
    password: '', // Password field is conditionally rendered and validated by Yup
    profileImage: initialData?.profileImage ?? null,
    timezone: initialData?.timezone ?? 'GMT-04:00',
    language: initialData?.language ?? 'english',
    signature: initialData?.signature ?? '',
    // Ensure roles is an array, even if initialData.roles is empty or null
    roles: Array.isArray(initialData?.roles) && initialData.roles.length > 0 ? initialData.roles : ['Agent'],
    // Ticket visibility is now an array for multiple selections
    ticketVisibility: Array.isArray(initialData?.ticketVisibility) ? initialData.ticketVisibility : [initialData?.ticketVisibility || 'all'],
    group: initialData?.group?.name || 'none',
    isEdit: isEdit, // Pass isEdit to schema for conditional validation
  };

  // Agent Type options: admin and agent only
  const agentTypes = [
    { value: 'agent', label: 'Agent' },
    { value: 'admin', label: 'Admin' },
  ];

  const timezones = [
    { value: 'GMT-04:00', label: '(GMT-04:00) Eastern Time (US & Canada)' },
    { value: 'GMT-05:00', label: '(GMT-05:00) Central Time (US & Canada)' },
    { value: 'GMT-06:00', label: '(GMT-06:00) Mountain Time (US & Canada)' },
    { value: 'GMT-07:00', label: '(GMT-07:00) Pacific Time (US & Canada)' },
    { value: 'GMT+00:00', label: '(GMT+00:00) Greenwich Mean Time' },
    { value: 'GMT+01:00', label: '(GMT+01:00) Central European Time' },
    { value: 'GMT+05:30', label: '(GMT+05:30) India Standard Time' },
    { value: 'GMT+08:00', label: '(GMT+08:00) China Standard Time' },
  ];

  const languages = [
    { value: 'english', label: 'English' },
    { value: 'spanish', label: 'Spanish' },
    { value: 'french', label: 'French' },
    { value: 'german', label: 'German' },
    { value: 'chinese', label: 'Chinese' },
    { value: 'japanese', label: 'Japanese' },
  ];

  // All available roles for the dropdown
  const availableRoles = [
    'Agent', 'Admin', 'Manager', 'Support Lead', 'Sales Lead',
    'Customer Success', 'Technical Support', 'Billing Support'
  ];

  // Ticket visibility options (now for checkboxes)
  const ticketVisibilityOptions = [
    { value: 'all', label: 'All tickets', description: 'Can view and edit all tickets' },
    { value: 'group', label: 'Group tickets', description: 'Can view and edit tickets in their group(s) and assigned tickets' },
    { value: 'assigned', label: 'Assigned tickets', description: 'Can view and edit only tickets assigned to them' },
  ];

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoadingGroups(true);
        const response = await fetch('/api/groups');
        if (response.ok) {
          const data = await response.json();
          const groups = data.success ? data.data : data;
          setAvailableGroups(groups.map(group => group.name));
        } else {
          setAvailableGroups([]);
        }
      } catch (error) {
        console.error('Error fetching groups:', error);
        setAvailableGroups([]);
      } finally {
        setLoadingGroups(false);
      }
    };

    fetchGroups();
  }, []);

  const handleImageUpload = (e, setFieldValue) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const imageUrl = reader.result;
      setImagePreview(imageUrl);
      setFieldValue('profileImage', imageUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (setFieldValue) => {
    setImagePreview(null);
    setFieldValue('profileImage', null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            {isEdit ? 'Edit Agent' : 'Create New Agent'}
          </h1>
          <p className="text-gray-600">
            {isEdit ? 'Update agent information and permissions' : 'Add a new agent to your team'}
          </p>
        </div>

        <Formik
          initialValues={initialFormikValues}
          validationSchema={agentValidationSchema}
          enableReinitialize={true} // Keep this, crucial for edit mode
          onSubmit={async (values, { setSubmitting }) => {
            setServerError('');
            try {
              const submitData = {
                name: values.name,
                agentType: values.agentType,
                workType: values.workType,
                email: values.email,
                profileImage: values.profileImage,
                timezone: values.timezone,
                language: values.language,
                signature: values.signature,
                roles: values.roles,
                ticketVisibility: values.ticketVisibility, // Now an array
                groups: values.group !== 'none' ? [values.group] : [],
              };

              // Password is only included if creating a new agent AND it's provided
              // This is for the scenario where the admin sets the initial password.
              // If you want agent to set password via link, remove this block.
              if (!isEdit) {
                submitData.password = values.password;
              }

              await onSubmit(submitData);
            } catch (err) {
              setServerError(err.message || 'Something went wrong.');
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, handleChange, handleBlur, setFieldValue, isSubmitting, errors, touched }) => (
            <Form className="space-y-6">
              {/* Two Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                  {/* Basic Information */}
                  <Card className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                      Basic Information
                    </h2>

                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="agentName" className="text-sm font-medium text-gray-700">Agent Name *</Label>
                        <Input
                          id="agentName"
                          type="text"
                          name="name"
                          value={values.name}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="Enter agent name"
                          className="mt-1"
                          error={touched.name && errors.name}
                          required
                        />
                        <ErrorMessage name="name" component="div" className="text-red-500 text-sm mt-1" />
                      </div>

                      <div>
                        {/* 1. Agent Type should be (admin and agent) only */}
                        <Label className="text-sm font-medium text-gray-700">Agent Type *</Label>
                        <Select
                          value={values.agentType}
                          onValueChange={(value) => setFieldValue('agentType', value)}
                          onBlur={() => handleBlur({ target: { name: 'agentType' } })}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select agent type" />
                          </SelectTrigger>
                          <SelectContent>
                            {agentTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <ErrorMessage name="agentType" component="div" className="text-red-500 text-sm mt-1" />
                      </div>

                      <div>
                        {/* Email input: Correctly set up for admin input */}
                        <Label htmlFor="agentEmail" className="text-sm font-medium text-gray-700">Email Address *</Label>
                        <Input
                          id="agentEmail"
                          type="email"
                          name="email"
                          value={values.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="agent@company.com"
                          className="mt-1"
                          error={touched.email && errors.email}
                          required
                          autoComplete="off" // Prevents browser from auto-filling existing login details
                        />
                        <ErrorMessage name="email" component="div" className="text-red-500 text-sm mt-1" />
                        {/* Helper text for email integration */}
                        {!isEdit && (
                            <p className="text-xs text-gray-500 mt-1">
                                An activation link will be sent to this email address for account confirmation.
                            </p>
                        )}
                      </div>

                      {/* Password input: Re-introduced for new agent creation as per request */}
                      {!isEdit && (
                        <div>
                          <Label htmlFor="agentPassword" className="text-sm font-medium text-gray-700">Password *</Label>
                          <Input
                            id="agentPassword"
                            type="password"
                            name="password"
                            value={values.password}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Enter a strong password"
                            className="mt-1"
                            error={touched.password && errors.password}
                            required
                            autoComplete="new-password" // Hints browser to suggest a new password
                          />
                          <ErrorMessage name="password" component="div" className="text-red-500 text-sm mt-1" />
                          <p className="text-xs text-gray-500 mt-1">
                            This will be the agent's initial password. They will be prompted to confirm their email via an activation link.
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Timezone *</Label>
                          <Select
                            value={values.timezone}
                            onValueChange={(value) => setFieldValue('timezone', value)}
                            onBlur={() => handleBlur({ target: { name: 'timezone' } })}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select timezone" />
                            </SelectTrigger>
                            <SelectContent>
                              {timezones.map((tz) => (
                                <SelectItem key={tz.value} value={tz.value}>
                                  {tz.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <ErrorMessage name="timezone" component="div" className="text-red-500 text-sm mt-1" />
                        </div>

                        <div>
                          <Label className="text-sm font-medium text-gray-700">Language *</Label>
                          <Select
                            value={values.language}
                            onValueChange={(value) => setFieldValue('language', value)}
                            onBlur={() => handleBlur({ target: { name: 'language' } })}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                            <SelectContent>
                              {languages.map((lang) => (
                                <SelectItem key={lang.value} value={lang.value}>
                                  {lang.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <ErrorMessage name="language" component="div" className="text-red-500 text-sm mt-1" />
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Work Configuration */}
                  <Card className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                      Work Configuration
                    </h2>

                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Work Type *</Label>
                        <div className="mt-2 space-y-2">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="workType"
                              value="fulltime"
                              checked={values.workType === 'fulltime'}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">Full Time (8 seats available)</span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="workType"
                              value="occasional"
                              checked={values.workType === 'occasional'}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">Occasional (3 day passes)</span>
                          </label>
                        </div>
                        <ErrorMessage name="workType" component="div" className="text-red-500 text-sm mt-1" />
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-700">Profile Photo</Label>
                        <div className="mt-2 flex items-center space-x-4">
                          <div className={cn(
                            "w-16 h-16 rounded-full flex items-center justify-center bg-gray-100 border",
                            imagePreview ? "overflow-hidden" : ""
                          )}>
                            {imagePreview ? (
                              <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-8 h-8 text-gray-400" />
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <input
                              accept="image/*"
                              className="hidden"
                              id="profile-image-upload"
                              type="file"
                              onChange={(e) => handleImageUpload(e, setFieldValue)}
                            />
                            <label htmlFor="profile-image-upload">
                              <Button variant="outline" size="sm" asChild>
                                <span className="flex items-center">
                                  <Camera className="w-4 h-4 mr-2" />
                                  Upload
                                </span>
                              </Button>
                            </label>
                            {imagePreview && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveImage(setFieldValue)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Email Signature */}
                  <Card className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                      Email Signature
                    </h2>
                    <Textarea
                      name="signature"
                      value={values.signature}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Enter agent's email signature..."
                      rows={4}
                    />
                    <ErrorMessage name="signature" component="div" className="text-red-500 text-sm mt-1" />
                  </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  {/* Permissions & Access */}
                  <Card className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                      Permissions & Access
                    </h2>

                    {/* Roles Section - Reverted to Select dropdown */}
                    <div className="mb-6">
                      <div className="flex items-center mb-2">
                        <Label className="text-sm font-medium text-gray-700">Roles</Label>
                        <Info className="w-4 h-4 ml-1 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-500 mb-3">
                        Determines the features that an agent can access
                      </p>

                      <div className="flex gap-2 mb-3">
                        <Select
                          value={currentRole}
                          onValueChange={setCurrentRole}
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableRoles.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const role = currentRole.trim();
                            if (role && !values.roles.includes(role)) {
                              setFieldValue('roles', [...values.roles, role]);
                              setCurrentRole('');
                            }
                          }}
                          disabled={!currentRole.trim() || values.roles.includes(currentRole)}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Add
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {values.roles.map((role) => (
                          <span
                            key={role}
                            className="inline-flex items-center px-2 py-1 rounded text-sm bg-gray-100 text-gray-700 border"
                          >
                            {role}
                            <button
                              onClick={() => setFieldValue('roles', values.roles.filter(r => r !== role))}
                              className="ml-1 text-gray-400 hover:text-gray-600"
                              type="button"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <ErrorMessage name="roles" component="div" className="text-red-500 text-sm mt-1" />
                    </div>

                    {/* Ticket Visibility - Now with Checkboxes for multiple selection */}
                    <div>
                      <Label className="text-sm font-medium text-gray-700 mb-3 block">
                        Scope for ticket visibility
                      </Label>
                      <div className="space-y-3">
                        {ticketVisibilityOptions.map((option) => (
                          <label key={option.value} className="flex items-start">
                            <input
                              type="checkbox" // Changed to checkbox
                              name="ticketVisibility"
                              value={option.value}
                              checked={values.ticketVisibility.includes(option.value)} // Check if value is in array
                              onChange={(e) => {
                                // Add or remove value from the array
                                if (e.target.checked) {
                                  setFieldValue('ticketVisibility', [...values.ticketVisibility, option.value]);
                                } else {
                                  setFieldValue('ticketVisibility', values.ticketVisibility.filter(v => v !== option.value));
                                }
                              }}
                              onBlur={handleBlur}
                              className="mt-1 mr-2 rounded text-blue-600 focus:ring-blue-500" // Tailwind for checkbox styling
                            />
                            <div>
                              <div className="font-medium text-sm">{option.label}</div>
                              <div className="text-sm text-gray-500">{option.description}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                      <ErrorMessage name="ticketVisibility" component="div" className="text-red-500 text-sm mt-1" />
                    </div>
                  </Card>

                  {/* Groups */}
                  <Card className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                      Group Assignment
                    </h2>
                    <p className="text-sm text-gray-500 mb-4">
                      Assign agent to a group for better collaboration
                    </p>

                    {loadingGroups ? (
                      <div className="py-4">
                        <p className="text-sm text-gray-500">Loading groups...</p>
                      </div>
                    ) : availableGroups.length === 0 ? (
                      <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center bg-gray-50">
                        <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">
                          No groups available. Create groups from the Groups section to organize agents.
                        </p>
                      </div>
                    ) : (
                      <Select
                        value={values.group}
                        onValueChange={(value) => setFieldValue('group', value)}
                        onBlur={() => handleBlur({ target: { name: 'group' } })}
                      >
                        <SelectTrigger className="w-full"> {/* Ensures full width */}
                          <SelectValue placeholder="Select a group" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No group assigned</SelectItem>
                          {availableGroups.map((group) => (
                            <SelectItem key={group} value={group}>
                              {group}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    <ErrorMessage name="group" component="div" className="text-red-500 text-sm mt-1" />
                  </Card>
                </div>
              </div>

              {/* Error Message */}
              {serverError && (
                <Alert variant="destructive">
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isEdit ? 'Update Agent' : 'Create Agent'}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default AgentForm;
