'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from 'formik'; // Import Formik components
import { Card } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Label } from "../../../components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../../components/ui/select";
import { Loader2, Calendar } from "lucide-react";
import { companyValidationSchema } from '../lib/validationSchemas'; // Import the schema

export default function AddCompanyForm({ editMode = false, initialData = {}, onSubmit }) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: '',
    type: 'default'
  });

  // Initial values for Formik
  const initialFormikValues = {
    name: initialData?.name || '',
    description: initialData?.description || '',
    notes: initialData?.notes || '',
    domain: initialData?.domain || '',
    healthScore: initialData?.healthScore || '',
    accountTier: initialData?.accountTier || '',
    renewalDate: initialData?.renewalDate
      ? new Date(initialData.renewalDate).toISOString().split('T')[0]
      : '',
    industry: initialData?.industry || ''
  };

  // Function to display temporary notifications
  const showNotification = (message, type = 'default') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: 'default' });
    }, 4000); // Notification disappears after 4 seconds
  };

  // Get today's date in YYYY-MM-DD format for the min attribute of the date input
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto py-6">
        <Formik
          initialValues={initialFormikValues}
          validationSchema={companyValidationSchema}
          enableReinitialize={true} // Important for edit mode
          onSubmit={async (values, { setSubmitting }) => {
            setLoading(true); // Show loading indicator
            setSubmitting(true);

            try {
              if (onSubmit) {
                await onSubmit(values);
              } else {
                const method = editMode ? 'PUT' : 'POST';
                const url = editMode ? `/api/company/${initialData._id}` : '/api/company';

                const res = await fetch(url, {
                  method,
                  headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                  },
                  body: JSON.stringify(values)
                });

                const contentType = res.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                  const textResponse = await res.text();
                  console.error('AddCompanyForm: Server returned non-JSON response:', textResponse);
                  throw new Error(`Server returned non-JSON response. Status: ${res.status}. Response: ${textResponse}`);
                }

                const result = await res.json();

                if (!res.ok) {
                  throw new Error(result.error || `Failed to ${editMode ? 'update' : 'add'} company`);
                }
              }

              showNotification(`Company ${editMode ? 'updated' : 'added'} successfully`, 'default');
              router.push('/superadmin/company');
            } catch (err) {
              console.error(`AddCompanyForm: Error during ${editMode ? 'update' : 'create'} operation:`, err);
              if (err.message.includes('Failed to fetch')) {
                showNotification('Network error. Please check your connection.', 'destructive');
              } else if (err.message.includes('non-JSON response')) {
                showNotification('Server error. Please try again later.', 'destructive');
              } else {
                showNotification(err.message, 'destructive');
              }
            } finally {
              setLoading(false); // Hide loading indicator
              setSubmitting(false);
            }
          }}
        >
          {({ values, handleChange, handleBlur, setFieldValue, isSubmitting, errors, touched }) => (
            <Form>
              <Card className="max-w-[1200px] mx-auto p-6 sm:p-8 bg-white border border-gray-200 rounded-lg">
                <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                  {editMode ? 'Edit Company' : 'Create New Company'}
                </h1>
                <p className="text-sm text-gray-600 mb-8">Fields marked with * are mandatory</p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
                  <div className="col-span-full">
                    <Label htmlFor="companyName" className="block text-sm font-medium text-gray-700">Company Name*</Label>
                    <Input
                      id="companyName"
                      name="name"
                      value={values.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Enter company name"
                      className="w-full h-10 px-3 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      error={touched.name && errors.name}
                    />
                    <ErrorMessage name="name" component="div" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2 col-span-full">
                    <Label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</Label>
                    <textarea
                      id="description"
                      name="description"
                      rows={4}
                      placeholder="Enter company description"
                      value={values.description}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none"
                      error={touched.description && errors.description}
                    />
                    <ErrorMessage name="description" component="div" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2 col-span-full">
                    <Label htmlFor="notes">Notes</Label>
                    <textarea
                      id="notes"
                      name="notes"
                      rows={3}
                      placeholder="Enter additional notes"
                      value={values.notes}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="w-full min-h-[100px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      error={touched.notes && errors.notes}
                    />
                    <ErrorMessage name="notes" component="div" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2 mb-6">
                    <Label htmlFor="domain" className="block text-sm font-medium text-gray-700">Domains for this company</Label>
                    <Select value={values.domain} onValueChange={(value) => setFieldValue('domain', value)} onBlur={() => handleBlur({ target: { name: 'domain' } })}>
                      <SelectTrigger id="domain" className="w-full h-10 px-3 bg-white border border-gray-300 rounded-md shadow-sm hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500">
                        <SelectValue placeholder="Select domain" />
                      </SelectTrigger>
                      <SelectContent className="w-full bg-white border border-gray-200 rounded-md shadow-lg" position="popper" sideOffset={5}>
                        <SelectItem value="technology" className="h-9 px-2 hover:bg-gray-100">Technology</SelectItem>
                        <SelectItem value="healthcare" className="h-9 px-2 hover:bg-gray-100">Healthcare</SelectItem>
                        <SelectItem value="finance" className="h-9 px-2 hover:bg-gray-100">Finance</SelectItem>
                        <SelectItem value="retail" className="h-9 px-2 hover:bg-gray-100">Retail</SelectItem>
                        <SelectItem value="manufacturing" className="h-9 px-2 hover:bg-gray-100">Manufacturing</SelectItem>
                        <SelectItem value="education" className="h-9 px-2 hover:bg-gray-100">Education</SelectItem>
                        <SelectItem value="other" className="h-9 px-2 hover:bg-gray-100">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <ErrorMessage name="domain" component="div" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="healthScore">Health Score</Label>
                    <Select value={values.healthScore} onValueChange={(value) => setFieldValue('healthScore', value)} onBlur={() => handleBlur({ target: { name: 'healthScore' } })}>
                      <SelectTrigger id="healthScore" className="w-full h-10 px-3 bg-white border border-gray-300 rounded-md shadow-sm hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500">
                        <SelectValue placeholder="Select health score" />
                      </SelectTrigger>
                      <SelectContent className="w-full bg-white border border-gray-200 rounded-md shadow-lg" position="popper" sideOffset={5}>
                        <SelectItem value="excellent">Excellent (90-100)</SelectItem>
                        <SelectItem value="good">Good (70-89)</SelectItem>
                        <SelectItem value="average">Average (50-69)</SelectItem>
                        <SelectItem value="poor">Poor (0-49)</SelectItem>
                        <SelectItem value="unknown">Unknown</SelectItem>
                      </SelectContent>
                    </Select>
                    <ErrorMessage name="healthScore" component="div" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accountTier">Account Tier</Label>
                    <Select value={values.accountTier} onValueChange={(value) => setFieldValue('accountTier', value)} onBlur={() => handleBlur({ target: { name: 'accountTier' } })}>
                      <SelectTrigger id="accountTier" className="w-full h-10 px-3 bg-white border border-gray-300 rounded-md shadow-sm hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500">
                        <SelectValue placeholder="Select account tier" />
                      </SelectTrigger>
                      <SelectContent className="w-full bg-white border border-gray-200 rounded-md shadow-lg" position="popper" sideOffset={5}>
                        <SelectItem value="enterprise">Enterprise</SelectItem>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="basic">Basic</SelectItem>
                      </SelectContent>
                    </Select>
                    <ErrorMessage name="accountTier" component="div" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="renewalDate">Renewal Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input
                        id="renewalDate"
                        type="date"
                        name="renewalDate"
                        value={values.renewalDate}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        min={today}
                        className="pl-10"
                        error={touched.renewalDate && errors.renewalDate}
                      />
                    </div>
                    <ErrorMessage name="renewalDate" component="div" className="text-sm text-red-500 mt-1" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Select value={values.industry} onValueChange={(value) => setFieldValue('industry', value)} onBlur={() => handleBlur({ target: { name: 'industry' } })}>
                      <SelectTrigger id="industry" className="w-full h-10 px-3 bg-white border border-gray-300 rounded-md shadow-sm hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500">
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent className="w-full bg-white border border-gray-200 rounded-md shadow-lg" position="popper" sideOffset={5}>
                        <SelectItem value="technology">Technology</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="manufacturing">Manufacturing</SelectItem>
                        <SelectItem value="retail">Retail</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="consulting">Consulting</SelectItem>
                        <SelectItem value="real-estate">Real Estate</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <ErrorMessage name="industry" component="div" className="text-sm text-red-500 mt-1" />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    disabled={loading || isSubmitting}
                    className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading || isSubmitting}
                    className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading || isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {editMode ? 'Saving...' : 'Creating...'}
                      </>
                    ) : (
                      editMode ? 'Save changes' : 'Create company'
                    )}
                  </Button>
                </div>
              </Card>
            </Form>
          )}
        </Formik>

        {/* Notification */}
        {notification.show && (
          <Alert
            variant={notification.type}
            className={`fixed top-4 right-4 max-w-md z-50 rounded-xl border-0 backdrop-blur-sm
              ${notification.type === 'default' ? 'bg-green-50/95 text-green-800 shadow-[0_8px_30px_-12px_rgba(34,197,94,0.4)]' : ''}
              ${notification.type === 'destructive' ? 'bg-red-50/95 text-red-800 shadow-[0_8px_30px_-12px_rgba(239,68,68,0.4)]' : ''}
              animate-in slide-in-from-top-right duration-300`}
          >
            <AlertDescription className="flex items-center">
              {notification.type === 'default' && (
                <svg className="w-4 h-4 mr-2" fill="none" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
              {notification.type === 'destructive' && (
                <svg className="w-4 h-4 mr-2" fill="none" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              {notification.message}
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}