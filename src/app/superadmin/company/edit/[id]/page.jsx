'use client';
import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AddCompanyForm from '../../../components/CompanyForm'; // Adjust path if necessary
import { Alert, AlertDescription } from '../../../../../components/ui/alert'; // Import Alert for page-level errors

export default function EditCompanyPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id; // Get the company ID from the URL parameters

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // State to hold fetch errors

  useEffect(() => {
    const fetchCompany = async () => {
      if (!id) {
        setLoading(false);
        setError('Company ID not provided in URL.');
        return;
      }
      try {
        const res = await fetch(`/api/company/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to fetch company details.');
        }
        const data = await res.json();
        setCompany(data); // Set the fetched company data
      } catch (err) {
        console.error('Error fetching company:', err);
        setError(err.message); // Set the error message for display
        // Optionally redirect if company not found or access denied
        // router.push('/superadmin/company');
      } finally {
        setLoading(false); // End loading regardless of success or failure
      }
    };

    fetchCompany(); // Call the fetch function when the component mounts or ID changes
  }, [id, router]); // Dependencies: re-run if ID or router changes

  // Function to handle the update submission from AddCompanyForm
  const handleUpdateCompanySubmit = async (formData) => {
    try {
      const res = await fetch(`/api/company/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to update company.');
      }

      return await res.json(); // Return the updated company data
    } catch (error) {
      // Re-throw the error so AddCompanyForm's internal error handling can catch and display it
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-lg text-gray-600">Loading company details…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/superadmin/company')} className="mt-4">
          Go to Company List
        </Button>
      </div>
    );
  }

  if (!company) {
    // This case should ideally be covered by the error state if fetch fails,
    // but acts as a fallback if `company` is null after loading finishes without error.
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-lg text-gray-600">Company not found.</p>
      </div>
    );
  }

  return (
    <AddCompanyForm
      editMode={true} // Crucially set to true to enable edit mode in the form
      initialData={company} // Pass the fetched company data to pre-populate the form
      onSubmit={handleUpdateCompanySubmit} // Pass the update handler for form submission
    />
  );
}
