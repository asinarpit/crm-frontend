'use client';

import Link from "next/link";
import { useRouter } from 'next/navigation';
import { ArrowLeft, Phone, Mail, Search, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { leadsAPI, getErrorMessage } from '@/lib/apiClient';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import WhatsAppModal from '@/components/ui/WhatsAppModal';

export default function AllLeadsPage() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 20
  });

  // WhatsApp modal state
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  // Fetch leads from API
  const fetchLeads = async (page = 1, search = '', filter = 'all') => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 20,
        sortBy: 'created_at',
        sortOrder: 'DESC'
      };

      // Add search if provided
      if (search) {
        params.search = search;
      }

      // Add status filter based on temperature
      if (filter !== 'all') {
        // Map temperature to status
        if (filter === 'hot') {
          params.status = 'Qualified,Proposal Sent,Negotiation';
        } else if (filter === 'warm') {
          params.status = 'Contacted';
        } else if (filter === 'cold') {
          params.status = 'New';
        }
      }

      const response = await leadsAPI.getLeads(params);

      setLeads(response.data || []);
      setPagination(response.pagination || {
        total: 0,
        currentPage: 1,
        totalPages: 1,
        limit: 20
      });

    } catch (error) {
      console.error('Error fetching leads:', error);
      toast.error(getErrorMessage(error));
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and when filters change
  useEffect(() => {
    fetchLeads(1, searchTerm, activeFilter);
  }, [activeFilter]);

  // Handle search with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== undefined) {
        fetchLeads(1, searchTerm, activeFilter);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchLeads(pagination.currentPage, searchTerm, activeFilter);
    setRefreshing(false);
    toast.success('Leads refreshed!');
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    fetchLeads(newPage, searchTerm, activeFilter);
  };

  // Get initials from name
  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  // Get background color based on status/priority
  const getBackgroundColor = (status, priority) => {
    if (status === 'Converted' || status === 'Closed') return 'bg-green-100';
    if (priority === 'High' || priority === 'Critical') return 'bg-red-100';
    if (status === 'Qualified' || status === 'Proposal Sent') return 'bg-blue-100';
    if (status === 'Contacted') return 'bg-purple-100';
    return 'bg-gray-100';
  };

  // Get avatar color
  const getAvatarColor = (index) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-orange-500'];
    return colors[index % colors.length];
  };

  // Calculate score (simplified - you can make this more sophisticated)
  const calculateScore = (lead) => {
    let score = 50; // Base score

    if (lead.status === 'Qualified') score += 20;
    if (lead.status === 'Proposal Sent') score += 25;
    if (lead.status === 'Negotiation') score += 30;
    if (lead.status === 'Converted') score += 40;

    if (lead.priority === 'High') score += 10;
    if (lead.priority === 'Critical') score += 15;

    return Math.min(score, 100);
  };

  // Get relative time
  const getRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hrs ago`;
    return `${days} days ago`;
  };

  const handleLeadClick = (lead) => {
    router.push(`/dashboard/edit-leads/${lead.id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="hover:bg-gray-100 p-2 rounded-lg transition"
              >
                <ArrowLeft size={20} className="text-gray-700" />
              </button>
              <div>
                <h1 className="text-base sm:text-lg font-semibold text-gray-900">
                  All Leads
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">
                  {pagination.total} total leads
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-2 hover:bg-gray-100 rounded-lg transition disabled:opacity-50"
                title="Refresh"
              >
                <RefreshCw className={`w-5 h-5 text-gray-600 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              <Link href="/dashboard/all-leads/newlead">
                <button className="bg-purple-900 hover:bg-purple-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                  Add new lead
                </button>
              </Link>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by name, email, phone, or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2">
            {['all', 'hot', 'warm', 'cold'].map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition capitalize ${activeFilter === filter
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading leads...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Leads List */}
          <div className="max-w-7xl mx-auto p-4 sm:p-6">
            {leads.length > 0 ? (
              <div className="space-y-3">
                {leads.map((lead, index) => {
                  const score = calculateScore(lead);
                  const initials = getInitials(lead.first_name, lead.last_name);
                  const bgColor = getBackgroundColor(lead.status, lead.priority);
                  const avatarColor = getAvatarColor(index);
                  const relativeTime = getRelativeTime(lead.created_at);

                  return (
                    <div
                      key={lead.id}
                      onClick={() => handleLeadClick(lead)}
                      className={`${bgColor} rounded-xl p-4 sm:p-5 transition hover:shadow-md cursor-pointer`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        {/* Left: Avatar + Info */}
                        <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                          <div className={`${avatarColor} w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shrink-0`}>
                            <span className="text-white font-bold text-sm sm:text-base">
                              {initials}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h3 className="font-bold text-gray-900 text-sm sm:text-base truncate">
                                {lead.first_name} {lead.last_name}
                              </h3>
                              <span className="text-xs font-semibold text-blue-600 shrink-0">
                                Score: {score}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                              <span className="font-medium">
                                {lead.company || 'No company'}
                              </span>
                              <span className="hidden sm:inline">|</span>
                              <span className="font-medium">
                                Source: {lead.lead_source || 'Unknown'}
                              </span>
                              <span className="hidden sm:inline">|</span>
                              <span className={`font-medium ${lead.status === 'Converted' || lead.status === 'Closed'
                                ? 'text-green-700'
                                : lead.status === 'New'
                                  ? 'text-gray-700'
                                  : 'text-blue-700'
                                }`}>
                                {lead.status}
                              </span>
                              {lead.priority && (
                                <>
                                  <span className="hidden sm:inline">|</span>
                                  <span className={`font-medium ${lead.priority === 'Critical' ? 'text-red-600' :
                                    lead.priority === 'High' ? 'text-orange-600' :
                                      'text-gray-600'
                                    }`}>
                                    {lead.priority} Priority
                                  </span>
                                </>
                              )}
                              <span className="hidden sm:inline">|</span>
                              <span className="text-gray-500">{relativeTime}</span>
                            </div>
                            {lead.email && (
                              <p className="text-xs text-gray-500 mt-1 truncate">
                                {lead.email}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Right: Action Icons */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (lead.phone) window.location.href = `tel:${lead.phone}`;
                            }}
                            className="p-2 hover:bg-white/60 rounded-lg transition group"
                            title={lead.phone || 'No phone'}
                          >
                            <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 group-hover:text-blue-600" />
                          </button>
                          <WhatsAppButton
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLead(lead);
                              setWhatsappModalOpen(true);
                            }}
                            size="small"
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (lead.email) window.location.href = `mailto:${lead.email}`;
                            }}
                            className="p-2 hover:bg-white/60 rounded-lg transition group"
                            title={lead.email || 'No email'}
                          >
                            <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 group-hover:text-purple-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No leads found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm ? 'Try adjusting your search' : 'Get started by adding your first lead'}
                </p>
                {!searchTerm && (
                  <Link href="/dashboard/all-leads/newlead">
                    <button className="bg-purple-900 hover:bg-purple-800 text-white px-6 py-2 rounded-lg font-medium transition">
                      Add New Lead
                    </button>
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* WhatsApp Modal */}
      <WhatsAppModal
        isOpen={whatsappModalOpen}
        onClose={() => {
          setWhatsappModalOpen(false);
          setSelectedLead(null);
        }}
        lead={selectedLead}
      />
    </div>
  );
}