// components/ChatWidget.jsx
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { getSocket } from '../hooks/useSocket';
import { ShopContext } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';

// Professional SVG Icons - Clean White Theme
const SendIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const CloseIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const ChatIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
  </svg>
);

const AttachmentIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
  </svg>
);

const CheckIcon = ({ className = "w-3 h-3" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);

const DoubleCheckIcon = ({ className = "w-3 h-3" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7M5 13l4 4L19 7" transform="translate(0 5)" />
  </svg>
);

const ClockIcon = ({ className = "w-3 h-3" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const UserIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const SupportIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const ArrowLeftIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const MinimizeIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
  </svg>
);

const MaximizeIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0-4h4m-4 0l5 5m11-5v4m0-4h-4m4 0l-5-5" />
  </svg>
);

const ChatWidget = () => {
  const { user, token, backendUrl } = useContext(ShopContext);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const [conversationId, setConversationId] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [isAdminTyping, setIsAdminTyping] = useState(false);
  const [userTypingTimeout, setUserTypingTimeout] = useState(null);
  const [adminTypingTimeout, setAdminTypingTimeout] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [preChatSubmitted, setPreChatSubmitted] = useState(false);
  const [preChatForm, setPreChatForm] = useState({
    name: '',
    email: '',
    department: 'support',
    message: '',
  });
  const listEndRef = useRef(null);
  const lastTypingEventRef = useRef(0);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const shouldShowPreChatForm = open && !loading && !preChatSubmitted && messages.length === 0;

  // Get socket instance
  const socket = useMemo(() => {
    if (token && backendUrl) {
      return getSocket(token, backendUrl);
    }
    return null;
  }, [token, backendUrl]);

  // Clean White Theme Styles
  const themeStyles = {
    container: 'bg-white text-gray-800',
    panel: 'bg-white border border-gray-200 shadow-2xl',
    input: 'bg-white text-gray-800 placeholder-gray-400 border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500',
    button: 'bg-blue-500 hover:bg-blue-600 text-white shadow-sm',
    buttonSecondary: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200',
    bubbleUser: 'bg-blue-500 text-white shadow-sm',
    bubbleAdmin: 'bg-gray-100 text-gray-800 border border-gray-200',
    header: 'bg-white border-b border-gray-200',
    border: 'border-gray-200',
    textMuted: 'text-gray-500',
    badge: 'bg-red-500 text-white',
    timestamp: 'text-gray-400',
    warning: 'bg-yellow-50 text-yellow-800 border border-yellow-200',
    statusIndicator: {
      connected: 'bg-green-500',
      connecting: 'bg-yellow-500',
      disconnected: 'bg-gray-300'
    },
    typingIndicator: 'bg-gray-50 text-gray-600 border border-gray-200',
    inputBorder: 'border-gray-200',
    iconColor: 'text-gray-600',
    hoverBg: 'hover:bg-gray-50',
    shadow: 'shadow-lg',
    hoverShadow: 'hover:shadow-xl'
  };

  const scrollToBottom = () => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Socket connection status
  useEffect(() => {
    if (!socket) {
      setIsSocketConnected(false);
      setConnectionStatus('disconnected');
      return;
    }

    const handleConnect = () => {
      setIsSocketConnected(true);
      setConnectionStatus('connected');
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
      setConnectionStatus('disconnected');
    };

    const handleConnecting = () => {
      setConnectionStatus('connecting');
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connecting', handleConnecting);

    setIsSocketConnected(socket.connected);
    setConnectionStatus(socket.connected ? 'connected' : 'disconnected');

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connecting', handleConnecting);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket || !user?._id) return;
    socket.emit('chat:join', { userId: user._id, role: 'buyer' });
  }, [socket, user?._id]);

  // Listen for admin typing events
  useEffect(() => {
    if (!socket || !user?._id) return;

    const typingEvents = [
      `typing:${user._id}`,
      `admin:typing:${user._id}`,
      'admin:typing'
    ];

    const handleTypingStart = () => {
      setIsAdminTyping(true);

      if (adminTypingTimeout) {
        clearTimeout(adminTypingTimeout);
      }

      const timeout = setTimeout(() => {
        setIsAdminTyping(false);
      }, 3000);

      setAdminTypingTimeout(timeout);
    };

    const handleTypingStop = () => {
      setIsAdminTyping(false);
      if (adminTypingTimeout) {
        clearTimeout(adminTypingTimeout);
        setAdminTypingTimeout(null);
      }
    };

    typingEvents.forEach(event => {
      socket.on(event, handleTypingStart);
    });

    socket.on('typing:stop', handleTypingStop);
    socket.on('admin:typing:stop', handleTypingStop);

    return () => {
      typingEvents.forEach(event => {
        socket.off(event, handleTypingStart);
      });
      socket.off('typing:stop', handleTypingStop);
      socket.off('admin:typing:stop', handleTypingStop);
      if (adminTypingTimeout) {
        clearTimeout(adminTypingTimeout);
      }
    };
  }, [socket, user?._id, adminTypingTimeout]);

  // Send user typing indicator
  const sendUserTypingIndicator = useCallback((isTyping) => {
    if (!socket || !isSocketConnected || !user?._id || !conversationId) return;

    const now = Date.now();
    if (isTyping && now - lastTypingEventRef.current < 1000) {
      return;
    }

    lastTypingEventRef.current = now;

    socket.emit('chat:typing', {
      conversationId,
      fromRole: 'buyer',
      toRole: 'admin',
      userId: user._id,
      typing: isTyping,
    });
  }, [socket, isSocketConnected, user?._id, conversationId]);

  // Handle user typing with debounce
  const handleUserTyping = useCallback((text) => {
    setInput(text);

    if (userTypingTimeout) {
      clearTimeout(userTypingTimeout);
    }

    if (text.length > 0) {
      sendUserTypingIndicator(true);

      const timeout = setTimeout(() => {
        sendUserTypingIndicator(false);
      }, 1000);

      setUserTypingTimeout(timeout);
    } else {
      sendUserTypingIndicator(false);
    }
  }, [sendUserTypingIndicator, userTypingTimeout]);

  // Cleanup typing timeouts
  useEffect(() => {
    return () => {
      sendUserTypingIndicator(false);
      if (userTypingTimeout) {
        clearTimeout(userTypingTimeout);
      }
      if (adminTypingTimeout) {
        clearTimeout(adminTypingTimeout);
      }
    };
  }, [sendUserTypingIndicator, userTypingTimeout, adminTypingTimeout]);

  // Fetch conversation
  const fetchConversation = useCallback(async () => {
    if (!token || !user?._id || !backendUrl) return;
    try {
      setLoading(true);
      const res = await axios.get(`${backendUrl}/api/chat/user/conversation`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setMessages(res.data.messages || []);
        setConversationId(res.data.conversationId || res.data._id);
        const convo = res.data.conversation || {};
        const hasStartedChat = (res.data.messages || []).length > 0;
        setPreChatSubmitted(hasStartedChat);
        setPreChatForm((prev) => ({
          name: convo.contactName || user?.name || prev.name,
          email: convo.contactEmail || user?.email || prev.email,
          department: convo.department || prev.department || 'support',
          message: prev.message,
        }));
        setUnread(0);
      }
    } catch (err) {
      console.error('Error fetching conversation:', err);
    } finally {
      setLoading(false);
      setTimeout(scrollToBottom, 100);
    }
  }, [backendUrl, token, user?._id]);

  // Mark messages as read
  const markRead = useCallback(async () => {
    if (!token || !user?._id || !backendUrl) return;
    try {
      await axios.post(`${backendUrl}/api/chat/user/mark-read`, {}, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });
      setUnread(0);
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  }, [backendUrl, token, user?._id]);

  const dedupeMessages = useCallback((prev, message) => {
    if (!message?._id) return prev;
    if (prev.some((m) => String(m._id) === String(message._id))) {
      return prev;
    }
    return [...prev, message];
  }, []);


  const reconcileSentMessage = useCallback((prevMessages, tempId, sentMessage) => {
    const withoutTemp = prevMessages.filter((msg) => String(msg._id) !== String(tempId));
    const hasServerMessage = withoutTemp.some((msg) => String(msg._id) === String(sentMessage?._id));
    if (hasServerMessage) return withoutTemp;
    return [...withoutTemp, { ...sentMessage, status: 'sent' }];
  }, []);

  // Send message
  const sendMessage = useCallback(async () => {
    if (!token || !user?._id || (!input.trim() && files.length === 0) || !backendUrl) return;

    const text = input.trim();
    const tempId = Date.now().toString();

    sendUserTypingIndicator(false);

    const tempMessage = {
      _id: tempId,
      text,
      senderRole: 'user',
      createdAt: new Date().toISOString(),
      isTemp: true,
      status: 'sending',
      attachments: files.map((file) => ({
        originalName: file.name,
        mimetype: file.type,
        size: file.size,
        isTemp: true,
      })),
    };

    setMessages((prev) => [...prev, tempMessage]);
    setInput('');
    setFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';

    try {
      const form = new FormData();
      if (text) form.append('text', text);
      files.forEach((file) => form.append('files', file));

      const res = await axios.post(`${backendUrl}/api/chat/user/send`, form, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        setMessages((prev) => reconcileSentMessage(prev, tempId, res.data.message));
        setTimeout(scrollToBottom, 100);
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setMessages((prev) =>
        prev.map(msg =>
          msg._id === tempId ? { ...msg, status: 'error', error: true } : msg
        )
      );
      setInput(text);
    }
  }, [backendUrl, token, user?._id, input, files, sendUserTypingIndicator, reconcileSentMessage]);

  const startChat = useCallback(async () => {
    if (!token || !user?._id || !backendUrl) return;
    const { name, email, department, message } = preChatForm;
    if (!name.trim() || !email.trim() || !department || !message.trim()) return;

    try {
      const form = new FormData();
      form.append('text', message.trim());
      form.append('department', department);
      form.append('contactName', name.trim());
      form.append('contactEmail', email.trim());

      const res = await axios.post(`${backendUrl}/api/chat/user/send`, form, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        setPreChatSubmitted(true);
        setMessages((prev) => dedupeMessages(prev, res.data.message));
        setConversationId(res.data.message?.conversationId || res.data.conversation?._id || conversationId);
        setPreChatForm((prev) => ({ ...prev, message: '' }));
        setTimeout(scrollToBottom, 120);
      }
    } catch (err) {
      console.error('Error starting chat:', err);
    }
  }, [backendUrl, token, user?._id, preChatForm, dedupeMessages, conversationId]);

  // Listen for new messages
  useEffect(() => {
    if (!socket || !user?._id) return;

    const handleMessage = (payload) => {
      if (!payload?.message) return;

      // Ignore events from other conversations to prevent cross-account leakage.
      if (!conversationId || String(payload.conversationId) !== String(conversationId)) {
        return;
      }

      setMessages((prev) => dedupeMessages(prev, payload.message));
      if (!open) {
        setUnread((u) => u + 1);
      }
      setTimeout(scrollToBottom, 100);
    };

    const handleTyping = ({ fromRole, typing }) => {
      if (fromRole === 'admin') {
        setIsAdminTyping(Boolean(typing));
      }
    };

    socket.on(`chat:new_message_user:${user._id}`, handleMessage);
    socket.on('chat:new_message', handleMessage);
    socket.on('chat:message', handleMessage);
    socket.on('chat:typing', handleTyping);

    return () => {
      socket.off(`chat:new_message_user:${user._id}`, handleMessage);
      socket.off('chat:new_message', handleMessage);
      socket.off('chat:message', handleMessage);
      socket.off('chat:typing', handleTyping);
    };
  }, [socket, user?._id, open, dedupeMessages, conversationId]);

  useEffect(() => {
    if (!socket || !conversationId) return;
    socket.emit('chat:join_conversation', { conversationId });
  }, [socket, conversationId]);

  const getAttachmentUrl = (url = '') => {
    if (!url) return '#';
    if (url.startsWith('http')) return url;
    return `${backendUrl}${url}`;
  };

  // Load conversation when opened
  useEffect(() => {
    if (open && user?._id && token && backendUrl) {
      fetchConversation();
      markRead();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    }
  }, [open, fetchConversation, markRead, user?._id, token, backendUrl]);

  // Auto-scroll
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(scrollToBottom, 50);
    }
  }, [messages]);

  // Format time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Format date for grouping
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    }
  };

  useEffect(() => {
    if (!user) return;
    setPreChatForm((prev) => ({
      ...prev,
      name: prev.name || user?.name || '',
      email: prev.email || user?.email || '',
    }));
  }, [user]);

  if (!user) return null;

  return (
    <div className="font-sans">
      {/* Floating Action Button - Clean White Theme */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        onClick={() => setOpen((o) => !o)}
        className={`fixed z-50 flex items-center justify-center w-14 h-14 text-white rounded-full shadow-lg cursor-pointer bottom-6 right-6 transition-all duration-300 ${open ? 'bg-gray-700 rotate-90' : 'bg-blue-500 hover:bg-blue-600 shadow-lg hover:shadow-xl'
          }`}
        aria-label="Chat"
      >
        {open ? (
          <CloseIcon className="w-6 h-6" />
        ) : (
          <div className="relative">
            <ChatIcon className="w-6 h-6" />
            {unread > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 border-2 border-white rounded-full shadow-sm -top-1 -right-1"
              >
                {unread > 9 ? '9+' : unread}
              </motion.span>
            )}
          </div>
        )}
      </motion.button>

      {/* Chat Panel - Fully Responsive */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { type: "spring", damping: 25 }
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed z-40 overflow-hidden shadow-2xl ${isExpanded
              ? 'inset-0 rounded-none'
              : 'bottom-24 right-6 w-[calc(100%-2rem)] sm:w-[420px] rounded-xl'
              }`}
            style={{
              height: isExpanded ? '100%' : '640px',
              maxHeight: isExpanded ? '100%' : 'calc(100vh - 120px)',
            }}
          >
            {/* Main Chat Container */}
            <div className={`flex flex-col h-full ${themeStyles.panel}`}>

              {/* Header - Clean White */}
              <div className={`${themeStyles.header} px-5 py-4 flex items-center justify-between`}>
                <div className="flex items-center flex-1 min-w-0">
                  {/* Mobile back button when expanded */}
                  {isExpanded && (
                    <button
                      onClick={() => setIsExpanded(false)}
                      className={`p-2 mr-3 rounded-lg ${themeStyles.hoverBg} text-gray-600 transition-colors`}
                    >
                      <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                  )}

                  <div className="flex items-center flex-1 min-w-0 space-x-3">
                    <div className="relative flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 shadow-md rounded-xl bg-gradient-to-br from-blue-500 to-blue-600">
                        <SupportIcon className="w-6 h-6 text-white" />
                      </div>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm ${themeStyles.statusIndicator[connectionStatus]
                        }`}></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-gray-900 truncate">Customer Support</h3>
                      <p className={`text-xs truncate ${connectionStatus === 'connected'
                          ? 'text-green-600'
                          : connectionStatus === 'connecting'
                            ? 'text-yellow-600'
                            : 'text-red-500'
                        }`}>
                        {connectionStatus === 'connected'
                          ? ' Online • Usually replies in minutes'
                          : connectionStatus === 'connecting'
                            ? ' Connecting...'
                            : ' Offline • Leave a message'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center ml-3 space-x-1">
                  {/* Expand/Collapse button - visible on mobile */}
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className={`p-2 rounded-lg ${themeStyles.hoverBg} text-gray-500 transition-colors lg:hidden`}
                  >
                    {isExpanded ? (
                      <MinimizeIcon className="w-4 h-4" />
                    ) : (
                      <MaximizeIcon className="w-4 h-4" />
                    )}
                  </button>

                  {/* Close button */}
                  <button
                    onClick={() => setOpen(false)}
                    className={`p-2 rounded-lg ${themeStyles.hoverBg} text-gray-500 transition-colors`}
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className={`flex-1 overflow-hidden ${themeStyles.container}`}>
                <div className="h-full overflow-y-auto">
                  <div className="px-5 py-4">
                    {shouldShowPreChatForm && (
                      <div className="max-w-md p-4 mx-auto my-2 border border-gray-200 shadow-sm bg-gray-50 rounded-2xl">
                        <h4 className="text-lg font-semibold text-gray-900">Welcome to our LiveChat!</h4>
                        <p className="mt-1 mb-4 text-sm text-gray-600">
                          Please fill in the form below before starting the chat.
                          <br />
                          You are currently logged in dashboard.
                        </p>
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={preChatForm.name}
                            onChange={(e) => setPreChatForm((prev) => ({ ...prev, name: e.target.value }))}
                            placeholder="Name"
                            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          />
                          <input
                            type="email"
                            value={preChatForm.email}
                            onChange={(e) => setPreChatForm((prev) => ({ ...prev, email: e.target.value }))}
                            placeholder="Email"
                            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          />
                          <select
                            value={preChatForm.department}
                            onChange={(e) => setPreChatForm((prev) => ({ ...prev, department: e.target.value }))}
                            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          >
                            <option value="support">Support</option>
                            <option value="finance">Finance</option>
                          </select>
                          <textarea
                            rows={4}
                            value={preChatForm.message}
                            onChange={(e) => setPreChatForm((prev) => ({ ...prev, message: e.target.value }))}
                            placeholder="Your message"
                            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none resize-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={startChat}
                            disabled={!preChatForm.name.trim() || !preChatForm.email.trim() || !preChatForm.message.trim()}
                            className="w-full px-4 py-2 text-sm font-medium text-white transition-all bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Start Chat
                          </button>
                        </div>
                      </div>
                    )}

                    {!shouldShowPreChatForm && (
                      <>
                        {/* Loading State */}
                        {loading && (
                          <div className="flex items-center justify-center py-16">
                            <div className="flex space-x-2">
                              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                          </div>
                        )}

                        {/* Empty State */}
                        {!loading && messages.length === 0 && (
                          <div className="py-16 text-center">
                            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-5 shadow-inner rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100">
                              <ChatIcon className="w-10 h-10 text-blue-500" />
                            </div>
                            <h4 className="mb-2 text-xl font-semibold text-gray-900">
                              Welcome to Support
                            </h4>
                            <p className="max-w-xs mx-auto text-sm leading-relaxed text-gray-500">
                              We're here to help! Send us a message and we'll respond as soon as possible.
                            </p>
                            <div className="flex flex-wrap justify-center gap-2 mt-6">
                              <span className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">⚡ Quick replies</span>
                              <span className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">🛡️ 24/7 Support</span>
                              <span className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">🔒 Secure</span>
                            </div>
                          </div>
                        )}

                        {/* Message Groups */}
                        {messages.reduce((acc, message, index) => {
                          const date = formatDate(message.createdAt);
                          const prevDate = index > 0 ? formatDate(messages[index - 1].createdAt) : null;

                          if (date !== prevDate) {
                            acc.push(
                              <div key={`date-${date}`} className="flex justify-center my-5">
                                <div className={`px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-500 border ${themeStyles.border}`}>
                                  {date}
                                </div>
                              </div>
                            );
                          }

                          const fromUser = message.senderRole === 'user';
                          const isTemp = message.isTemp || message.status === 'sending';
                          const hasError = message.error || message.status === 'error';

                          const getStatusIcon = () => {
                            if (hasError) return null;
                            if (isTemp) return <ClockIcon className="w-3 h-3 ml-1 opacity-70" />;
                            if (message.status === 'sent') return <CheckIcon className="w-3 h-3 ml-1 opacity-70" />;
                            if (message.status === 'read') return <DoubleCheckIcon className="w-3 h-3 ml-1 opacity-70" />;
                            return null;
                          };

                          acc.push(
                            <motion.div
                              key={message._id || message.tempId}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2 }}
                              className={`flex mb-4 ${fromUser ? 'justify-end' : 'justify-start'}`}
                            >
                              <div className={`max-w-[85%] sm:max-w-[75%] ${fromUser ? 'items-end' : 'items-start'}`}>
                                {/* Sender label */}
                                {!fromUser && (
                                  <div className="flex items-center mb-1.5 ml-1">
                                    <SupportIcon className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                                    <span className="text-xs font-medium text-gray-600">Support Agent</span>
                                  </div>
                                )}

                                <div className={`flex ${fromUser ? 'flex-row-reverse' : 'flex-row'} items-end`}>
                                  {/* Avatar */}
                                  <div className={`flex-shrink-0 ${fromUser ? 'ml-2' : 'mr-2'}`}>
                                    <div className={`flex items-center justify-center w-8 h-8 text-sm font-medium rounded-xl shadow-sm ${fromUser
                                      ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white'
                                      : 'bg-gradient-to-br from-gray-200 to-gray-300 text-gray-700'
                                      }`}>
                                      {fromUser ? <UserIcon className="w-4 h-4" /> : 'S'}
                                    </div>
                                  </div>

                                  {/* Message bubble */}
                                  <div className={`rounded-2xl px-4 py-2.5 max-w-full ${fromUser
                                    ? `${themeStyles.bubbleUser} rounded-tr-sm`
                                    : `${themeStyles.bubbleAdmin} rounded-tl-sm`
                                    } ${hasError ? 'border border-red-300' : ''}`}>
                                    {!!message.text && (
                                      <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{message.text}</p>
                                    )}
                                    {(message.attachments || []).map((attachment, idx) => (
                                      <a
                                        key={`${attachment.url || attachment.originalName}-${attachment.size || 0}-${idx}`}
                                        href={attachment.isTemp ? '#' : getAttachmentUrl(attachment.url)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={`block text-xs underline mt-1 ${attachment.isTemp ? 'opacity-70 pointer-events-none' : ''}`}
                                      >
                                        📎 {attachment.originalName}
                                      </a>
                                    ))}
                                    <div className={`flex items-center justify-end mt-1 space-x-1 text-[10px] ${fromUser ? 'text-white/70' : 'text-gray-400'
                                      }`}>
                                      <span>{formatTime(message.createdAt)}</span>
                                      {getStatusIcon()}
                                      {hasError && (
                                        <span className="ml-1 text-xs text-red-500">Failed</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          );

                          return acc;
                        }, [])}

                        {/* Typing Indicator */}
                        <AnimatePresence>
                          {isAdminTyping && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="flex mb-4"
                            >
                              <div className="max-w-[75%]">
                                <div className="flex items-center mb-1.5 ml-1">
                                  <SupportIcon className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                                  <span className="text-xs font-medium text-gray-600">Support Agent</span>
                                </div>
                                <div className="flex flex-row items-end">
                                  <div className="flex-shrink-0 mr-2">
                                    <div className="flex items-center justify-center w-8 h-8 text-sm font-medium text-gray-700 bg-gray-200 shadow-sm rounded-xl">
                                      S
                                    </div>
                                  </div>
                                  <div className={`rounded-2xl rounded-tl-sm px-5 py-3 bg-gray-100 text-gray-600 border ${themeStyles.border}`}>
                                    <div className="flex space-x-1.5">
                                      <div className="w-2 h-2 bg-gray-500 rounded-full opacity-60 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                      <div className="w-2 h-2 bg-gray-500 rounded-full opacity-60 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                      <div className="w-2 h-2 bg-gray-500 rounded-full opacity-60 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div ref={listEndRef} />
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Input Area - Clean White */}
              {!shouldShowPreChatForm && (
                <div className={`p-4 border-t ${themeStyles.border}`}>
                  {/* Offline Warning */}
                  {connectionStatus !== 'connected' && (
                    <div className={`mb-3 px-4 py-2.5 text-sm rounded-xl ${themeStyles.warning}`}>
                      <div className="flex items-center">
                        <ClockIcon className="flex-shrink-0 w-4 h-4 mr-2" />
                        <span>You're offline. Your message will be sent when connection is restored.</span>
                      </div>
                    </div>
                  )}

                  {/* Input Row */}
                  <div className="flex items-end space-x-2">
                    {/* Attachment Button */}
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className={`hidden sm:flex items-center justify-center p-2.5 rounded-xl transition-all duration-200 ${themeStyles.buttonSecondary} hover:shadow-sm`}
                      title="Attach file"
                    >
                      <AttachmentIcon className="w-4.5 h-4.5" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => setFiles(Array.from(e.target.files || []))}
                    />

                    {/* Text Input */}
                    <div className="flex-1">
                      <textarea
                        ref={inputRef}
                        value={input}
                        onChange={(e) => handleUserTyping(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && (input.trim() || files.length > 0)) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                        rows={1}
                        className={`w-full px-4 py-2.5 text-sm rounded-xl resize-none outline-none transition-all bg-white text-gray-800 placeholder-gray-400 border ${themeStyles.inputBorder} focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20`}
                        placeholder="Type your message..."
                        disabled={loading}
                        style={{
                          minHeight: '46px',
                          maxHeight: '120px'
                        }}
                      />
                    </div>

                    {/* Send Button */}
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={sendMessage}
                      disabled={(!input.trim() && files.length === 0) || loading}
                      className={`p-2.5 rounded-xl transition-all duration-200 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg ${(!input.trim() && files.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      title="Send message"
                    >
                      <SendIcon className="w-4.5 h-4.5" />
                    </motion.button>
                  </div>

                  {/* File attachments preview */}
                  {files.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {files.map((file, idx) => (
                        <div key={`${file.name}-${file.size}-${idx}`} className="flex items-center justify-between px-3 py-2 text-xs rounded-lg bg-gray-50">
                          <span className="text-gray-600 truncate">📎 {file.name}</span>
                          <button
                            onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
                            className="text-gray-400 transition-colors hover:text-red-500"
                          >
                            <CloseIcon className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Footer Text */}
                  <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
                    <span>Powered by <span className="font-medium text-gray-500">Mondal Export Zone</span></span>
                    <span className="hidden sm:inline">🔒 Secured with SSL</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global styles for animations */}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .animate-bounce {
          animation: bounce 1s ease-in-out infinite;
        }
        
        /* Custom scrollbar */
        .overflow-y-auto::-webkit-scrollbar {
          width: 5px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 10px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </div>
  );
};

export default ChatWidget;