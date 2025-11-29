'use client';
import { useState, useEffect } from 'react';
import { Menu, Lightbulb, TrendingUp, Users, MessageSquare, Clock } from 'lucide-react';
import Sidebar from '@/components/ui/sidebar';
import { leadsAPI, getErrorMessage } from '@/lib/apiClient';
import toast from 'react-hot-toast';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function ClientInsightsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [insightsData, setInsightsData] = useState(null);

  useEffect(() => {
    fetchClientInsights();
  }, []);

  const fetchClientInsights = async () => {
    try {
      setLoading(true);
      const response = await leadsAPI.getClientInsights();
      if (response.success) {
        setInsightsData(response.data);
      } else {
        toast.error('Failed to fetch client insights');
      }
    } catch (error) {
      console.error('Error fetching client insights:', error);
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white">
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeMenuItem="Clients"
        />
        <div className="flex-1 w-full flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-lg">Loading client insights...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (!insightsData) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white">
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeMenuItem="Clients"
        />
        <div className="flex-1 w-full flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg mb-4">Failed to load client insights</p>
            <button
              onClick={fetchClientInsights}
              className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-lg transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { loanTypeDistribution, appCommunication, feedback, aiInsights } = insightsData;

  // Prepare data for bar chart (Loan Type)
  const barChartData = loanTypeDistribution.map(item => ({
    name: item.label,
    'CIBIL 2024': item.cibil2024,
    'CIBIL 2025': item.cibil2025,
    'Turnover': item.turnover
  }));

  // Prepare data for app usage line chart
  const appUsageData = appCommunication.appUsage.data.map((value, index) => ({
    name: `Week ${index + 1}`,
    usage: value
  }));

  // Prepare data for communications line chart
  const communicationsData = appCommunication.communications.data.map((value, index) => ({
    name: `Period ${index + 1}`,
    messages: Math.round(value)
  }));

  // Prepare data for feedback pie chart
  const pieChartData = [
    { name: 'Positive', value: feedback.positive, color: '#8B5CF6' },
    { name: 'Neutral', value: feedback.neutral, color: '#3B82F6' },
    { name: 'Negative', value: feedback.negative, color: '#EF4444' }
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white">
      {/* Reusable Sidebar Component */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeMenuItem="Clients"
      />

      {/* Main Content */}
      <div className="flex-1 w-full">
        {/* Header */}
        <div className="flex justify-between items-center p-4 lg:p-6 mb-2">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-white bg-purple-800 p-2 rounded-lg shadow-lg hover:bg-purple-700 transition lg:hidden"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-2xl lg:text-3xl font-bold">Client Insights</h1>
          </div>
        </div>

        <div className="px-4 lg:px-6 pb-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
            {/* Loan Type vs CIBIL & Turnover - Recharts Bar Chart */}
            <div className="bg-white rounded-2xl lg:rounded-3xl shadow-xl p-4 lg:p-6 text-gray-900">
              <h3 className="text-base lg:text-lg font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="text-purple-600" size={20} />
                Loan Type vs CIBIL & Turnover
              </h3>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl lg:rounded-2xl p-4 shadow-inner">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={barChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
                    <YAxis stroke="#6B7280" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="CIBIL 2024" fill="#F97316" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="CIBIL 2025" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Turnover" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Application and Communication Insight - Recharts Line Charts */}
            <div className="bg-white rounded-2xl lg:rounded-3xl shadow-xl p-4 lg:p-6 text-gray-900">
              <h3 className="text-base lg:text-lg font-bold mb-4 flex items-center gap-2">
                <MessageSquare className="text-purple-600" size={20} />
                Application and Communication Insight
              </h3>
              <div className="grid grid-cols-2 gap-3 lg:gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl lg:rounded-2xl p-3 lg:p-4 shadow-sm border border-blue-100">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-semibold text-gray-700">App Usage</p>
                    <p className="text-xs font-bold text-indigo-600">{appCommunication.appUsage.trend}</p>
                  </div>
                  <ResponsiveContainer width="100%" height={80}>
                    <AreaChart data={appUsageData}>
                      <defs>
                        <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="usage" stroke="#6366F1" strokeWidth={2} fill="url(#colorUsage)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl lg:rounded-2xl p-3 lg:p-4 shadow-sm border border-green-100">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-semibold text-gray-700">Communications</p>
                    <p className="text-xs font-bold text-green-600">{appCommunication.communications.trend}</p>
                  </div>
                  <ResponsiveContainer width="100%" height={80}>
                    <AreaChart data={communicationsData}>
                      <defs>
                        <linearGradient id="colorComm" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="messages" stroke="#22C55E" strokeWidth={2} fill="url(#colorComm)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-4 lg:mt-6 grid grid-cols-2 gap-3 lg:gap-4">
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-3 lg:p-4 border border-purple-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="text-purple-600" size={16} />
                    <p className="text-xs text-gray-600 font-medium">Response Time</p>
                  </div>
                  <p className="font-bold text-xl lg:text-2xl text-purple-700">{appCommunication.responseTime}</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-3 lg:p-4 border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="text-blue-600" size={16} />
                    <p className="text-xs text-gray-600 font-medium">Customer Response</p>
                  </div>
                  <p className="font-bold text-xl lg:text-2xl text-blue-700">{appCommunication.customerResponseTime}</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-3 lg:p-4 border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="text-green-600" size={16} />
                    <p className="text-xs text-gray-600 font-medium">Avg Logins</p>
                  </div>
                  <p className="font-bold text-xl lg:text-2xl text-green-700">{appCommunication.avgLogins}</p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-3 lg:p-4 border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="text-orange-600" size={16} />
                    <p className="text-xs text-gray-600 font-medium">Week</p>
                  </div>
                  <p className="font-bold text-xl lg:text-2xl text-orange-700">{appCommunication.weekCount}</p>
                </div>
              </div>
            </div>

            {/* Feedback and Customer Analysis - Recharts Pie Chart */}
            <div className="bg-white rounded-2xl lg:rounded-3xl shadow-xl p-4 lg:p-6 text-gray-900 xl:col-span-2">
              <h3 className="text-base lg:text-lg font-bold mb-4 lg:mb-6">Feedback and Customer Analysis</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                <div className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2 text-sm w-full">
                    <div className="flex items-center justify-between gap-3 bg-purple-50 px-4 py-2 rounded-lg border border-purple-200">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-purple-600 rounded-full"></div>
                        <span className="font-medium text-gray-700">Positive</span>
                      </div>
                      <span className="font-bold text-purple-700">{feedback.positive}%</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                        <span className="font-medium text-gray-700">Neutral</span>
                      </div>
                      <span className="font-bold text-blue-700">{feedback.neutral}%</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 bg-red-50 px-4 py-2 rounded-lg border border-red-200">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-red-600 rounded-full"></div>
                        <span className="font-medium text-gray-700">Negative</span>
                      </div>
                      <span className="font-bold text-red-700">{feedback.negative}%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 rounded-xl lg:rounded-2xl p-4 lg:p-6 text-white shadow-lg">
                  <div className="flex items-center gap-3 mb-4 lg:mb-6">
                    <div className="bg-yellow-400 p-2 rounded-lg">
                      <Lightbulb className="text-purple-900" size={24} />
                    </div>
                    <h4 className="text-lg lg:text-xl font-bold">AI Insights</h4>
                  </div>
                  <ul className="space-y-2 lg:space-y-3 text-xs lg:text-sm">
                    {aiInsights.map((insight, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-yellow-400 mt-1">●</span>
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}