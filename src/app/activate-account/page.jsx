// src/app/activate-account/page.js
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import LoadingSpinner from '../../components/ui/LoadingSpinner'; // Assume you have a loading spinner component

const ActivateAccountPage = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [message, setMessage] = useState('Verifying your activation link...');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = searchParams.get('token');

        if (!token) {
            setMessage('Activation token is missing. Please check your email for the correct link.');
            setLoading(false);
            return;
        }

        const verifyToken = async () => {
            try {
                const response = await fetch(`/api/auth/activate?token=${token}`);
                const data = await response.json();

                if (response.ok && data.success) {
                    // Token is valid, redirect to password setup page with the user's email
                    // We also pass the token to the next page for the final password submission
                    router.push(`/set-password?email=${data.email}&token=${token}`);
                } else {
                    setMessage(data.error || 'Invalid or expired activation link. Or account already activated.');
                }
            } catch (error) {
                console.error('Activation error:', error);
                setMessage('An error occurred during verification. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        verifyToken();
    }, [searchParams, router]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="p-8 bg-white rounded-lg shadow-md text-center">
                <h1 className="text-2xl font-bold mb-4">Account Activation</h1>
                {loading ? <LoadingSpinner /> : null}
                <p>{message}</p>
            </div>
        </div>
    );
};

export default ActivateAccountPage;