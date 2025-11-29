"use client";
import React, { useState, useEffect } from 'react';
import { Menu, MessageCircle, Phone, Mail, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import Sidebar from '@/components/ui/sidebar';
import { leadsAPI, whatsappAPI, getErrorMessage } from '@/lib/apiClient';
import WhatsAppModal from '@/components/ui/WhatsAppModal';

export default function LeadsAndPipelines() {
  const [activeTab, setActiveTab] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();

  // State for API data
  const [loading, setLoading] = useState(true);
  const [pipelineData, setPipelineData] = useState(null);
  const [lifetimeData, setLifetimeData] = useState(null);
  const [leads, setLeads] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [whatsappStats, setWhatsappStats] = useState(null);

  // WhatsApp modal state
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  // Fetch all data
  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch pipeline analytics, lifetime value trends, recent leads, and WhatsApp stats
      const [pipelineRes, lifetimeRes, leadsRes, whatsappRes] = await Promise.all([
        leadsAPI.getPipelineAnalytics(),
        leadsAPI.getLifetimeValueTrends({ months: 12 }),
        leadsAPI.getLeads({ limit: 10, sortBy: 'created_at', sortOrder: 'DESC' }),
        whatsappAPI.getWhatsappStats()
      ]);

      setPipelineData(pipelineRes.data);
      setLifetimeData(lifetimeRes.data);
      setLeads(leadsRes.data || []);
      setWhatsappStats(whatsappRes.data);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on mount
  useEffect(() => {
    fetchData();
  }, []);

  // Refresh data
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
    toast.success('Data refreshed successfully!');
  };

  // Filter leads by temperature/status
  const filteredLeads = activeTab === 'all'
    ? leads
    : leads.filter(lead => {
      // Map status to temperature
      if (activeTab === 'hot') return ['Qualified', 'Proposal Sent', 'Negotiation'].includes(lead.status);
      if (activeTab === 'warm') return ['Contacted'].includes(lead.status);
      if (activeTab === 'cold') return ['New'].includes(lead.status);
      return true;
    });

  // Get initials from first and last name
  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeMenuItem="Leads & Pipelines" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading pipeline data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar Component */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeMenuItem="Leads & Pipelines"
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 shrink-0 z-30">
          <div className="flex items-center justify-between px-3 sm:px-4 md:px-6 py-3 sm:py-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="hover:bg-gray-100 p-2 rounded-lg transition lg:hidden"
              >
                <Menu size={24} className="text-gray-700" />
              </button>
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Leads and Pipelines</h1>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        {/* Page Content - Scrollable */}
        <main className="flex-1 overflow-y-auto scrollbar-hide p-3 sm:p-4 md:p-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
            {/* Left Column - 2/3 width on xl screens */}
            <div className="xl:col-span-2 space-y-4 sm:space-y-6">
              {/* Conversion Funnel */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 border border-gray-100">
                <h3 className="font-bold text-gray-900 text-base sm:text-lg mb-4 sm:mb-6">Conversion Funnel</h3>

                {pipelineData?.conversionFunnel && pipelineData.conversionFunnel.length > 0 ? (
                  <>
                    {/* Mobile View - Stacked */}
                    <div className="block lg:hidden">
                      <div className="flex justify-center items-center mb-4">
                        <div className="relative w-full max-w-xs">
                          {/* Pyramid stages */}
                          {pipelineData.conversionFunnel.map((stage, index) => {
                            const colors = ['bg-purple-900', 'bg-purple-700', 'bg-purple-600', 'bg-purple-500', 'bg-purple-400', 'bg-purple-300'];
                            const widths = ['5% 0%, 95% 0%, 87% 100%, 13% 100%', '13% 0%, 87% 0%, 78% 100%, 22% 100%', '22% 0%, 78% 0%, 70% 100%, 30% 100%', '30% 0%, 70% 0%, 61% 100%, 39% 100%', '39% 0%, 61% 0%, 53% 100%, 47% 100%', '47% 0%, 53% 0%, 50% 100%, 50% 100%'];

                            return (
                              <div key={index} className={`relative ${index > 0 ? '-mt-px' : ''}`}>
                                <div
                                  className={`${colors[index % colors.length]} text-white text-center py-4 px-4 ${index === pipelineData.conversionFunnel.length - 1 ? 'rounded-b-lg' : ''}`}
                                  style={{ clipPath: `polygon(${widths[index % widths.length]})` }}
                                >
                                  <div className="text-xs sm:text-sm font-semibold">
                                    {stage.stage} ({stage.count})
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          <div className="text-center mt-3 text-gray-500 text-xs sm:text-sm font-medium">
                            Avg. Time
                            <div className="text-xs text-gray-400 mt-1">2-7 days per stage</div>
                          </div>
                        </div>
                      </div>

                      {/* Labels below for mobile */}
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="space-y-2">
                          {pipelineData.conversionFunnel.slice(1, Math.ceil(pipelineData.conversionFunnel.length / 2) + 1).map((stage, idx) => (
                            <div key={idx} className="text-gray-700 font-medium">• {stage.stage}</div>
                          ))}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-1">
                            <svg className="w-3 h-3 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                            <span className="text-gray-600">Drop-off Rate</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Desktop View - Side by side */}
                    <div className="hidden lg:flex items-center justify-center gap-6 xl:gap-8">
                      {/* Left Side Labels */}
                      <div className="flex flex-col justify-around h-[360px] xl:h-[380px] text-sm text-right">
                        {pipelineData.conversionFunnel.slice(1).map((stage, idx) => (
                          <div key={idx} className="text-gray-700 font-medium">{stage.stage}</div>
                        ))}
                      </div>

                      {/* Pyramid/Funnel */}
                      <div className="flex justify-center items-center">
                        <div className="relative w-64 xl:w-72">
                          {pipelineData.conversionFunnel.map((stage, index) => {
                            const colors = ['bg-purple-900', 'bg-purple-700', 'bg-purple-600', 'bg-purple-500', 'bg-purple-400', 'bg-purple-300'];
                            const widths = ['5% 0%, 95% 0%, 87% 100%, 13% 100%', '13% 0%, 87% 0%, 78% 100%, 22% 100%', '22% 0%, 78% 0%, 70% 100%, 30% 100%', '30% 0%, 70% 0%, 61% 100%, 39% 100%', '39% 0%, 61% 0%, 53% 100%, 47% 100%', '47% 0%, 53% 0%, 50% 100%, 50% 100%'];

                            return (
                              <div key={index} className={`relative ${index > 0 ? '-mt-px' : ''}`}>
                                <div
                                  className={`${colors[index % colors.length]} text-white text-center py-5 px-4 ${index === pipelineData.conversionFunnel.length - 1 ? 'rounded-b-lg' : ''}`}
                                  style={{ clipPath: `polygon(${widths[index % widths.length]})` }}
                                >
                                  <div className="text-sm font-semibold">
                                    {stage.stage} ({stage.count})
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          <div className="text-center mt-4 text-gray-500 text-sm font-medium">
                            Avg. Time
                            <div className="text-xs text-gray-400 mt-1">2-7 days per stage</div>
                          </div>
                        </div>
                      </div>

                      {/* Right Side Metrics */}
                      <div className="flex flex-col justify-around h-[360px] xl:h-[380px] text-sm">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                          <span className="text-gray-600 text-xs">Drop-off Rate</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" strokeWidth="2" />
                            <path strokeLinecap="round" strokeWidth="2" d="M12 6v6l4 2" />
                          </svg>
                          <span className="text-gray-600 text-xs">Avg. Time in Stage</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No funnel data available
                  </div>
                )}
              </div>

              {/* Lead Lifetime Value Analysis */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 border border-gray-100">
                <h3 className="font-bold text-gray-900 text-base sm:text-lg mb-4 sm:mb-6">Lead Lifetime Value Analysis</h3>

                {lifetimeData?.trends && lifetimeData.trends.length > 0 ? (
                  <div className="relative h-64 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={lifetimeData.trends}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                        <XAxis
                          dataKey="date"
                          stroke="#9ca3af"
                          style={{ fontSize: '12px' }}
                        />
                        <YAxis
                          stroke="#9ca3af"
                          style={{ fontSize: '12px' }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#8b5cf6"
                          fillOpacity={1}
                          fill="url(#colorValue)"
                          name="Lifetime Value"
                        />
                        <Area
                          type="monotone"
                          dataKey="leadCount"
                          stroke="#60a5fa"
                          fillOpacity={1}
                          fill="url(#colorLeads)"
                          name="Lead Count"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    No lifetime value data available
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - 1/3 width on xl screens */}
            <div className="space-y-4 sm:space-y-6">
              {/* Conversion by Source */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                  <h3 className="font-bold text-gray-900 text-base sm:text-lg">Conversion by Source</h3>
                  <div className="text-xs text-gray-400">0% - 100%</div>
                </div>

                {pipelineData?.sourceConversion && pipelineData.sourceConversion.length > 0 ? (
                  <div className="space-y-3 sm:space-y-4">
                    {pipelineData.sourceConversion.map((source, index) => {
                      const colors = ['bg-green-500', 'bg-purple-600', 'bg-blue-400', 'bg-orange-500', 'bg-gray-300'];
                      return (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs sm:text-sm text-gray-600">{source.source}</span>
                            <span className="text-xs text-gray-500">{source.rate}%</span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${colors[index % colors.length]} rounded-full`}
                              style={{ width: `${source.rate}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No source data available
                  </div>
                )}
              </div>

              {/* Recent Leads */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 border border-gray-100">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-5 gap-3">
                  <h3 className="font-bold text-gray-900 text-base sm:text-lg">Recent Leads</h3>
                  <div className="flex gap-1 sm:gap-2 bg-gray-100 rounded-lg p-1 w-full sm:w-auto">
                    <button
                      onClick={() => setActiveTab('all')}
                      className={`flex-1 sm:flex-none px-2 sm:px-3 py-1 text-xs rounded-md transition ${activeTab === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setActiveTab('hot')}
                      className={`flex-1 sm:flex-none px-2 sm:px-3 py-1 text-xs rounded-md transition ${activeTab === 'hot' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}
                    >
                      Hot
                    </button>
                    <button
                      onClick={() => setActiveTab('warm')}
                      className={`flex-1 sm:flex-none px-2 sm:px-3 py-1 text-xs rounded-md transition ${activeTab === 'warm' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}
                    >
                      Warm
                    </button>
                    <button
                      onClick={() => setActiveTab('cold')}
                      className={`flex-1 sm:flex-none px-2 sm:px-3 py-1 text-xs rounded-md transition ${activeTab === 'cold' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}
                    >
                      Cold
                    </button>
                  </div>
                </div>

                {filteredLeads.length > 0 ? (
                  <div className="space-y-2 sm:space-y-3">
                    {filteredLeads.slice(0, 4).map((lead, index) => (
                      <div key={lead.id || index} className="flex items-center justify-between py-2 sm:py-3 border-b border-gray-100 last:border-0">
                        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-600 rounded-full flex items-center justify-center shrink-0">
                            <span className="text-white font-semibold text-xs sm:text-sm">
                              {getInitials(lead.first_name, lead.last_name)}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 text-xs sm:text-sm truncate">
                              {lead.first_name} {lead.last_name}
                            </p>
                            <p className="text-[10px] sm:text-xs text-gray-500 truncate">
                              {lead.company} • {lead.status}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (lead.phone) window.location.href = `tel:${lead.phone}`;
                            }}
                            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition"
                          >
                            <Phone className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLead(lead);
                              setWhatsappModalOpen(true);
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                          >
                            <MessageCircle className="w-4 h-4 text-gray-400" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (lead.email) window.location.href = `mailto:${lead.email}`;
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                          >
                            <Mail className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No leads found for this filter
                  </div>
                )}

                <button
                  onClick={() => router.push('/dashboard/all-leads')}
                  className="w-full mt-4 text-center text-sm text-purple-600 font-semibold hover:text-purple-700 transition py-2"
                >
                  VIEW ALL
                </button>
              </div>

              {/* WhatsApp Integration */}
              <div className="bg-linear-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
                <div className="flex items-start justify-between mb-5">
                  <h3 className="font-bold text-lg">WhatsApp Integration</h3>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-2.5">
                    <MessageCircle size={20} strokeWidth={2.5} />
                  </div>
                </div>

                <div className="space-y-3 mb-5">
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                    <p className="text-sm font-semibold mb-1">Customer Responses</p>
                    <p className="text-xs opacity-90">
                      {whatsappStats?.stats?.unread_messages || 0} unread messages
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                    <p className="text-sm font-semibold mb-1">Messages Sent Today</p>
                    <p className="text-xs opacity-90">
                      {whatsappStats?.stats?.automated_messages_today || 0} messages sent
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    // Open WhatsApp modal with most recent lead that has messages
                    if (whatsappStats?.recentActivity && whatsappStats.recentActivity.length > 0) {
                      const recentLead = whatsappStats.recentActivity[0];
                      setSelectedLead({
                        id: recentLead.lead_id,
                        first_name: recentLead.first_name,
                        last_name: recentLead.last_name,
                        phone: recentLead.phone_number,
                        company: recentLead.company
                      });
                      setWhatsappModalOpen(true);
                    } else {
                      toast.error('No recent WhatsApp activity');
                    }
                  }}
                  className="w-full bg-white text-green-600 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-all shadow-md"
                >
                  Open WhatsApp
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* WhatsApp Modal */}
      <WhatsAppModal
        isOpen={whatsappModalOpen}
        onClose={() => {
          setWhatsappModalOpen(false);
          setSelectedLead(null);
        }}
        lead={selectedLead}
      />

      {/* Global CSS for hiding scrollbar */}
      <style jsx global>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}