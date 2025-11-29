'use client';

import { ArrowLeft, Mail, User, Phone, Trash2, CheckCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { tasksAPI } from '@/lib/apiClient';
import { toast } from 'react-hot-toast';

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id;

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    if (taskId) {
      fetchTaskDetails();
    }
  }, [taskId]);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const response = await tasksAPI.getTaskById(taskId);
      if (response.success) {
        setTask(response.data);
      } else {
        toast.error('Failed to load task details');
        router.push('/dashboard/tasks');
      }
    } catch (error) {
      console.error('Error fetching task:', error);
      toast.error('Error loading task');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      setIsDeleting(true);
      const response = await tasksAPI.deleteTask(taskId);
      if (response.success) {
        toast.success('Task deleted successfully');
        router.push('/dashboard/tasks');
      } else {
        toast.error('Failed to delete task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Error deleting task');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleComplete = async () => {
    try {
      setIsCompleting(true);
      const response = await tasksAPI.markTaskComplete(taskId);
      if (response.success) {
        toast.success('Task marked as complete');
        fetchTaskDetails(); // Refresh to show updated status
      } else {
        toast.error('Failed to update task');
      }
    } catch (error) {
      console.error('Error completing task:', error);
      toast.error('Error updating task');
    } finally {
      setIsCompleting(false);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleString([], {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-purple-600 font-semibold">Loading task details...</div>
      </div>
    );
  }

  if (!task) return null;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="sticky top-0 z-50 bg-linear-to-r from-purple-900 to-purple-800 px-4 lg:px-6 py-4 lg:py-5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/tasks"
            className="text-white hover:bg-white/10 p-2 rounded-lg transition"
          >
            <ArrowLeft size={20} className="lg:w-6 lg:h-6" />
          </Link>
          <h1 className="text-white text-lg md:text-xl lg:text-2xl font-bold">{task.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {task.status !== 'Completed' && (
            <button
              onClick={handleComplete}
              disabled={isCompleting}
              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg transition text-sm font-medium disabled:opacity-50"
            >
              <CheckCircle size={16} />
              <span className="hidden sm:inline">Complete</span>
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg transition text-sm font-medium disabled:opacity-50"
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto p-4 md:p-6 lg:p-8 xl:p-10">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6 lg:p-8 xl:p-10 space-y-6 lg:space-y-8">

          {/* Task Details */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-gray-700 text-sm lg:text-base">Due Date:</span>
              <span className="text-gray-900 text-sm lg:text-base flex items-center gap-2">
                <Clock size={16} className="text-gray-400" />
                {formatTime(task.due_date)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-gray-700 text-sm lg:text-base">Priority:</span>
              <span className={`font-bold text-sm lg:text-base px-2 py-0.5 rounded ${task.priority === 'High' || task.priority === 'Urgent' ? 'bg-red-100 text-red-600' :
                  task.priority === 'Medium' ? 'bg-orange-100 text-orange-600' :
                    'bg-blue-100 text-blue-600'
                }`}>
                {task.priority || 'Normal'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-gray-700 text-sm lg:text-base">Status:</span>
              <span className={`font-bold text-sm lg:text-base px-2 py-0.5 rounded ${task.status === 'Completed' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                }`}>
                {task.status}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-200"></div>

          {/* Client Information */}
          <div>
            <h3 className="text-base lg:text-lg font-bold text-gray-900 mb-4 lg:mb-5">Client Information</h3>
            {task.first_name ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                <div className="flex items-center gap-3 lg:gap-4">
                  <User size={18} className="text-gray-500 shrink-0 lg:w-5 lg:h-5" />
                  <div>
                    <p className="text-sm lg:text-base font-semibold text-gray-900">{task.first_name} {task.last_name}</p>
                    {/* Display lead description if available as it might contain age/gender */}
                    {task.lead_description && (
                      <p className="text-xs lg:text-sm text-gray-600 mt-1">{task.lead_description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 lg:gap-4">
                  <Mail size={18} className="text-gray-500 shrink-0 lg:w-5 lg:h-5" />
                  <span className="text-sm lg:text-base text-gray-700 break-all">{task.email || 'No email'}</span>
                </div>
                {task.phone && (
                  <div className="flex items-center gap-3 lg:gap-4 md:col-span-2 lg:col-span-1">
                    <Phone size={18} className="text-gray-500 shrink-0 lg:w-5 lg:h-5" />
                    <span className="text-sm lg:text-base text-gray-700">{task.phone}</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 italic">No client information associated with this task.</p>
            )}
          </div>

          <div className="border-t border-gray-200"></div>

          {/* Details */}
          <div>
            <h3 className="text-base lg:text-lg font-bold text-gray-900 mb-3 lg:mb-4">Task Description</h3>
            <p className="text-sm lg:text-base text-gray-700 leading-relaxed lg:leading-relaxed">
              {task.description || 'No description provided.'}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}