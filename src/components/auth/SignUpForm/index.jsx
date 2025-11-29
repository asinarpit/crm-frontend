'use client';
import { useState } from 'react';
import { Check } from 'lucide-react';

export default function SignUpForm({ onSubmit, isLoading: externalLoading }) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswordCheck, setShowPasswordCheck] = useState(false);
  const [values, setValues] = useState({
    first_name: '',
    last_name: '',
    age: '',
    email: '',
    password: '',
    confirmPassword: '',
    employee_id: '',
    department: '',
    dateOfJoining: ''
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!values.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!values.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!values.age || values.age < 18) newErrors.age = 'Age must be 18 or above';
    if (!values.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = 'Valid email is required';
    if (values.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (values.password !== values.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!values.employee_id.trim()) newErrors.employee_id = 'Employee ID is required';
    if (!values.department.trim()) newErrors.department = 'Department is required';
    if (!values.dateOfJoining) newErrors.dateOfJoining = 'Date of joining is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePasswordConfirmChange = (e) => {
    handleChange(e);
    setShowPasswordCheck(
      e.target.value === values.password && e.target.value !== ''
    );
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      console.log('Form validation passed, submitting:', values);

      // Remove confirmPassword before sending to API
      const { confirmPassword, ...dataToSend } = values;

      // Call the parent's onSubmit function with the form data
      if (onSubmit) {
        await onSubmit(dataToSend);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  const loading = isLoading || externalLoading;

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-linear-to-br from-indigo-900 via-purple-900 to-indigo-800 relative overflow-hidden">
      {/* Background Image/Pattern (simulating coins) */}
      <div
        className="absolute inset-0 opacity-20 bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/bg-image.jpg')"
        }}
      ></div>

      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500 rounded-full blur-3xl"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full blur-3xl"></div>
      </div>

      {/* Form Container */}
      <div className="relative w-full max-w-4xl">
        {/* Logo Circle - Top Right */}
        <div className="flex justify-end mb-4 sm:mb-6">
          <div className="w-32 h-32 sm:w-40 sm:h-40 lg:w-48 lg:h-48 bg-gray-200 rounded-full flex items-center justify-center shadow-2xl">
            <div className="text-center">
              <div className="text-gray-800 font-bold text-base sm:text-lg lg:text-xl">App logo</div>
              <div className="text-gray-600 text-xs sm:text-sm lg:text-base mt-1">and</div>
              <div className="text-gray-800 font-bold text-base sm:text-lg lg:text-xl">Tagline</div>
            </div>
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6">
          {/* Sign up Title */}
          <h1 className="text-white text-3xl sm:text-4xl lg:text-5xl font-bold">Sign up</h1>

          {/* Form Grid - 2 columns on larger screens */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {/* First Name */}
            <div className="w-full">
              <input
                type="text"
                name="first_name"
                placeholder="Enter First name"
                value={values.first_name}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              {errors.first_name && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.first_name}</span>
              )}
            </div>

            {/* Last Name */}
            <div className="w-full">
              <input
                type="text"
                name="last_name"
                placeholder="Enter Last name"
                value={values.last_name}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              {errors.last_name && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.last_name}</span>
              )}
            </div>

            {/* Age */}
            <div className="w-full">
              <input
                type="number"
                name="age"
                placeholder="Enter Age"
                value={values.age}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              {errors.age && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.age}</span>
              )}
            </div>

            {/* Email */}
            <div className="w-full">
              <input
                type="email"
                name="email"
                placeholder="Enter Email"
                value={values.email}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              {errors.email && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.email}</span>
              )}
            </div>

            {/* Password */}
            <div className="w-full">
              <input
                type="password"
                name="password"
                placeholder="Enter Password"
                value={values.password}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              {errors.password && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.password}</span>
              )}
            </div>

            {/* Confirm Password */}
            <div className="relative w-full">
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={values.confirmPassword}
                onChange={handlePasswordConfirmChange}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 pr-12 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              {showPasswordCheck && !errors.confirmPassword && (
                <div className="absolute right-3 top-3 sm:top-3.5 w-7 h-7 sm:w-8 sm:h-8 bg-green-500 rounded-full flex items-center justify-center animate-fadeIn">
                  <Check className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
              )}
              {errors.confirmPassword && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.confirmPassword}</span>
              )}
            </div>

            {/* Employee ID */}
            <div className="w-full">
              <input
                type="text"
                name="employee_id"
                placeholder="Enter Employee Id"
                value={values.employee_id}
                onChange={handleChange}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              {errors.employee_id && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.employee_id}</span>
              )}
            </div>

            {/* Department - Dropdown matching database ENUM */}
            <div className="w-full">
              <select
                name="department"
                value={values.department}
                onChange={handleChange}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0.75rem center',
                  backgroundSize: '1.5em 1.5em',
                  paddingRight: '2.5rem'
                }}
              >
                <option value="" disabled>Select Department</option>
                <option value="Sales">Sales</option>
                <option value="HR">HR</option>
                <option value="Accounts">Accounts</option>
                <option value="Marketing">Marketing</option>
              </select>
              {errors.department && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.department}</span>
              )}
            </div>

            {/* Date of Joining */}
            <div className="w-full sm:col-span-1">
              <input
                type="text"
                name="dateOfJoining"
                placeholder="Enter date of joining"
                value={values.dateOfJoining}
                onChange={handleChange}
                onFocus={(e) => e.target.type = 'date'}
                onBlur={(e) => {
                  if (!e.target.value) e.target.type = 'text';
                }}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/95 backdrop-blur-sm text-gray-800 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              />
              {errors.dateOfJoining && (
                <span className="text-red-300 text-xs sm:text-sm mt-1 block">{errors.dateOfJoining}</span>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full sm:w-80 py-3.5 sm:py-4 mt-4 sm:mt-6 bg-purple-400 hover:bg-purple-500 text-indigo-900 font-bold text-base sm:text-lg rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 active:scale-95"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Loading...
              </span>
            ) : (
              'SIGN UP'
            )}
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
}