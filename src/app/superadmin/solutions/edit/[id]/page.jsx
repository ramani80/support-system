'use client';

import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import SolutionForm from '../../../components/SolutionForm';
import Notification from "../../../../../components/ui/notification";
import { Button } from "../../../../../components/ui/button";

const EditSolutionPage = () => {
  const router = useRouter();
  const params = useParams();
  const solutionId = params.id;
  
  const [solution, setSolution] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    type: 'default'
  });

  // Fetch solution data
  useEffect(() => {
    const fetchSolution = async () => {
      if (!solutionId) {
        setError('Solution ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(`/api/solutions/${solutionId}`, {
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch solution');
        }

        const data = await response.json();
        setSolution(data.success ? data.data : data);
      } catch (err) {
        console.error('Error fetching solution:', err);
        setError(err.message || 'Failed to load solution');
      } finally {
        setLoading(false);
      }
    };

    fetchSolution();
  }, [solutionId]);

  const updateSolution = async (formData) => {
    const res = await fetch(`/api/solutions/${solutionId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Failed to update solution');
    }

    return await res.json();
  };

  const handleSubmit = async (formData) => {
    try {
      const result = await updateSolution(formData);
      console.log('Solution updated successfully:', result);

      setNotification({
        open: true,
        message: 'Solution updated successfully!',
        type: 'success',
      });

      // Redirect to solutions list after successful update
      setTimeout(() => {
        router.push('/superadmin/solutions');
      }, 1500);
    } catch (error) {
      console.error('Error updating solution:', error);
      setNotification({
        open: true,
        message: error.message || 'Failed to update solution. Please try again.',
        type: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh] flex-col gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-sm text-muted-foreground">
          Loading solution...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button 
          variant="outline" 
          onClick={() => router.push('/superadmin/solutions')}
          className="mt-4"
        >
          Back to Solutions
        </Button>
      </div>
    );
  }

  if (!solution) {
    return (
      <div className="p-6">
        <Alert variant="warning" className="mb-4">
          <AlertDescription>Solution not found</AlertDescription>
        </Alert>
        <Button 
          variant="outline" 
          onClick={() => router.push('/superadmin/solutions')}
          className="mt-4"
        >
          Back to Solutions
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <SolutionForm 
        onSubmit={handleSubmit} 
        initialData={solution}
        isEdit={true}
      />

      <Notification
        open={notification.open}
        message={notification.message}
        type={notification.type}
        onClose={() => setNotification({ ...notification, open: false })}
        duration={3000}
      />
    </div>
  );
};

export default EditSolutionPage;
