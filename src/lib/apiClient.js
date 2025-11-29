import axios from 'axios';
import { API_BASE_URL } from '@/constants';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Request interceptor - add auth token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle common errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 Unauthorized - redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('isAuthenticated');
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API methods
export const authAPI = {
  // Login
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  // Register
  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  // Logout
  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  // Forgot Password
  forgotPassword: async (email) => {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Reset Password
  resetPassword: async (data) => {
    const response = await apiClient.post('/auth/reset-password', data);
    return response.data;
  },

  // Get Profile
  getProfile: async () => {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  },

  // Update Profile
  updateProfile: async (userData) => {
    const response = await apiClient.put('/auth/profile', userData);
    return response.data;
  },

  // Change Password
  changePassword: async (passwords) => {
    const response = await apiClient.put('/auth/change-password', passwords);
    return response.data;
  },
};

// Utility function to get error message from API error
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
};

// Leads API methods
export const leadsAPI = {
  // Get all leads with filters
  getLeads: async (params) => {
    const response = await apiClient.get('/leads', { params });
    return response.data;
  },

  // Get pipeline analytics
  getPipelineAnalytics: async () => {
    const response = await apiClient.get('/leads/pipeline-analytics');
    return response.data;
  },

  // Get lifetime value trends
  getLifetimeValueTrends: async (params = {}) => {
    const response = await apiClient.get('/leads/lifetime-value-trends', { params });
    return response.data;
  },

  // Get lead stats
  getLeadStats: async () => {
    const response = await apiClient.get('/leads/stats');
    return response.data;
  },

  // Get single lead
  getLeadById: async (id) => {
    const response = await apiClient.get(`/leads/${id}`);
    return response.data;
  },

  // Create new lead
  createLead: async (leadData) => {
    const response = await apiClient.post('/leads', leadData);
    return response.data;
  },

  // Update existing lead
  updateLead: async (id, leadData) => {
    const response = await apiClient.put(`/leads/${id}`, leadData);
    return response.data;
  },

  // Get client insights
  getClientInsights: async () => {
    const response = await apiClient.get('/leads/client-insights');
    return response.data;
  }
};

// Tasks API methods
export const tasksAPI = {
  // Get my tasks
  getMyTasks: async (params) => {
    const response = await apiClient.get('/leads/me/tasks', { params });
    return response.data;
  },

  // Get single task
  getTaskById: async (id) => {
    const response = await apiClient.get(`/leads/tasks/${id}`);
    return response.data;
  },

  // Create task
  createTask: async (leadId, taskData) => {
    const response = await apiClient.post(`/leads/${leadId}/tasks`, taskData);
    return response.data;
  },

  // Update task
  updateTask: async (id, taskData) => {
    const response = await apiClient.put(`/leads/tasks/${id}`, taskData);
    return response.data;
  },

  // Delete task
  deleteTask: async (id) => {
    const response = await apiClient.delete(`/leads/tasks/${id}`);
    return response.data;
  },

  // Mark task complete
  markTaskComplete: async (id, notes) => {
    const response = await apiClient.patch(`/leads/tasks/${id}/complete`, { notes });
    return response.data;
  }
};

// HR API methods
export const hrAPI = {
  // Get all employees with optional filters
  getEmployees: async (params) => {
    const response = await apiClient.get('/hr/employees', { params });
    return response.data;
  },

  // Get employee by ID
  getEmployeeById: async (id) => {
    const response = await apiClient.get(`/hr/employees/${id}`);
    return response.data;
  },

  // Get attendance report
  getAttendanceReport: async (params) => {
    const response = await apiClient.get('/hr/attendance/report', { params });
    return response.data;
  },

  // Get training resources
  getTrainingResources: async () => {
    const response = await apiClient.get('/hr/training/resources');
    return response.data;
  },

  // Get employee documents
  getEmployeeDocuments: async (employeeId) => {
    const response = await apiClient.get(`/hr/documents/employee/${employeeId}`);
    return response.data;
  },

  // Create employee
  createEmployee: async (employeeData) => {
    const response = await apiClient.post('/hr/employees', employeeData);
    return response.data;
  },

  // Update employee
  updateEmployee: async (id, employeeData) => {
    const response = await apiClient.put(`/hr/employees/${id}`, employeeData);
    return response.data;
  },

  // Get non-employee users
  getNonEmployeeUsers: async () => {
    const response = await apiClient.get('/users/non-employees');
    return response.data;
  },

  // Get all departments
  getDepartments: async () => {
    const response = await apiClient.get('/hr/departments');
    return response.data;
  },

  // Get department by ID
  getDepartmentById: async (id) => {
    const response = await apiClient.get(`/hr/departments/${id}`);
    return response.data;
  },

  // Get HR analytics
  getHrAnalytics: async (params = {}) => {
    const response = await apiClient.get('/hr/analytics', { params });
    return response.data;
  },

  // Get employee performance metrics
  getEmployeePerformance: async (employeeId, params = {}) => {
    const response = await apiClient.get(`/hr/employees/${employeeId}/performance`, { params });
    return response.data;
  },

  // Get department performance metrics
  getDepartmentPerformance: async (departmentId, params = {}) => {
    const response = await apiClient.get(`/hr/departments/${departmentId}/performance`, { params });
    return response.data;
  },

  // Get employee turnover metrics
  getEmployeeTurnover: async (params = {}) => {
    const response = await apiClient.get('/hr/analytics/turnover', { params });
    return response.data;
  },

  // Get hiring metrics
  getHiringMetrics: async (params = {}) => {
    const response = await apiClient.get('/hr/analytics/hiring', { params });
    return response.data;
  },

  // Get training effectiveness
  getTrainingEffectiveness: async (params = {}) => {
    const response = await apiClient.get('/hr/analytics/training', { params });
    return response.data;
  }
};

// Accounting API methods
export const accountingAPI = {
  // Get financial statistics
  getFinancialStats: async () => {
    const response = await apiClient.get('/accounting/financial-stats');
    return response.data;
  },

  // Get recent invoices
  getRecentInvoices: async (params = {}) => {
    const response = await apiClient.get('/accounting/invoices/recent', { params });
    return response.data;
  },

  // Get partner commissions
  getPartnerCommissions: async () => {
    const response = await apiClient.get('/accounting/partners/commissions');
    return response.data;
  },

  // Get KPI data
  getKpis: async () => {
    const response = await apiClient.get('/accounting/kpis');
    return response.data;
  }
};

// Chat API methods
export const chatAPI = {
  // Get user's conversations
  getConversations: async () => {
    const response = await apiClient.get('/chat/conversations');
    return response.data;
  },

  // Get messages for a conversation
  getMessages: async (conversationId) => {
    const response = await apiClient.get(`/chat/conversations/${conversationId}/messages`);
    return response.data;
  },

  // Mark conversation as read
  markAsRead: async (conversationId) => {
    const response = await apiClient.put(`/chat/conversations/${conversationId}/read`);
    return response.data;
  }
};

// WhatsApp API methods
export const whatsappAPI = {
  // Get WhatsApp logs for a lead
  getWhatsappLogs: async (leadId) => {
    const response = await apiClient.get(`/leads/${leadId}/whatsapp/logs`);
    return response.data;
  },

  // Log a WhatsApp message
  logWhatsappMessage: async (leadId, messageData) => {
    const response = await apiClient.post(`/leads/${leadId}/whatsapp/logs`, messageData);
    return response.data;
  },

  // Get WhatsApp statistics
  getWhatsappStats: async () => {
    const response = await apiClient.get('/whatsapp/stats');
    return response.data;
  },

  // Send a WhatsApp message
  sendWhatsappMessage: async (data) => {
    const response = await apiClient.post('/whatsapp/send', data);
    return response.data;
  },

  // Get recent WhatsApp activity
  getRecentActivity: async (params = {}) => {
    const response = await apiClient.get('/whatsapp/recent', { params });
    return response.data;
  }
};

export default apiClient;
