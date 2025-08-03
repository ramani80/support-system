// app/agent/edit/[id]/page.js
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '../../../../../components/ui/alert';
import { Loader2 } from 'lucide-react'; // Icon for loading spinner

import AgentForm from '../../../components/AgentForm';

export default function EditAgentPage({ params }) {
  const router = useRouter();
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAgent = async () => {
      try {
        const response = await fetch(`/api/agents/${params.id}`);

        if (!response.ok) {
          throw new Error('Failed to fetch agent');
        }

        // The API returns { success: true, data: agent_object }
        const result = await response.json(); // Renamed 'data' to 'result' for clarity

        if (result.success) {
          // --- START OF FIX ---
          // Correctly set the agent state to the 'data' property of the response
          setAgent(result.data);
          // --- END OF FIX ---
        } else {
          // Handle cases where API returns success: false but with a message
          throw new Error(result.message || 'Failed to fetch agent details');
        }
      } catch (err) {
        console.error('Error fetching agent:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchAgent();
    }
  }, [params.id]);

  const handleSubmit = async (values) => {
    try {
      const response = await fetch(`/api/agents/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        // Attempt to parse error message from response if available
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || 'Failed to update agent');
      }

      // Redirect to agents list or agent details
      router.push('/superadmin/agents');
    } catch (error) {
      console.error('Error updating agent:', error);
      setError(error.message); // Set error state for display
      // Don't re-throw, handle it here to keep the form visible with an error message
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[200px] py-8">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        <span className="ml-3 text-gray-600">Loading agent details...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 md:p-6">
        <Alert variant="destructive">
          <AlertTitle>Error!</AlertTitle>
          <AlertDescription>
            Error loading agent: {error}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="p-4 md:p-6">
        <Alert variant="warning">
          <AlertTitle>Not Found</AlertTitle>
          <AlertDescription>
            Agent not found. Please check the ID and try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Edit Agent</h1>
      <AgentForm
        onSubmit={handleSubmit}
        initialData={agent} // This will now correctly be the agent object itself
        isEdit={true}
      />
    </div>
  );
}
