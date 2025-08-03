'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import TicketForm from '../../../components/TicketForm';

// Assuming you have a reusable Button component from Shadcn UI
import { Button } from '../../../../../components/ui/button';
// Assuming you might have a dedicated Alert component or a simple div for messages
import { Alert, AlertDescription, AlertTitle } from '../../../../../components/ui/alert';
import { Terminal } from 'lucide-react'; // Example icon for Alert

// You might want to create a simple LoadingSpinner or ErrorAlert component
// For now, I'll inline basic Tailwind for them.

export default function EditTicket() {
  const { id } = useParams();
  const router = useRouter();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(''); // Used for both error and success messages
  const [showAlert, setShowAlert] = useState(false); // Controls visibility of the alert

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError("No ticket ID provided. Please go back to the tickets list.");
      setShowAlert(true);
      return;
    }

    const fetchTicket = async () => {
      try {
        const res = await fetch(`/api/tickets/${id}`);
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to fetch ticket details');
        }
        const { data } = await res.json(); // Destructure 'data' from the successful response

        console.log("Fetched data in EditTicket:", data); // Debugging: Check fetched data

        // Set initial values that TicketForm expects
        setInitialValues({
          _id: data._id || '', // Pass _id for the PUT request in onSubmit
          contact: data.contact || '', // Use 'contact' as per your schema and fetched data
          email: data.email || '',
          phone: data.phone || '',
          ticketId: data.ticketId || '',
          issueType: data.issueType || '',
          priority: data.priority || '',
          status: data.status || 'Open',
          subject: data.subject || '',
          description: data.description || '',
          fileName: data.fileName || '', // For displaying existing file name
          file: null // The actual file object is null unless a new one is uploaded
        });
      } catch (err) {
        console.error('Error loading ticket:', err);
        setError(`Error loading ticket: ${err.message}`);
        setShowAlert(true);
        // Optionally, redirect after a short delay if a critical error
        // setTimeout(() => router.push('/superadmin/tickets'), 3000);
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [id, router]);

  const handleSubmit = async (values) => {
    try {
      // The TicketForm's onSubmit prop is designed to be called here.
      // This allows EditTicket to handle the actual API call logic.
      const res = await fetch(`/api/tickets/${values._id}`, { // Use values._id for PUT
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values) // Assuming values are ready for API
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to update ticket');
      }

      console.log('Ticket updated:', await res.json());
      setError('Ticket updated successfully!');
      setShowAlert(true);

      // Redirect after a short delay to allow user to see success message
      setTimeout(() => router.push('/superadmin/tickets'), 1500);
    } catch (err) {
      console.error('Error updating ticket:', err);
      setError(`Error updating ticket: ${err.message}`);
      setShowAlert(true);
      // Re-throw so TicketForm's catch block can also pick it up if onSubmit is defined there
      throw err;
    }
  };

  // Inline Loading Spinner (replace with a dedicated component if you have one)
  const LoadingSpinner = () => (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-4 border-blue-500 border-t-transparent"></div>
      <p className="mt-4 text-lg text-gray-700">Loading Ticket...</p>
    </div>
  );

  // Inline Error Alert (replace with a dedicated component if you have one)
  const ErrorAlert = ({ message, onDismiss, isSuccess = false }) => (
    <div className={`fixed bottom-4 left-1/2 -translate-x-1/2 w-11/12 max-w-sm z-50 transition-opacity duration-300 ${showAlert ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <Alert variant={isSuccess ? "default" : "destructive"}>
        <Terminal className="h-4 w-4" />
        <AlertTitle>{isSuccess ? "Success!" : "Error!"}</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          {message}
          <Button variant="ghost" size="sm" onClick={onDismiss} className="ml-4">
            &times;
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );


  if (loading) {
    return <LoadingSpinner />;
  }

  if (error && !initialValues) { // Show persistent error if no data could be loaded initially
    return (
      <div className="p-6 text-center">
        <Alert variant="destructive" className="mx-auto max-w-md">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error Loading Ticket</AlertTitle>
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/superadmin/tickets')} className="mt-4">
          Back to Tickets
        </Button>
      </div>
    );
  }

  if (!initialValues) { // Fallback if data somehow becomes null after loading, though less likely now
    return (
      <div className="p-6 text-center">
        <Alert variant="destructive" className="mx-auto max-w-md">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Ticket Not Found</AlertTitle>
          <AlertDescription>
            The ticket data could not be loaded. It might not exist or there was a problem.
          </AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/superadmin/tickets')} className="mt-4">
          Back to Tickets
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">
        Edit Ticket
      </h1>
      <TicketForm
        initialValues={initialValues}
        onSubmit={handleSubmit} // Pass the handleSubmit from EditTicket
        mode="edit"
      />

      {/* Snackbar replacement (fixed alert at bottom) */}
      <ErrorAlert
        message={error}
        onDismiss={() => setShowAlert(false)}
        isSuccess={error.includes("successfully")}
      />
    </div>
  );
}