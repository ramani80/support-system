'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import EditorPage from '../../../superadmin/components/SolutionForm';
import Notification from '../../../../components/ui/notification';
import { useState, useCallback } from 'react';

const CreateSolutionPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const returnUrl = searchParams.get('returnUrl');
  const mode = searchParams.get('mode');
  const ticketId = searchParams.get('ticketId');

  const [notification, setNotification] = useState({
    open: false,
    message: '',
    type: 'default',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const closeNotification = useCallback(() => {
    setNotification((prev) => ({ ...prev, open: false }));
  }, []);

  const addSolution = async (formData) => {
    const res = await fetch('/api/solutions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Failed to create solution');
    }

    return data;
  };

  // Define afterSaveOrPublish to update dashboard via events/localStorage
  const afterSaveOrPublish = (articleData) => {
    try {
      console.log('Dispatching solutionCreated event with data:', articleData);
      localStorage.setItem('solutionCreated', Date.now().toString());
      localStorage.setItem('solutionData', JSON.stringify(articleData));
      window.dispatchEvent(new Event('storage')); // for multi-tab updates
      window.dispatchEvent(new CustomEvent('solutionCreated', { detail: { articleData } })); // immediate update
      console.log('solutionCreated event dispatched successfully');
    } catch (error) {
      console.error('Error dispatching solutionCreated event:', error);
    }
  };

  const buildRedirectUrl = (result) => {
    if (!returnUrl) return '/superadmin/solutions';

    try {
      const decodedReturnUrl = decodeURIComponent(returnUrl);
      const url = new URL(decodedReturnUrl, window.location.origin);

      // Add solution data as query parameters
      url.searchParams.set('solutionId', result.data._id);
      url.searchParams.set('solutionTitle', result.data.title);

      return url.toString();
    } catch (error) {
      console.error('Invalid return URL:', error);
      return '/superadmin/solutions';
    }
  };

  const handleSubmit = async (formData) => {
    console.log('handleSubmit called with formData:', formData);
    setIsSubmitting(true);
    
    try {
      const result = await addSolution(formData);
      console.log('API response:', result);

      if (result.success && result.data) {
        console.log('Solution created successfully, updating dashboard with:', result.data);
        // Update dashboard with the new article
        afterSaveOrPublish(result.data);

        setNotification({
          open: true,
          message: 'Solution created successfully!',
          type: 'success',
        });

        // Redirect after short delay to allow user to see notification
        setTimeout(() => {
          const redirectUrl = buildRedirectUrl(result);
          router.push(redirectUrl);
        }, 1500);
      } else {
        console.log('API returned error:', result.error);
        setNotification({
          open: true,
          message: result.error || 'Failed to create solution',
          type: 'destructive',
        });
      }
    } catch (error) {
      console.error('Failed to create solution:', error);
      setNotification({
        open: true,
        message: error.message || 'Failed to create solution, please try again.',
        type: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      <EditorPage onSubmit={handleSubmit} mode={mode} ticketId={ticketId} isSubmitting={isSubmitting} />

      <Notification
        open={notification.open}
        message={notification.message}
        type={notification.type}
        onClose={closeNotification}
        duration={3000}
      />
    </div>
  );
};

export default CreateSolutionPage;
