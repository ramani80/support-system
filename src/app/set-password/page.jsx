// src/app/set-password/page.js
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form'; // Assuming you use react-hook-form
import * as yup from 'yup'; // Assuming you use yup for validation
import { yupResolver } from '@hookform/resolvers/yup';

// Validation schema for the form
const passwordSchema = yup.object().shape({
    password: yup.string()
        .min(8, 'Password must be at least 8 characters')
        .required('Password is required'),
    confirmPassword: yup.string()
        .oneOf([yup.ref('password'), null], 'Passwords must match')
        .required('Confirm Password is required'),
});

const SetPasswordPage = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get('email');
    const token = searchParams.get('token');
    const [statusMessage, setStatusMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(passwordSchema),
    });

    // Handle form submission
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        setStatusMessage('');

        try {
            const response = await fetch('/api/auth/set-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, token, newPassword: data.password }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                setStatusMessage('Password set successfully! Redirecting to home...');
                setTimeout(() => {
                    router.push('/'); // Redirect to the home page
                }, 2000);
            } else {
                setStatusMessage(result.message || 'Failed to set password. Please try again.');
            }
        } catch (error) {
            console.error('Password setting error:', error);
            setStatusMessage('An error occurred. Please try again later.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!email || !token) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-red-500">Invalid access. Please use the link from your email.</p>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <form onSubmit={handleSubmit(onSubmit)} className="p-8 bg-white rounded-lg shadow-md w-full max-w-md">
                <h1 className="text-2xl font-bold text-center mb-6">Set Your New Password</h1>
                <p className="text-center text-sm text-gray-600 mb-4">For account: {email}</p>
                
                {statusMessage && (
                    <div className={`p-3 mb-4 rounded ${statusMessage.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {statusMessage}
                    </div>
                )}
                
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                        New Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        {...register('password')}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                    {errors.password && <p className="text-red-500 text-xs italic mt-1">{errors.password.message}</p>}
                </div>
                
                <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="confirmPassword">
                        Confirm Password
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        {...register('confirmPassword')}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    />
                    {errors.confirmPassword && <p className="text-red-500 text-xs italic mt-1">{errors.confirmPassword.message}</p>}
                </div>
                
                <div className="flex items-center justify-between">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50"
                    >
                        {isSubmitting ? 'Setting Password...' : 'Set Password'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SetPasswordPage;