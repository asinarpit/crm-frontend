'use client';

import { useState, useEffect } from 'react';
import { X, Send, Loader2, MessageCircle, CheckCheck, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { whatsappAPI, getErrorMessage } from '@/lib/apiClient';

export default function WhatsAppModal({ isOpen, onClose, lead }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    // Fetch messages when modal opens
    useEffect(() => {
        if (isOpen && lead?.id) {
            fetchMessages();
        }
    }, [isOpen, lead?.id]);

    const fetchMessages = async () => {
        try {
            setLoading(true);
            const response = await whatsappAPI.getWhatsappLogs(lead.id);
            setMessages(response.data || []);
        } catch (error) {
            console.error('Error fetching WhatsApp messages:', error);
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim()) {
            toast.error('Please enter a message');
            return;
        }

        if (!lead?.phone) {
            toast.error('Lead does not have a phone number');
            return;
        }

        try {
            setSending(true);

            const response = await whatsappAPI.sendWhatsappMessage({
                leadId: lead.id,
                phoneNumber: lead.phone,
                message: newMessage.trim()
            });

            // Add the new message to the list
            setMessages([response.data, ...messages]);
            setNewMessage('');
            toast.success('Message sent successfully!');
        } catch (error) {
            console.error('Error sending WhatsApp message:', error);
            toast.error(getErrorMessage(error));
        } finally {
            setSending(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'delivered':
            case 'read':
                return <CheckCheck className="w-3 h-3 text-blue-500" />;
            case 'sent':
                return <Check className="w-3 h-3 text-gray-400" />;
            case 'failed':
                return <X className="w-3 h-3 text-red-500" />;
            default:
                return null;
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (days > 0) {
            return `${days}d ago`;
        } else if (hours > 0) {
            return `${hours}h ago`;
        } else {
            const minutes = Math.floor(diff / 60000);
            return `${minutes}m ago`;
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 sm:p-6 rounded-t-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 backdrop-blur-sm rounded-full p-2">
                            <MessageCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-lg sm:text-xl font-bold">
                                WhatsApp - {lead?.first_name} {lead?.last_name}
                            </h2>
                            <p className="text-sm opacity-90">{lead?.phone || 'No phone number'}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="hover:bg-white/20 p-2 rounded-lg transition"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 bg-gray-50">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-green-600" />
                        </div>
                    ) : messages.length > 0 ? (
                        messages.map((msg, index) => (
                            <div
                                key={msg.id || index}
                                className={`flex ${msg.direction === 'OUTBOUND' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[75%] rounded-2xl px-4 py-2 ${msg.direction === 'OUTBOUND'
                                        ? 'bg-green-500 text-white'
                                        : 'bg-white text-gray-900 border border-gray-200'
                                        }`}
                                >
                                    <p className="text-sm whitespace-pre-wrap break-words">{msg.message}</p>
                                    <div className="flex items-center justify-end gap-1 mt-1">
                                        <span className={`text-xs ${msg.direction === 'OUTBOUND' ? 'text-white/70' : 'text-gray-500'}`}>
                                            {formatTime(msg.sent_at)}
                                        </span>
                                        {msg.direction === 'OUTBOUND' && getStatusIcon(msg.status)}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p className="text-sm">No messages yet. Start a conversation!</p>
                        </div>
                    )}
                </div>

                {/* Input */}
                <form onSubmit={handleSendMessage} className="p-4 sm:p-6 bg-white border-t border-gray-200 rounded-b-2xl">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                            disabled={sending || !lead?.phone}
                        />
                        <button
                            type="submit"
                            disabled={sending || !newMessage.trim() || !lead?.phone}
                            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {sending ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                            <span className="hidden sm:inline">Send</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
