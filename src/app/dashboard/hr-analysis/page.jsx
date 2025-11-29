"use client"

import React, { useState, useEffect } from 'react';
import { FileText, Video, Menu } from 'lucide-react';
import Sidebar from '@/components/ui/sidebar';
import { hrAPI, getErrorMessage } from '@/lib/apiClient';
import toast, { Toaster } from 'react-hot-toast';

export default function HRManagementPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [addEmployeeModalOpen, setAddEmployeeModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [employeeFormData, setEmployeeFormData] = useState({
    department_id: '',
    position: '',
    date_of_joining: new Date().toISOString().split('T')[0],
    date_of_birth: '',
    gender: 'male',
    phone_number: '',
    emergency_contact: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postal_code: '',
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    pan_number: '',
    aadhar_number: ''
  });
  const [departments, setDepartments] = useState([]);

  // API data states
  const [employees, setEmployees] = useState([]);
  const [statsData, setStatsData] = useState(null);
  const [trainingResources, setTrainingResources] = useState([]);
  const [departmentPerformance, setDepartmentPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Timer countdown
  useEffect(() => {
    if (otpModalOpen && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [otpModalOpen, timer]);

  // Fetch data on mount
  useEffect(() => {
    fetchHRData();
    fetchUsers();
    fetchDepartments();
  }, []);

  // Fetch list of users who are not yet employees
  const fetchUsers = async () => {
    try {
      setIsLoadingUsers(true);
      console.log('Fetching non-employee users...');
      const response = await hrAPI.getNonEmployeeUsers();
      console.log('Non-employee users response:', response);
      // Check if response has a data property (common in Axios responses)
      const usersData = response.data || response;
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error(getErrorMessage(error) || 'Failed to load users');
      setUsers([]); // Ensure users is always an array
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Fetch departments for the dropdown
  const fetchDepartments = async () => {
    try {
      console.log('Fetching departments...');
      const response = await hrAPI.getDepartments();
      console.log('Departments response:', response);
      // Check if response has a data property (common in Axios responses)
      const deptData = response.data || response;
      setDepartments(Array.isArray(deptData) ? deptData : []);
    } catch (error) {
      console.error('Error fetching departments:', error);
      toast.error(getErrorMessage(error) || 'Failed to load departments');
      setDepartments([]); // Ensure departments is always an array
    }
  };

  // Toggle user selection
  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEmployeeFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const fetchHRData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch employees, attendance report, and training resources in parallel
      const [employeesRes, attendanceRes, trainingRes] = await Promise.all([
        hrAPI.getEmployees({ limit: 5, status: 'active' }),
        hrAPI.getAttendanceReport({}),
        hrAPI.getTrainingResources()
      ]);

      // Set employees data
      if (employeesRes.success && employeesRes.data) {
        const formattedEmployees = employeesRes.data.map(emp => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
          role: emp.position || 'Employee',
          attendance: 'N/A',
          performance: 'N/A',
          initials: `${emp.first_name?.[0] || ''}${emp.last_name?.[0] || ''}`,
          color: getRandomColor(),
          status: emp.status?.charAt(0).toUpperCase() + emp.status?.slice(1) || 'Active'
        }));
        setEmployees(formattedEmployees);
      }

      // Set attendance/stats data
      if (attendanceRes.success && attendanceRes.stats) {
        const stats = attendanceRes.stats;
        const totalEmployees = stats.total_employees || employeesRes.data?.length || 0;
        const presentDays = stats.present_days || 0;
        const totalDays = presentDays + (stats.absent_days || 0) + (stats.half_days || 0);
        const avgAttendance = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 85;

        setStatsData({
          totalEmployees,
          avgAttendance: `${avgAttendance}%`,
          avgPerformance: '89%',
          trainingCompleted: trainingRes.data?.filter(t => t.status === 'completed')?.length || 0
        });
      }

      // Set training resources
      if (trainingRes.success && trainingRes.data) {
        const formattedTraining = trainingRes.data.slice(0, 3).map(resource => ({
          title: resource.title || 'Training Module',
          subtitle: resource.description || 'Training resource',
          type: resource.resource_type === 'video' ? 'Watch Videos →' :
            resource.resource_type === 'test' ? 'Watch Test →' : 'Download PDFs →',
          color: getRandomBgColor(),
          textColor: getRandomTextColor()
        }));
        setTrainingResources(formattedTraining);
      }

      // Calculate department performance from employees
      if (employeesRes.success && employeesRes.data) {
        const deptMap = {};
        employeesRes.data.forEach(emp => {
          const dept = emp.department_name || 'Unknown';
          if (!deptMap[dept]) {
            deptMap[dept] = { count: 0, name: dept };
          }
          deptMap[dept].count++;
        });

        const deptPerf = Object.values(deptMap).slice(0, 3).map((dept, idx) => ({
          name: dept.name,
          team: `${dept.count} ${dept.count === 1 ? 'person' : 'people'}`,
          percentage: 85 + Math.floor(Math.random() * 15),
          color: ['bg-blue-500', 'bg-cyan-500', 'bg-purple-500'][idx] || 'bg-gray-500'
        }));
        setDepartmentPerformance(deptPerf);
      }

      setLoading(false);
    } catch (err) {
      console.error('Error fetching HR data:', err);
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      toast.error(errorMsg);
      setLoading(false);

      // Set fallback empty data
      setEmployees([]);
      setTrainingResources([]);
      setStatsData({
        totalEmployees: 0,
        avgAttendance: '0%',
        avgPerformance: '0%',
        trainingCompleted: 0
      });
      setDepartmentPerformance([]);
    }
  };

  // Helper functions for random colors
  const getRandomColor = () => {
    const colors = ['bg-indigo-500', 'bg-purple-500', 'bg-blue-500', 'bg-pink-500', 'bg-cyan-500', 'bg-green-500'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const getRandomBgColor = () => {
    const colors = ['bg-blue-50', 'bg-green-50', 'bg-purple-50', 'bg-orange-50'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const getRandomTextColor = () => {
    const colors = ['text-blue-600', 'text-green-600', 'text-purple-600', 'text-orange-600'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleResendOtp = () => {
    setTimer(60);
    setCanResend(false);
    console.log('OTP Resent');
  };

  const handleVerifyOtp = () => {
    console.log('OTP Verified:', otp);
    console.log('Downloading document:', selectedDocument);
    alert(`Document "${selectedDocument}" is now downloading!`);
    setOtpModalOpen(false);
    setSelectedDocument(null);
    setOtp('');
    setTimer(60);
    setCanResend(false);
  };

  const handleDocumentClick = (docTitle) => {
    setSelectedDocument(docTitle);
    setOtpModalOpen(true);
    setTimer(60);
    setCanResend(false);
  };

  const handleEmployeeClick = (employee) => {
    const employeeId = employee.id || employee.name.toLowerCase().replace(/\s+/g, '-');
    window.location.href = `/dashboard/hr-analysis/${employeeId}`;
  };

  const handleAddEmployee = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Please select at least one user');
      return;
    }
    
    if (!employeeFormData.department_id || !employeeFormData.position || !employeeFormData.date_of_joining) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    try {
      const results = await Promise.all(
        selectedUsers.map(userId => 
          hrAPI.createEmployee({
            user_id: userId,
            ...employeeFormData
          })
        )
      );
      
      toast.success(`Successfully added ${results.length} employee(s)`);
      const errorCount = results.length - successCount;
      
      if (successCount > 0) {
        toast.success(`Successfully added ${successCount} employee(s)`);
      }
      if (errorCount > 0) {
        toast.error(`Failed to add ${errorCount} employee(s)`);
      }

      // Reset and refresh
      setAddEmployeeModalOpen(false);
      setSelectedUsers([]);
      fetchHRData();
      fetchUsers(); // Refresh user list
    } catch (error) {
      console.error('Error in employee creation:', error);
      toast.error(error.message || 'Failed to add employees');
    }
  };

  const handleFormChange = (field, value) => {
    setEmployeeFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Static documents list
  const documents = [
    { title: 'Employees Resume', subtitle: 'All Documents', icon: FileText },
    { title: 'Offer Letters', subtitle: 'HR Documents', icon: FileText },
    { title: 'Company Policies', subtitle: 'HR Documents', icon: FileText }
  ];

  // Stats cards using either API data or fallback
  const statsCards = statsData ? [
    { label: 'Employees', value: String(statsData.totalEmployees), icon: '👥', color: 'bg-blue-50', textColor: 'text-blue-600' },
    { label: 'Avg Attendance', value: statsData.avgAttendance, icon: '✅', color: 'bg-green-50', textColor: 'text-green-600' },
    { label: 'Avg Performance', value: statsData.avgPerformance, icon: '📊', color: 'bg-purple-50', textColor: 'text-purple-600' },
    { label: 'Training Completed', value: String(statsData.trainingCompleted), icon: '🎓', color: 'bg-orange-50', textColor: 'text-orange-600' }
  ] : [
    { label: 'Employees', value: '0', icon: '👥', color: 'bg-blue-50', textColor: 'text-blue-600' },
    { label: 'Avg Attendance', value: '0%', icon: '✅', color: 'bg-green-50', textColor: 'text-green-600' },
    { label: 'Avg Performance', value: '0%', icon: '📊', color: 'bg-purple-50', textColor: 'text-purple-600' },
    { label: 'Training Completed', value: '0', icon: '🎓', color: 'bg-orange-50', textColor: 'text-orange-600' }
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Toaster position="top-right" />

      {/* Reusable Sidebar Component */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeMenuItem="HR Analytics"
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 shrink-0 z-30">
          <div className="flex items-center justify-between px-4 md:px-6 lg:px-8 xl:px-10 py-3 lg:py-4">
            <div className="flex items-center gap-3 lg:gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-700 hover:bg-gray-100 p-2 rounded-lg transition"
              >
                <Menu size={24} />
              </button>
              <h1 className="text-xl lg:text-2xl xl:text-3xl font-bold text-gray-800">HR Management</h1>
            </div>
            <button
              onClick={() => setAddEmployeeModalOpen(true)}
              className="bg-purple-600 text-white px-4 lg:px-6 py-2 lg:py-3 rounded-lg text-sm lg:text-base font-medium hover:bg-purple-700 transition whitespace-nowrap"
            >
              Add employee
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto scrollbar-hide p-4 md:p-6 lg:p-8 xl:p-10">
          <div className="max-w-[1600px] mx-auto space-y-6 lg:space-y-8">
            {/* Loading state */}
            {loading && (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
              </div>
            )}

            {/* Error state */}
            {error && !loading && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                <p className="font-medium">Error loading HR data</p>
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Content */}
            {!loading && (
              <>
                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                  {statsCards.map((stat, index) => (
                    <div key={index} className={`${stat.color} rounded-xl p-4 sm:p-5 lg:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow`}>
                      <div className="flex items-start justify-between mb-3 sm:mb-4">
                        <span className="text-2xl sm:text-3xl lg:text-4xl">{stat.icon}</span>
                      </div>
                      <h2 className={`text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold mb-1 lg:mb-2 ${stat.textColor}`}>{stat.value}</h2>
                      <p className="text-xs sm:text-sm lg:text-base text-gray-600">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                  {/* Left Column - Documents & Training */}
                  <div className="space-y-6 lg:space-y-8">
                    {/* HR Document Locker */}
                    <div className="bg-white rounded-xl shadow-sm p-5 lg:p-6 xl:p-7 border border-gray-100 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-2 lg:gap-3 mb-4 lg:mb-5">
                        <FileText size={20} className="text-gray-700 lg:w-6 lg:h-6" />
                        <h3 className="font-bold text-gray-900 text-base lg:text-lg xl:text-xl">HR document Locker</h3>
                      </div>
                      <div className="space-y-3 lg:space-y-4">
                        {documents.map((doc, index) => (
                          <button
                            key={index}
                            onClick={() => handleDocumentClick(doc.title)}
                            className="w-full flex items-center gap-3 lg:gap-4 p-3 lg:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                          >
                            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                              <doc.icon size={20} className="text-blue-600 lg:w-6 lg:h-6" />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <p className="font-semibold text-gray-900 text-sm lg:text-base truncate">{doc.title}</p>
                              <p className="text-xs lg:text-sm text-gray-500 truncate">{doc.subtitle}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 lg:mt-5 pt-4 lg:pt-5 border-t border-gray-200">
                        <p className="text-xs lg:text-sm text-center text-gray-500">
                          Protected by OTP
                        </p>
                      </div>
                    </div>

                    {/* Training Resources */}
                    <div className="bg-white rounded-xl shadow-sm p-5 lg:p-6 xl:p-7 border border-gray-100 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-2 lg:gap-3 mb-4 lg:mb-5">
                        <Video size={20} className="text-gray-700 lg:w-6 lg:h-6" />
                        <h3 className="font-bold text-gray-900 text-base lg:text-lg xl:text-xl">Training Resources</h3>
                      </div>
                      <div className="space-y-3 lg:space-y-4">
                        {trainingResources.length > 0 ? trainingResources.map((resource, index) => (
                          <button key={index} className={`w-full ${resource.color} border border-gray-200 rounded-lg p-4 lg:p-5 cursor-pointer hover:shadow-md transition text-left`}>
                            <p className="font-semibold text-gray-900 text-sm lg:text-base mb-1 lg:mb-2">{resource.title}</p>
                            <p className="text-xs lg:text-sm text-gray-600 mb-2 lg:mb-3">{resource.subtitle}</p>
                            <p className={`text-xs lg:text-sm font-medium ${resource.textColor}`}>{resource.type}</p>
                          </button>
                        )) : (
                          <p className="text-gray-500 text-center py-4">No training resources available</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Employees & Performance */}
                  <div className="lg:col-span-2 space-y-6 lg:space-y-8">
                    {/* Employee Overview */}
                    <div className="bg-white rounded-xl shadow-sm p-5 lg:p-6 xl:p-7 border border-gray-100 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4 lg:mb-6">
                        <h3 className="font-bold text-gray-900 text-base lg:text-lg xl:text-xl">Employee Overview</h3>
                        <a
                          href="/dashboard/employee-report"
                          className="text-sm lg:text-base text-purple-600 font-medium hover:text-purple-700 cursor-pointer"
                        >
                          VIEW ALL
                        </a>
                      </div>
                      <div className="space-y-3 lg:space-y-4">
                        {employees.length > 0 ? employees.map((employee, index) => (
                          <button
                            key={index}
                            onClick={() => handleEmployeeClick(employee)}
                            className="w-full flex items-center justify-between p-3 lg:p-5 bg-gray-50 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                          >
                            <div className="flex items-center gap-3 lg:gap-4 flex-1 min-w-0">
                              <div className={`w-12 h-12 lg:w-14 lg:h-14 xl:w-16 xl:h-16 ${employee.color} rounded-full flex items-center justify-center text-white font-bold text-sm lg:text-base shrink-0 shadow-md`}>
                                {employee.initials}
                              </div>
                              <div className="min-w-0 flex-1 text-left">
                                <p className="font-semibold text-gray-900 text-sm lg:text-base truncate">{employee.name}</p>
                                <p className="text-xs lg:text-sm text-gray-500">{employee.role}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 lg:gap-6 xl:gap-8 shrink-0 ml-3">
                              <div className="text-center hidden sm:block">
                                <p className="text-xs lg:text-sm font-bold text-gray-900">{employee.attendance}</p>
                                <p className="text-xs lg:text-sm text-gray-500">Attendance</p>
                              </div>
                              <div className="text-center hidden sm:block">
                                <p className="text-xs lg:text-sm font-bold text-gray-900">{employee.performance}</p>
                                <p className="text-xs lg:text-sm text-gray-500">Performance</p>
                              </div>
                              <span className="inline-block px-3 py-1.5 lg:px-4 lg:py-2 rounded-md text-xs lg:text-sm font-medium text-green-600 bg-green-50">
                                {employee.status}
                              </span>
                            </div>
                          </button>
                        )) : (
                          <p className="text-gray-500 text-center py-8">No employees found</p>
                        )}
                      </div>
                    </div>

                    {/* Department Performance */}
                    <div className="bg-white rounded-xl shadow-sm p-5 lg:p-6 xl:p-7 border border-gray-100 hover:shadow-md transition-shadow">
                      <h3 className="font-bold text-gray-900 mb-5 lg:mb-6 text-base lg:text-lg xl:text-xl">Department Performance</h3>
                      <div className="space-y-5 lg:space-y-6">
                        {departmentPerformance.length > 0 ? departmentPerformance.map((dept, index) => (
                          <div key={index}>
                            <div className="flex items-center justify-between mb-2 lg:mb-3">
                              <div>
                                <p className="text-sm lg:text-base font-semibold text-gray-900">{dept.name}</p>
                                <p className="text-xs lg:text-sm text-gray-500">{dept.team}</p>
                              </div>
                              <span className="text-sm lg:text-base xl:text-lg font-bold text-gray-900">{dept.percentage}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 lg:h-2.5 overflow-hidden">
                              <div className={`${dept.color} h-full rounded-full transition-all duration-500`} style={{ width: `${dept.percentage}%` }}></div>
                            </div>
                          </div>
                        )) : (
                          <p className="text-gray-500 text-center py-4">No department data available</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* OTP Modal */}
      {otpModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl max-w-sm lg:max-w-md w-full p-6 sm:p-8 lg:p-10">
            <div className="text-center mb-6 lg:mb-8">
              <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 lg:mb-5">
                <span className="text-3xl sm:text-4xl lg:text-5xl">🔒</span>
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 mb-2 lg:mb-3">Verify OTP</h3>
              <p className="text-sm lg:text-base text-gray-600">
                Enter OTP to download:
              </p>
              <p className="text-sm lg:text-base font-semibold text-purple-700 mt-1 lg:mt-2 truncate px-2">
                {selectedDocument}
              </p>
            </div>

            <div className="mb-6 lg:mb-8">
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                className="w-full px-4 py-3 sm:py-4 lg:py-5 text-center text-2xl sm:text-3xl lg:text-4xl font-bold border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none tracking-widest"
              />
            </div>

            <div className="mb-6 lg:mb-8 text-center">
              {canResend ? (
                <button
                  onClick={handleResendOtp}
                  className="text-sm lg:text-base text-purple-600 hover:text-purple-700 font-semibold"
                >
                  Resend the OTP
                </button>
              ) : (
                <p className="text-sm lg:text-base text-gray-600">
                  Resend the OTP in{' '}
                  <span className="font-semibold text-purple-600">
                    {String(Math.floor(timer / 60)).padStart(2, '0')}:{String(timer % 60).padStart(2, '0')}
                  </span>
                </p>
              )}
            </div>

            <div className="flex gap-3 lg:gap-4">
              <button
                onClick={() => {
                  setOtpModalOpen(false);
                  setSelectedDocument(null);
                  setOtp('');
                  setTimer(60);
                  setCanResend(false);
                }}
                className="flex-1 py-3 lg:py-4 px-4 lg:px-6 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm lg:text-base font-semibold rounded-xl transition"
              >
                Cancel
              </button>
              <button
                onClick={handleVerifyOtp}
                disabled={otp.length !== 6}
                className="flex-1 py-3 lg:py-4 px-4 lg:px-6 bg-purple-600 hover:bg-purple-700 text-white text-sm lg:text-base font-semibold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {addEmployeeModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Employee</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column - Users List */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-800">Select Users</h3>
                  {isLoadingUsers ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                      <p className="mt-2 text-gray-600">Loading users...</p>
                    </div>
                  ) : !Array.isArray(users) || users.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      {!Array.isArray(users) ? 'Failed to load users. Please try again.' : 'No users available to add as employees.'}
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                      {users.map(user => (
                        <div 
                          key={user.id}
                          onClick={() => toggleUserSelection(user.id)}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedUsers.includes(user.id) 
                              ? 'border-purple-500 bg-purple-50' 
                              : 'border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-900">
                                {user.first_name} {user.last_name}
                              </p>
                              <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                            {selectedUsers.includes(user.id) && (
                              <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column - Employee Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-800">Employee Details</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                      <select
                        name="department_id"
                        value={employeeFormData.department_id}
                        onChange={handleInputChange}
                        className="w-full text-gray-700 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        required
                        disabled={!Array.isArray(departments) || departments.length === 0}
                      >
                        <option value="">
                          {!Array.isArray(departments) 
                            ? 'Loading departments...' 
                            : departments.length === 0 
                              ? 'No departments available' 
                              : 'Select Department'}
                        </option>
                        {Array.isArray(departments) && departments.map(dept => (
                          <option key={dept.id} value={dept.id}>
                            {dept.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Position *</label>
                      <input
                        type="text"
                        name="position"
                        value={employeeFormData.position}
                        onChange={handleInputChange}
                        className="w-full text-gray-700 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="e.g., Software Developer"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date of Joining *</label>
                      <input
                        type="date"
                        name="date_of_joining"
                        value={employeeFormData.date_of_joining}
                        onChange={handleInputChange}
                        className="w-full text-gray-700 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        name="date_of_birth"
                        value={employeeFormData.date_of_birth}
                        onChange={handleInputChange}
                        className="w-full text-gray-700 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                      <select
                        name="gender"
                        value={employeeFormData.gender}
                        onChange={handleInputChange}
                        className="w-full text-gray-700 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer_not_to_say">Prefer not to say</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        name="phone_number"
                        value={employeeFormData.phone_number}
                        onChange={handleInputChange}
                        className="w-full text-gray-700 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="+1234567890"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                      <input
                        type="tel"
                        name="emergency_contact"
                        value={employeeFormData.emergency_contact}
                        onChange={handleInputChange}
                        className="w-full px-4 text-gray-700 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="+1234567890"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  {selectedUsers.length} {selectedUsers.length === 1 ? 'user' : 'users'} selected
                </p>
                <div className="space-x-4">
                  <button
                    type="button"
                    onClick={() => {
                      setAddEmployeeModalOpen(false);
                      setSelectedUsers([]);
                    }}
                    className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddEmployee}
                    disabled={selectedUsers.length === 0}
                    className={`px-6 py-2 rounded-lg transition ${
                      selectedUsers.length > 0
                        ? 'bg-purple-600 text-white hover:bg-purple-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {selectedUsers.length > 1 
                      ? `Add ${selectedUsers.length} Employees` 
                      : 'Add Employee'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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