'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const OTPLoginPage = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState({ email: '', otp: '' });
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const router = useRouter();

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    
    if (value && !validateEmail(value)) {
      setErrors(prev => ({ ...prev, email: 'Please enter a valid email' }));
    } else {
      setErrors(prev => ({ ...prev, email: '' }));
      setApiError(''); // Clear API error on input change
    }
  };

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    setOtp(value);
    
    if (value && value.length !== 6) {
      setErrors(prev => ({ ...prev, otp: 'OTP must be 6 digits' }));
    } else {
      setErrors(prev => ({ ...prev, otp: '' }));
    }
  };

  // Send OTP via forgot-password API
  const sendOTP = async (email) => {
    setIsLoading(true);
    setApiError('');
    try {
      const response = await fetch('https://crm-backend-qmu1.onrender.com/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to send OTP. Please try again.');
      }

      const data = await response.json();
      console.log('OTP sent successfully:', data);
      setOtpSent(true);
      alert('OTP has been sent to your email!'); // Or show a toast/notification
      return true;
    } catch (error) {
      console.error('Send OTP error:', error);
      setApiError(error.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    // Validate before submitting
    if (!email) {
      setErrors(prev => ({ ...prev, email: 'Email is required' }));
      return;
    }
    
    if (!validateEmail(email)) {
      setErrors(prev => ({ ...prev, email: 'Please enter a valid email' }));
      return;
    }
    
    if (!otp) {
      setErrors(prev => ({ ...prev, otp: 'OTP is required' }));
      return;
    }
    
    if (otp.length !== 6) {
      setErrors(prev => ({ ...prev, otp: 'OTP must be 6 digits' }));
      return;
    }

    if (email && otp && !errors.email && !errors.otp) {
      setIsLoading(true);
      setApiError('');
      try {
        // TODO: Integrate OTP verification API (likely /api/auth/verify-otp or /api/auth/reset-password)
        // For now, assuming success and storing in localStorage (replace with real API)
        console.log('Verifying OTP for:', { email, otp });
        
        // Example verification fetch (update endpoint/body based on backend):
        // const verifyResponse = await fetch('/api/verify-otp', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({ email, otp }),
        // });
        // if (!verifyResponse.ok) throw new Error('Invalid OTP');
        // const verifyData = await verifyResponse.json();
        
        // On success: Store auth (token/user) and redirect
        localStorage.setItem('user', JSON.stringify({ email })); // Replace with actual user data
        localStorage.setItem('isAuthenticated', 'true');
        
        router.push('/dashboard');
      } catch (error) {
        console.error('Login error:', error);
        setApiError('Invalid OTP. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSignUp = () => {
    console.log('Redirecting to signup');
    router.push('/signup');
  };

  const handleResendOTP = async () => {
    if (!email) {
      setErrors(prev => ({ ...prev, email: 'Please enter your email first' }));
      return;
    }
    
    if (!validateEmail(email)) {
      setErrors(prev => ({ ...prev, email: 'Please enter a valid email' }));
      return;
    }
    
    const success = await sendOTP(email);
    if (success) {
      // Optionally reset OTP field
      setOtp('');
      setOtpSent(true);
    }
  };

  // Auto-send OTP on email validation (optional - or trigger on "Send OTP" button)
  const handleSendOTP = async () => {
    if (!email || !validateEmail(email)) {
      setErrors(prev => ({ ...prev, email: 'Please enter a valid email' }));
      return;
    }
    await sendOTP(email);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/images/bg-image.jpg)',
          filter: 'brightness(0.4)'
        }}
      />
      
      {/* Bluish Overlay */}
      <div className="absolute inset-0 bg-linear-to-br from-blue-900/60 via-blue-800/50 to-indigo-900/60" />

      <div className="w-full max-w-md relative z-10">
        <div className="">
          {/* Logo Circle */}
          <div className="flex justify-center mb-8">
            <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-800">App logo</p>
                <p className="text-sm font-semibold text-gray-800">and</p>
                <p className="text-sm font-semibold text-gray-800">tagline</p>
              </div>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-3xl font-bold text-white text-center mb-8">LOG IN via OTP</h2>

          {/* API Error Display */}
          {apiError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
              {apiError}
            </div>
          )}

          {/* Email Input */}
          <div className="mb-4">
            <Input
              type="email"
              name="email"
              placeholder="Enter Email"
              value={email}
              onChange={handleEmailChange}
              error={errors.email}
              className="rounded-full px-5 py-4"
            />
            {/* Optional: Send OTP Button */}
            {email && validateEmail(email) && !otpSent && (
              <Button
                onClick={handleSendOTP}
                className="w-full mt-2 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-full text-sm"
                disabled={isLoading}
                type="button"
              >
                {isLoading ? 'Sending...' : 'Send OTP'}
              </Button>
            )}
          </div>

          {/* OTP Input (show after OTP sent or always) */}
          {(otpSent || otp) && (
            <div className="mb-2">
              <Input
                type="text"
                name="otp"
                placeholder="Enter OTP"
                value={otp}
                onChange={handleOtpChange}
                error={errors.otp}
                className="rounded-full px-5 py-4"
              />
            </div>
          )}

          {/* OTP Expiry Text */}
          {otpSent && (
            <p className="text-white text-xs mb-6 px-2">
              The OTP will expire in 10 min.{' '}
              <Button 
                onClick={handleResendOTP}
                variant="link"
                className="underline hover:text-purple-300 text-white p-0 h-auto text-xs"
                type="button"
                disabled={isLoading}
              >
                {isLoading ? 'Resending...' : 'Click here to resend.'}
              </Button>
            </p>
          )}

          {/* Login Button */}
          <Button
            onClick={handleLogin}
            className="w-full bg-purple-400 hover:bg-purple-500 text-white font-bold py-4 rounded-full transition duration-300 mb-6"
            disabled={!email || !otp || !!errors.email || !!errors.otp || isLoading}
            type="button"
          >
            {isLoading ? 'Verifying...' : 'LOG IN'}
          </Button>

          {/* Sign Up Link */}
          <p className="text-center text-white text-sm">
            New here? <Button 
              onClick={handleSignUp}
              variant="link"
              className="underline hover:text-purple-300 text-white p-0 h-auto text-sm ml-1"
              type="button"
            >
              Sign up now!
            </Button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OTPLoginPage;