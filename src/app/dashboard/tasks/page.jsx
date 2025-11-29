'use client';
import React, { useState, useEffect } from 'react';
import { Menu, CheckCircle, AlertCircle, Clock, TrendingUp, Lightbulb, ChevronRight } from 'lucide-react';
import { useRouter } from "next/navigation";
import Sidebar from '@/components/ui/sidebar';
import { tasksAPI } from '@/lib/apiClient';
import { toast } from 'react-hot-toast';

export default function TaskManagementPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    completed: 0,
    overdue: 0,
    dueSoon: 0,
    inProgress: 0
  });
  const router = useRouter();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await tasksAPI.getMyTasks({ limit: 100 });
      if (response.success) {
        const fetchedTasks = response.data;
        setTasks(fetchedTasks);
        calculateStats(fetchedTasks);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (taskList) => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const newStats = {
      completed: 0,
      overdue: 0,
      dueSoon: 0,
      inProgress: 0
    };

    taskList.forEach(task => {
      if (task.status === 'Completed') {
        newStats.completed++;
      } else {
        // Check overdue
        if (task.due_date && new Date(task.due_date) < now) {
          newStats.overdue++;
        }
        // Check due soon (within 24h)
        if (task.due_date && new Date(task.due_date) > now && new Date(task.due_date) < tomorrow) {
          newStats.dueSoon++;
        }
        // Check in progress
        if (task.status === 'In Progress') {
          newStats.inProgress++;
        }
      }
    });

    setStats(newStats);
  };

  const taskStats = [
    { label: 'Completed', count: stats.completed, color: 'from-green-400 to-green-500', icon: CheckCircle },
    { label: 'Overdue', count: stats.overdue, color: 'from-red-400 to-red-500', icon: AlertCircle },
    { label: 'Due Soon', count: stats.dueSoon, color: 'from-orange-400 to-orange-500', icon: Clock },
    { label: 'In Progress', count: stats.inProgress, color: 'from-cyan-400 to-cyan-500', icon: TrendingUp }
  ];

  const handleCreateTask = () => {
    router.push("/dashboard/tasks/new");
  };

  const handleTaskClick = (taskId) => {
    router.push(`/dashboard/tasks/${taskId}`);
  };

  const getTaskColor = (priority) => {
    switch (priority) {
      case 'Urgent': return 'bg-red-50 border-red-200';
      case 'High': return 'bg-orange-50 border-orange-200';
      case 'Medium': return 'bg-blue-50 border-blue-200';
      case 'Low': return 'bg-green-50 border-green-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const getDotColor = (status) => {
    switch (status) {
      case 'Completed': return 'bg-green-400';
      case 'In Progress': return 'bg-blue-400';
      case 'Pending': return 'bg-orange-400';
      default: return 'bg-gray-400';
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Reusable Sidebar Component */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeMenuItem="Tasks"
      />

      {/* Main Content */}
      <div className="flex-1 w-full">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-30 border-b border-gray-200">
          <div className="flex items-center justify-between px-4 md:px-6 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="hover:bg-gray-100 p-2 rounded-lg transition lg:hidden"
              >
                <Menu size={24} className="text-gray-700" />
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900">Task Management</h1>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Manage and track all your tasks</p>
              </div>
            </div>
            <button
              onClick={handleCreateTask}
              className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-4 md:px-6 py-2 md:py-2.5 rounded-lg font-semibold hover:from-purple-700 hover:to-purple-800 transition shadow-md text-sm md:text-base"
            >
              Create Task
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-6 space-y-6">
          {/* Task Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {taskStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className={`bg-gradient-to-br ${stat.color} rounded-2xl p-5 text-white shadow-lg relative overflow-hidden hover:shadow-xl transition-all cursor-pointer transform hover:scale-105`}>
                  <Icon size={24} className="absolute top-4 right-4 opacity-80" />
                  <h2 className="text-4xl font-bold mt-2 mb-1">{stat.count}</h2>
                  <p className="text-sm opacity-90 font-medium">{stat.label}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Today's Tasks */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900 text-lg">My Tasks</h3>
                <span className="text-sm text-gray-500">{tasks.length} tasks</span>
              </div>
              <div className="space-y-3">
                {loading ? (
                  <div className="text-center py-10 text-gray-500">Loading tasks...</div>
                ) : tasks.length === 0 ? (
                  <div className="text-center py-10 text-gray-500">No tasks found. Create one to get started!</div>
                ) : (
                  tasks.map((task, index) => (
                    <button
                      key={task.id || index}
                      onClick={() => handleTaskClick(task.id)}
                      className={`w-full text-left p-4 rounded-xl border ${getTaskColor(task.priority)} transition-all hover:shadow-md hover:scale-[1.02] active:scale-[0.98] group`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <p className="text-sm font-semibold text-gray-800 group-hover:text-purple-700 transition-colors">{task.title}</p>
                            <ChevronRight size={18} className="text-gray-400 group-hover:text-purple-600 transition-colors shrink-0 ml-2" />
                          </div>
                          <p className="text-xs text-gray-500 mb-2 line-clamp-1">{task.description}</p>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <Clock size={12} />
                              <span>{task.due_date ? formatTime(task.due_date) : 'No due time'}</span>
                            </div>
                            <span>•</span>
                            <span>Assigned to: {task.lead?.full_name || 'Unknown Lead'}</span>
                          </div>
                        </div>
                        <div className={`w-3 h-3 rounded-full ${getDotColor(task.status)} shrink-0 ml-3 mt-1`}></div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Monthly Progress */}
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-5 text-lg">Monthly Progress</h3>
                <div className="flex items-center justify-center py-6">
                  <div className="relative w-48 h-48">
                    <svg viewBox="0 0 100 100" className="transform -rotate-90">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#E5E7EB" strokeWidth="8" />
                      <circle
                        cx="50" cy="50" r="40"
                        fill="none"
                        stroke="url(#progressGradient)"
                        strokeWidth="8"
                        strokeDasharray="251.2"
                        strokeDashoffset="50.24"
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#06b6d4" />
                          <stop offset="100%" stopColor="#3b82f6" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-4xl font-bold bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">80%</span>
                        <p className="text-xs text-gray-500 mt-1">Great Work!</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-4 mt-4 border border-yellow-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb size={18} className="text-yellow-600" />
                    <p className="text-xs font-semibold text-gray-700">You're doing amazing! 80% milestone reached! Keep it up!</p>
                  </div>
                </div>
              </div>

              {/* Task States Legend */}
              <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
                <h3 className="font-bold text-lg mb-4">Task States Legend</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    <span className="text-sm">Completed</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-orange-400"></div>
                    <span className="text-sm">Pending</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <span className="text-sm">Urgent</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                    <span className="text-sm">In Progress</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}