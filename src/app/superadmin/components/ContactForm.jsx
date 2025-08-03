'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Card } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Badge } from "../../../components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "../../../components/ui/avatar";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../../components/ui/select";
import { Camera, Trash2, Plus } from 'lucide-react';
import { contactValidationSchema } from '../lib/validationSchemas'; // Import the schema

const ContactForm = ({ onSubmit, initialData = {}, isEdit = false }) => {
  const router = useRouter();
  // Restore form data from sessionStorage if available
  const savedFormData = typeof window !== 'undefined' ? sessionStorage.getItem('contactFormData') : null;
  const parsedFormData = savedFormData ? JSON.parse(savedFormData) : {};

  const [imagePreview, setImagePreview] = useState(parsedFormData.profileImage || initialData.profileImage || null);
  const [currentTag, setCurrentTag] = useState('');
  const [serverError, setServerError] = useState('');
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);

  const initialCompanyName = initialData.company && typeof initialData.company === 'object'
    ? initialData.company.name
    : initialData.company || '';

  const [selectedCompany, setSelectedCompany] = useState(parsedFormData.company || initialCompanyName || '');

  // Fetch companies from API
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoadingCompanies(true);
        const response = await fetch('/api/company');
        if (response.ok) {
          const data = await response.json();
          const companiesData = data.success ? data.data : data;
          setCompanies(companiesData || []);
        } else {
          setCompanies([]);
        }
      } catch (error) {
        console.error('Error fetching companies:', error);
        setCompanies([]);
      } finally {
        setLoadingCompanies(false);
      }
    };

    fetchCompanies();
  }, []);

  // Check for newly created company from URL params and restore form data
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const newCompanyId = urlParams.get('companyId');
    const newCompanyName = urlParams.get('companyName');
    if (newCompanyId && newCompanyName) {
      setCompanies(prev => {
        const exists = prev.some(company => company._id === newCompanyId);
        if (!exists) {
          return [...prev, { _id: newCompanyId, name: newCompanyName }];
        }
        return prev;
      });
      setSelectedCompany(newCompanyName);
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
    if (savedFormData) {
      sessionStorage.removeItem('contactFormData');
    }
  }, []);

  const handleCreateNewCompany = (values) => {
    // Save current form data to session storage before redirecting
    sessionStorage.setItem('contactFormData', JSON.stringify({ ...values, profileImage: imagePreview }));
    const currentPath = window.location.pathname;
    const isEditMode = currentPath.includes('/edit/');
    const contactId = isEditMode ? currentPath.split('/').pop() : null;
    const returnUrl = encodeURIComponent(window.location.pathname);
    router.push(`/superadmin/company/create?returnUrl=${returnUrl}&mode=contact&contactId=${contactId || ''}`);
  };

  const timezones = [
    'UTC-12:00', 'UTC-11:00', 'UTC-10:00', 'UTC-09:00', 'UTC-08:00',
    'UTC-07:00', 'UTC-06:00', 'UTC-05:00', 'UTC-04:00', 'UTC-03:00',
    'UTC-02:00', 'UTC-01:00', 'UTC+00:00', 'UTC+01:00', 'UTC+02:00',
    'UTC+03:00', 'UTC+04:00', 'UTC+05:00', 'UTC+05:30', 'UTC+06:00',
    'UTC+07:00', 'UTC+08:00', 'UTC+09:00', 'UTC+10:00', 'UTC+11:00', 'UTC+12:00',
  ];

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

  const handleAddTag = (values, setFieldValue) => {
    const tag = currentTag.trim();
    if (tag && !values.tags.includes(tag)) {
      setFieldValue('tags', [...values.tags, tag]);
      setCurrentTag('');
    }
  };

  const handleRemoveTag = (tag, values, setFieldValue) => {
    setFieldValue(
      'tags',
      values.tags.filter((t) => t !== tag)
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            {isEdit ? 'Edit Contact' : 'Create New Contact'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isEdit ? 'Update contact information and details' : 'Add a new contact to your database'}
          </p>
        </div>

        <Formik
          enableReinitialize={true}
          initialValues={{
            name: parsedFormData.name || initialData.name || '',
            title: parsedFormData.title || initialData.title || '',
            company: selectedCompany,
            email: parsedFormData.email || initialData.email || '',
            phone: parsedFormData.phone || initialData.phone || '',
            workPhone: parsedFormData.workPhone || initialData.workPhone || '',
            twitter: parsedFormData.twitter || initialData.twitter || '',
            facebook: parsedFormData.facebook || initialData.facebook || '',
            tags: parsedFormData.tags || initialData.tags || [],
            timezone: parsedFormData.timezone || initialData.timezone || '',
            profileImage: parsedFormData.profileImage || initialData.profileImage || null,
          }}
          validationSchema={contactValidationSchema} // Use the imported schema
          onSubmit={async (values, { setSubmitting }) => {
            setServerError('');
            try {
              await onSubmit({ ...values, company: selectedCompany });
            } catch (err) {
              setServerError(err.message || 'Something went wrong.');
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting, errors, touched, handleBlur }) => (
            <Form>
              {/* Two Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Profile Information */}
                <div className="lg:col-span-2 space-y-8">
                  {/* Profile Information */}
                  <Card className="p-6 border border-gray-100 shadow-sm">
                    <div className="border-b border-gray-100 pb-4 mb-6">
                      <h2 className="text-base font-semibold leading-7 text-gray-900">
                        Profile Information
                      </h2>
                    </div>

                    {/* Profile Image */}
                    <div className="flex items-center mb-8">
                      <Avatar className="w-20 h-20 mr-6">
                        <AvatarImage src={imagePreview} alt={values.name} />
                        <AvatarFallback>
                          {values.name ? values.name.charAt(0).toUpperCase() : ''}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <input
                          accept="image/*"
                          className="hidden"
                          id="profile-image-upload"
                          type="file"
                          onChange={(e) => handleImageUpload(e, setFieldValue)}
                        />
                        <label htmlFor="profile-image-upload">
                          <Button
                            variant="outline"
                            className="mr-2"
                            asChild
                          >
                            <span>
                              <Camera className="w-4 h-4 mr-2" />
                              Upload Photo
                            </span>
                          </Button>
                        </label>
                        {imagePreview && (
                          <Button
                            variant="ghost"
                            onClick={() => handleRemoveImage(setFieldValue)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            type="button"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-6 gap-6">
                      <div className="col-span-6">
                        <Label htmlFor="name">Full Name</Label>
                        <Field name="name">
                          {({ field }) => (
                            <div>
                              <Input
                                {...field}
                                id="name"
                                className="mt-2 border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                error={touched.name && errors.name}
                                onBlur={handleBlur}
                              />
                              <ErrorMessage name="name" component="div" className="mt-1 text-sm text-red-600" />
                            </div>
                          )}
                        </Field>
                      </div>

                      <div className="col-span-6">
                        <Label htmlFor="title">Job Title</Label>
                        <Field name="title">
                          {({ field }) => (
                            <div>
                              <Input
                                {...field}
                                id="title"
                                className="mt-2 border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                error={touched.title && errors.title}
                                onBlur={handleBlur}
                              />
                              <ErrorMessage name="title" component="div" className="mt-1 text-sm text-red-600" />
                            </div>
                          )}
                        </Field>
                      </div>

                      <div className="col-span-6">
                        <Label htmlFor="email">Email Address</Label>
                        <Field name="email">
                          {({ field }) => (
                            <div>
                              <Input
                                {...field}
                                id="email"
                                type="email"
                                className="mt-2 border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                error={touched.email && errors.email}
                                onBlur={handleBlur}
                              />
                              <ErrorMessage name="email" component="div" className="mt-1 text-sm text-red-600" />
                            </div>
                          )}
                        </Field>
                      </div>
                    </div>
                  </Card>

                  {/* Contact Details */}
                  <Card className="p-6 border border-gray-100 shadow-sm">
                    <div className="border-b border-gray-100 pb-4 mb-6">
                      <h2 className="text-base font-semibold leading-7 text-gray-900">Contact Details</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Field name="phone">
                          {({ field }) => (
                            <div>
                              <Input
                                {...field}
                                id="phone"
                                className="mt-2 border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                error={touched.phone && errors.phone}
                                onBlur={handleBlur}
                              />
                              <ErrorMessage name="phone" component="div" className="mt-1 text-sm text-red-600" />
                            </div>
                          )}
                        </Field>
                      </div>

                      <div>
                        <Label htmlFor="workPhone">Work Phone</Label>
                        <Field name="workPhone">
                          {({ field }) => (
                            <div>
                              <Input
                                {...field}
                                id="workPhone"
                                className="mt-2 border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                error={touched.workPhone && errors.workPhone}
                                onBlur={handleBlur}
                              />
                              <ErrorMessage name="workPhone" component="div" className="mt-1 text-sm text-red-600" />
                            </div>
                          )}
                        </Field>
                      </div>

                      <div>
                        <Label htmlFor="twitter">Twitter Handle (@username)</Label>
                        <Field name="twitter">
                          {({ field }) => (
                            <div>
                              <Input
                                {...field}
                                id="twitter"
                                placeholder="@username"
                                className="mt-2 border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                error={touched.twitter && errors.twitter}
                                onBlur={handleBlur}
                              />
                              <ErrorMessage name="twitter" component="div" className="mt-1 text-sm text-red-600" />
                            </div>
                          )}
                        </Field>
                      </div>

                      <div>
                        <Label htmlFor="facebook">Facebook Profile</Label>
                        <Field name="facebook">
                          {({ field }) => (
                            <Input
                              {...field}
                              id="facebook"
                              placeholder="Facebook Profile"
                              className="mt-2 border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                              error={touched.facebook && errors.facebook}
                              onBlur={handleBlur}
                            />
                          )}
                        </Field>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Right Column - Tags & Labels and Organization & Settings */}
                <div className="space-y-8">
                  {/* Tags Section */}
                  <Card className="p-6 border border-gray-100 shadow-sm">
                    <div className="border-b border-gray-100 pb-4 mb-6">
                      <h2 className="text-base font-semibold leading-7 text-gray-900">Tags & Labels</h2>
                      <p className="mt-1 text-sm leading-6 text-gray-500">
                        Add tags to categorize and organize your contacts
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <Input
                          value={currentTag}
                          onChange={(e) => setCurrentTag(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddTag(values, setFieldValue);
                            }
                          }}
                          placeholder="Add tag"
                          className="flex-1 border border-gray-300"
                        />
                        <Button
                          type="button"
                          onClick={() => handleAddTag(values, setFieldValue)}
                          disabled={!currentTag.trim()}
                        >
                          <Plus className="w-4 h-4 mr-2" /> Add
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {values.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="flex items-center gap-1 px-2 py-1"
                          >
                            {tag}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-auto p-0 hover:bg-transparent"
                              onClick={() => handleRemoveTag(tag, values, setFieldValue)}
                            >
                              <Trash2 className="h-3 w-3 text-gray-500 hover:text-red-500" />
                            </Button>
                          </Badge>
                        ))}
                      </div>

                      {values.tags.length === 0 && (
                        <div className="mt-4 rounded-lg border-2 border-dashed border-gray-200 p-4">
                          <p className="text-center text-sm text-gray-500">
                            No tags added yet. Add tags to organize your contacts.
                          </p>
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Organization & Settings */}
                  <Card className="p-6 border border-gray-100 shadow-sm">
                    <div className="pb-4 mb-6">
                      <h2 className="text-base font-semibold leading-7 text-gray-900">
                        Organization & Settings
                      </h2>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Select
                          value={selectedCompany || "none"}
                          onValueChange={(value) => {
                            if (value === 'CREATE_NEW') {
                              handleCreateNewCompany(values); // Pass current form values
                            } else if (value === 'none') {
                              setSelectedCompany('');
                              setFieldValue('company', ''); // Clear Formik field
                            } else {
                              setSelectedCompany(value);
                              setFieldValue('company', value); // Set Formik field
                            }
                          }}
                          disabled={loadingCompanies}
                        >
                          <SelectTrigger className="border border-gray-300">
                            <SelectValue placeholder="No company selected" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">
                              No company selected
                            </SelectItem>
                            <SelectItem value="CREATE_NEW" className="text-blue-600 font-medium">
                              <Plus className="w-4 h-4 mr-2 inline-block" />
                              Create New Company
                            </SelectItem>
                            {companies.map((company) => (
                              <SelectItem key={company._id} value={company.name}>
                                {company.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {loadingCompanies && (
                          <p className="text-xs text-slate-500 mt-1">
                            Loading companies...
                          </p>
                        )}
                        {!loadingCompanies && companies.length === 0 && (
                          <p className="text-xs text-slate-500 mt-1">
                            No companies available. Create companies first.
                          </p>
                        )}
                        <ErrorMessage name="company" component="div" className="mt-1 text-sm text-red-600" />
                      </div>

                      <div>
                        <Select
                          value={values.timezone || "none"}
                          onValueChange={(value) => setFieldValue('timezone', value === 'none' ? '' : value)}
                          onBlur={() => handleBlur({ target: { name: 'timezone' } })}
                        >
                          <SelectTrigger className="border border-gray-300">
                            <SelectValue placeholder="Select timezone" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">
                              Select timezone
                            </SelectItem>
                            {timezones.map((tz) => (
                              <SelectItem key={tz} value={tz}>
                                {tz}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <ErrorMessage name="timezone" component="div" className="mt-1 text-sm text-red-600" />
                      </div>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Error Message */}
              {serverError && (
                <div className="mt-8">
                  <Alert variant="destructive">
                    <AlertDescription>
                      {serverError}
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 mt-10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/superadmin/contacts')}
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl border border-gray-100 hover:bg-gray-50/80 hover:border-gray-200 transition-all"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white border-0 shadow-[0_8px_25px_-8px_rgba(59,130,246,0.5)] hover:shadow-[0_8px_25px_-5px_rgba(59,130,246,0.6)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isEdit ? 'Update Contact' : 'Create Contact'}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ContactForm;