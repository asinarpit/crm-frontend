'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import SignUpForm from '@/components/auth/SignUpForm';
import { authAPI, getErrorMessage } from '@/lib/apiClient';

export default function SignUpPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async (formData) => {
    setIsLoading(true);

    try {
      // Prepare data for API (convert dateOfJoining to date_of_joining)
      const apiData = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        age: parseInt(formData.age),
        email: formData.email,
        password: formData.password,
        employee_id: formData.employee_id,
        department: formData.department,
        date_of_joining: formData.dateOfJoining
      };

      // Call register API
      const result = await authAPI.register(apiData);

      // Save token and user data
      const token = result.token || result.accessToken || result.jwt || result.data?.token;
      if (token) {
        localStorage.setItem('token', token);
      }

      if (result.user) {
        localStorage.setItem('user', JSON.stringify(result.user));
      }

      // Save registered email for convenience
      localStorage.setItem('registeredEmail', formData.email.trim().toLowerCase());
      localStorage.setItem('isAuthenticated', 'true');

      // Show success toast
      toast.success('Registration successful! Redirecting to dashboard...');

      // Redirect to dashboard (user is already authenticated)
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);

    } catch (error) {
      console.error('Signup error:', error);
      const errorMessage = getErrorMessage(error);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return <SignUpForm onSubmit={handleSignUp} isLoading={isLoading} />;
}