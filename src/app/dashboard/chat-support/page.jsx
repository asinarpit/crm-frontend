'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, Send, Menu, X, Phone, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/contexts/SocketContext';
import { chatAPI } from '@/lib/apiClient';
import toast from 'react-hot-toast';

export default function ChatSupportPage() {
  const router = useRouter();
  const { socket, isConnected } = useSocket();
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const tabs = ['All', 'Hot', 'Warm', 'Cold'];

  // Fetch conversations on mount
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        const response = await chatAPI.getConversations();

        // Transform API data to match UI format
        const transformedChats = response.data.map(conv => ({
          id: conv.id,
          name: Object.values(conv.participantNames).find(name => name !== 'Support Agent') || 'Unknown User',
          avatar: Object.values(conv.participantNames).find(name => name !== 'Support Agent')?.split(' ').map(n => n[0]).join('') || 'U',
          lastMessage: conv.lastMessage,
          time: formatTime(conv.lastMessageTime),
          unread: conv.unreadCount,
          tag: conv.tag,
          messages: []
        }));

        setChats(transformedChats);
      } catch (error) {
        console.error('Error fetching conversations:', error);
        toast.error('Failed to load conversations');
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, []);

  // Socket.IO event listeners
  useEffect(() => {
    if (!socket) return;

    // Listen for new messages
    socket.on('new_message', (newMessage) => {
      console.log('New message received:', newMessage);

      // Update messages if conversation is selected
      if (selectedChat && newMessage.conversationId === selectedChat.id) {
        setSelectedChat(prev => ({
          ...prev,
          messages: [...prev.messages, {
            id: newMessage.id,
            text: newMessage.text,
            sender: newMessage.senderId === socket.user?.id ? 'support' : 'user',
            time: formatTime(newMessage.timestamp)
          }]
        }));
      }

      // Update conversation list
      setChats(prevChats =>
        prevChats.map(chat => {
          if (chat.id === newMessage.conversationId) {
            return {
              ...chat,
              lastMessage: newMessage.text,
              time: formatTime(newMessage.timestamp),
              unread: newMessage.senderId !== socket.user?.id ? chat.unread + 1 : chat.unread
            };
          }
          return chat;
        })
      );
    });

    // Listen for typing indicators
    socket.on('user_typing', ({ conversationId, userId, userName, isTyping }) => {
      if (selectedChat && conversationId === selectedChat.id) {
        setTypingUsers(prev => ({
          ...prev,
          [userId]: isTyping ? userName : null
        }));
      }
    });

    // Listen for conversation updates
    socket.on('conversation_updated', (update) => {
      setChats(prevChats =>
        prevChats.map(chat =>
          chat.id === update.id
            ? { ...chat, lastMessage: update.lastMessage, time: formatTime(update.lastMessageTime) }
            : chat
        )
      );
    });

    // Listen for online/offline status
    socket.on('user_online', ({ userId, user }) => {
      console.log('User online:', userId);
    });

    socket.on('user_offline', ({ userId }) => {
      console.log('User offline:', userId);
    });

    return () => {
      socket.off('new_message');
      socket.off('user_typing');
      socket.off('conversation_updated');
      socket.off('user_online');
      socket.off('user_offline');
    };
  }, [socket, selectedChat]);

  // Auto-scroll to bottom when messages change
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (selectedChat?.messages) {
      scrollToBottom();
    }
  }, [selectedChat?.messages, scrollToBottom]);

  // Format time helper
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Filter chats based on tab and search
  const filteredChats = useCallback(() => {
    return chats.filter(chat => {
      const matchesTab = activeTab === 'All' || chat.tag === activeTab;
      const matchesSearch = chat.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [chats, activeTab, searchQuery]);

  // Handle chat selection
  const handleChatClick = useCallback(async (chat) => {
    try {
      // Fetch messages for this conversation
      const response = await chatAPI.getMessages(chat.id);

      const transformedMessages = response.data.map(msg => ({
        id: msg.id,
        text: msg.text,
        sender: msg.senderId === socket?.user?.id ? 'support' : 'user',
        time: formatTime(msg.timestamp)
      }));

      setSelectedChat({
        ...chat,
        messages: transformedMessages
      });
      setIsSidebarOpen(false);

      // Mark as read
      setChats(prevChats =>
        prevChats.map(c =>
          c.id === chat.id ? { ...c, unread: 0 } : c
        )
      );

      // Emit mark as read to server
      if (socket) {
        socket.emit('mark_read', { conversationId: chat.id });
      }

      // Focus input on mobile
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setTimeout(() => inputRef.current?.focus(), 300);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Failed to load messages');
    }
  }, [socket]);

  // Send message handler
  const handleSendMessage = useCallback(async () => {
    if (!message.trim() || !selectedChat || isSending || !socket || !isConnected) return;

    setIsSending(true);
    const messageText = message.trim();
    setMessage('');

    try {
      // Emit message via Socket.IO
      socket.emit('send_message', {
        conversationId: selectedChat.id,
        text: messageText
      });

      // Stop typing indicator
      socket.emit('typing', {
        conversationId: selectedChat.id,
        isTyping: false
      });

    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
      setMessage(messageText); // Restore message
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  }, [message, selectedChat, isSending, socket, isConnected]);

  // Handle typing indicator
  const handleTyping = useCallback(() => {
    if (!socket || !selectedChat) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Emit typing event
    socket.emit('typing', {
      conversationId: selectedChat.id,
      isTyping: true
    });

    // Set timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing', {
        conversationId: selectedChat.id,
        isTyping: false
      });
    }, 2000);
  }, [socket, selectedChat]);

  // Handle input change
  const handleInputChange = useCallback((e) => {
    setMessage(e.target.value);
    handleTyping();
  }, [handleTyping]);

  // Handle enter key press
  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  // Handle back navigation
  const handleBack = useCallback(() => {
    router.push('/dashboard');
  }, [router]);

  // Handle phone call
  const handleCall = useCallback(() => {
    if (selectedChat) {
      console.log(`Initiating call to ${selectedChat.name}`);
      if (typeof window !== 'undefined') {
        alert(`Calling ${selectedChat.name}...`);
      }
    }
  }, [selectedChat]);

  const displayedChats = filteredChats();
  const activeTypingUsers = Object.values(typingUsers).filter(Boolean);

  if (loading) {
    return (
      <div className="flex h-screen bg-linear-to-br from-indigo-900 via-purple-900 to-indigo-900 items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
          <p className="mt-4 text-white">Loading conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-linear-to-br from-indigo-900 via-purple-900 to-indigo-900 overflow-hidden">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar - Chat List */}
      <aside
        className={`fixed lg:relative inset-y-0 left-0 w-full sm:w-80 lg:w-96 bg-white flex flex-col z-50 transform transition-transform duration-300 lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        aria-label="Chat list"
      >
        {/* Header */}
        <div className="bg-linear-to-r from-indigo-900 to-purple-900 p-4 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="p-2 hover:bg-white/10 rounded-lg transition text-white"
                aria-label="Go back"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-lg lg:text-xl font-semibold text-white">Chat Support</h1>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} title={isConnected ? 'Connected' : 'Disconnected'} />
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition text-white"
                aria-label="Close sidebar"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 lg:py-3 rounded-lg bg-white/10 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 text-sm lg:text-base"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-50 border-b border-gray-200">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-3 lg:px-4 py-3 lg:py-4 text-xs lg:text-sm font-medium transition-colors relative ${activeTab === tab
                ? 'text-indigo-900 bg-white'
                : 'text-gray-600 hover:text-gray-900'
                }`}
              aria-current={activeTab === tab ? 'page' : undefined}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-900" />
              )}
            </button>
          ))}
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto bg-white">
          {displayedChats.length > 0 ? (
            displayedChats.map(chat => (
              <button
                key={chat.id}
                onClick={() => handleChatClick(chat)}
                className={`w-full flex items-center gap-3 p-4 lg:p-5 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition text-left ${selectedChat?.id === chat.id ? 'bg-gray-100' : ''
                  }`}
              >
                <div className="relative shrink-0">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm lg:text-base">
                    {chat.avatar}
                  </div>
                  {chat.unread > 0 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 lg:w-6 lg:h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {chat.unread}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-gray-900 text-sm lg:text-base truncate">
                      {chat.name}
                    </h3>
                    <span className="text-xs lg:text-sm text-gray-500 ml-2 shrink-0">
                      {chat.time}
                    </span>
                  </div>
                  <p className="text-xs lg:text-sm text-gray-600 truncate">
                    {chat.lastMessage}
                  </p>
                </div>
              </button>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <Search size={48} className="text-gray-300 mb-4" />
              <p className="text-gray-500 text-sm lg:text-base">No conversations found</p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <header className="bg-linear-to-r from-indigo-900 to-purple-900 p-4 lg:p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition text-white"
                    aria-label="Open chat list"
                  >
                    <Menu size={20} />
                  </button>
                  <button
                    onClick={() => setSelectedChat(null)}
                    className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition text-white"
                    aria-label="Back to chat list"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm lg:text-base">
                    {selectedChat.avatar}
                  </div>
                  <h2 className="font-semibold text-white text-base lg:text-lg">
                    {selectedChat.name}
                  </h2>
                </div>
                <button
                  onClick={handleCall}
                  className="p-2 lg:p-3 hover:bg-white/10 rounded-lg transition"
                  aria-label={`Call ${selectedChat.name}`}
                >
                  <Phone size={20} className="text-white" />
                </button>
              </div>
            </header>

            {/* Messages Area */}
            <div
              className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 bg-gray-200"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239ca3af' fill-opacity='0.15'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
              }}
            >
              {/* Avatar at top */}
              <div className="flex justify-center mb-6 pt-6">
                <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-full bg-linear-to-br from-indigo-800 to-purple-800 flex items-center justify-center text-white font-bold text-xl lg:text-2xl shadow-xl">
                  {selectedChat.avatar}
                </div>
              </div>

              {/* Messages */}
              {selectedChat.messages.map((msg) => (
                <div
                  key={msg.id}
                 className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} mb-3`}
                >
                  <div className="max-w-xs lg:max-w-md xl:max-w-lg">
                    <div
                      className={`rounded-2xl px-4 py-2.5 lg:px-5 lg:py-3 shadow-md ${msg.sender === 'support'
                        ? 'bg-linear-to-br from-indigo-900 to-purple-900 text-white rounded-br-none'
                        : 'bg-white text-gray-900 rounded-bl-none'
                        }`}
                    >
                      <p className="text-sm lg:text-base leading-relaxed">{msg.text}</p>
                    </div>
                    <p className={`text-xs lg:text-sm text-gray-500 mt-1 px-2 ${msg.sender === 'support' ? 'text-right' : 'text-left'
                      }`}>
                      {msg.time}
                    </p>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {activeTypingUsers.length > 0 && (
                <div className="flex justify-start mb-3">
                  <div className="bg-white rounded-2xl px-4 py-2.5 shadow-md">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-gray-100 p-4 lg:p-6 border-t border-gray-200">
              <div className="max-w-4xl mx-auto flex items-center gap-2 lg:gap-3 bg-white rounded-full px-4 lg:px-6 py-2 lg:py-3 shadow-sm border border-gray-200">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={isConnected ? "Type a message..." : "Connecting..."}
                  value={message}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  disabled={isSending || !isConnected}
                  className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm lg:text-base py-2"
                  aria-label="Type your message"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!message.trim() || isSending || !isConnected}
                  className="p-2.5 lg:p-3 bg-linear-to-r from-indigo-900 to-purple-900 text-white rounded-full hover:shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                  aria-label="Send message"
                >
                  <Send size={16} className="lg:w-5 lg:h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          // Empty State
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
            {/* Background Pattern */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
              }}
            />

            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden mb-6 px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg hover:bg-white/30 transition border border-white/30 relative z-10 text-sm lg:text-base font-medium"
            >
              Open Chats
            </button>

            {/* Illustration */}
            <div className="relative z-10 mb-8">
              <div className="text-7xl lg:text-9xl">🤝</div>
            </div>

            {/* Text */}
            <div className="relative z-10">
              <h2 className="text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-2 tracking-wide">
                HELPING THE
              </h2>
              <h3 className="text-xl lg:text-2xl xl:text-3xl font-semibold text-white/90 tracking-wide">
                COMMUNITY
              </h3>
              <p className="mt-4 text-white/70 text-sm lg:text-base max-w-md">
                Select a conversation from the sidebar to start chatting with customers
              </p>
              {!isConnected && (
                <p className="mt-2 text-yellow-300 text-sm">
                  Connecting to chat server...
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}