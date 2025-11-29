'use client';
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Edit2, Save, X, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { leadsAPI, getErrorMessage } from '@/lib/apiClient';

export default function EditLeadPage() {
  const router = useRouter();
  const params = useParams();
  const leadId = params.id;

  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    jobTitle: '',
    leadSource: '',
    status: 'New',
    priority: 'Medium',
    age: '',
    gender: '',
    description: '',
    website: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: ''
  });

  const [originalFormData, setOriginalFormData] = useState({});

  // Fetch lead data
  useEffect(() => {
    if (leadId) {
      fetchLeadData();
    }
  }, [leadId]);

  const fetchLeadData = async () => {
    try {
      setLoading(true);
      const response = await leadsAPI.getLeadById(leadId);

      const leadData = {
        firstName: response.data.first_name || '',
        lastName: response.data.last_name || '',
        email: response.data.email || '',
        phone: response.data.phone || '',
        company: response.data.company || '',
        jobTitle: response.data.job_title || '',
        leadSource: response.data.lead_source || '',
        status: response.data.status || 'New',
        priority: response.data.priority || 'Medium',
        age: response.data.age || '',
        gender: response.data.gender || '',
        description: response.data.description || '',
        website: response.data.website || '',
        address: response.data.address || '',
        city: response.data.city || '',
        state: response.data.state || '',
        country: response.data.country || '',
        postalCode: response.data.postal_code || ''
      };

      setFormData(leadData);
      setOriginalFormData(leadData);
    } catch (error) {
      console.error('Error fetching lead:', error);
      toast.error(getErrorMessage(error));
      router.push('/dashboard/all-leads');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // Prepare data for API
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        company: formData.company || undefined,
        jobTitle: formData.jobTitle || undefined,
        leadSource: formData.leadSource || undefined,
        status: formData.status,
        priority: formData.priority,
        age: formData.age ? parseInt(formData.age) : undefined,
        gender: formData.gender || undefined,
        description: formData.description || undefined,
        website: formData.website || undefined,
        address: formData.address || undefined,
        city: formData.city || undefined,
        state: formData.state || undefined,
        country: formData.country || undefined,
        postalCode: formData.postalCode || undefined
      };

      await leadsAPI.updateLead(leadId, updateData);

      setOriginalFormData({ ...formData });
      setIsEditing(false);
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
      toast.success('Lead updated successfully!');
    } catch (error) {
      console.error('Error updating lead:', error);
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({ ...originalFormData });
    setIsEditing(false);
  };

  const handleBack = () => {
    if (isEditing) {
      const confirmLeave = window.confirm('You have unsaved changes. Do you want to leave?');
      if (confirmLeave) {
        router.back();
      }
    } else {
      router.back();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading lead details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-slide-in">
          <Check size={20} />
          <span className="font-medium">Lead updated successfully!</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900 via-purple-800 to-purple-900 text-white sticky top-0 z-40 shadow-lg">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="hover:bg-purple-800 p-2 rounded-lg transition"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-lg sm:text-xl font-semibold">
                  {formData.firstName} {formData.lastName}
                </h1>
                <p className="text-xs sm:text-sm text-purple-200 mt-0.5">Lead Details</p>
              </div>
            </div>

            {!isEditing ? (
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition backdrop-blur-sm"
              >
                <Edit2 size={18} />
                <span className="hidden sm:inline">Edit</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 px-3 sm:px-4 py-2 rounded-lg transition backdrop-blur-sm disabled:opacity-50"
                >
                  <X size={18} />
                  <span className="hidden sm:inline">Cancel</span>
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-green-500/20 hover:bg-green-500/30 px-3 sm:px-4 py-2 rounded-lg transition backdrop-blur-sm disabled:opacity-50"
                >
                  <Save size={18} />
                  <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4 sm:space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">First Name *</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Last Name *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Company</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Job Title</label>
              <input
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              />
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Phone *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Website</label>
              <input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              />
            </div>
          </div>
        </div>

        {/* Lead Details */}
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Lead Details</h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified">Qualified</option>
                <option value="Proposal Sent">Proposal Sent</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Converted">Converted</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Source</label>
              <select
                name="leadSource"
                value={formData.leadSource}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              >
                <option value="">Select source</option>
                <option value="Website">Website</option>
                <option value="Referral">Referral</option>
                <option value="Social Media">Social Media</option>
                <option value="Email">Email</option>
                <option value="Phone">Phone</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-2 block">Age</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                disabled={!isEditing}
                min="0"
                max="150"
                className={`w-full p-3 text-gray-900 border rounded-lg outline-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
                  }`}
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Notes & Description</h2>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            disabled={!isEditing}
            rows={8}
            placeholder="Add notes about this lead..."
            className={`w-full p-3 text-gray-900 border rounded-lg outline-none resize-none ${isEditing ? 'border-purple-500 bg-white' : 'border-gray-200 bg-gray-50'
              }`}
          />
        </div>
      </div>

      <style jsx global>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}