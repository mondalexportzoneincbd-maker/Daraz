// components/ChatWidget.jsx
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { getSocket } from '../hooks/useSocket';
import { ShopContext } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';

// ── SVG Icons ──────────────────────────────────────────────────────────────────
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

// ── Constants ──────────────────────────────────────────────────────────────────
const STATUS = {
  CONNECTED: 'connected',
  CONNECTING: 'connecting',
  DISCONNECTED: 'disconnected'
};

// ── Main Component ────────────────────────────────────────────────────────────
const ChatWidget = () => {
  const { user, token, backendUrl } = useContext(ShopContext);

  // State
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const [conversationId, setConversationId] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(STATUS.DISCONNECTED);
  const [isAdminTyping, setIsAdminTyping] = useState(false);
  const [userTypingTimeout, setUserTypingTimeout] = useState(null);
  const [adminTypingTimeout, setAdminTypingTimeout] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [preChatSubmitted, setPreChatSubmitted] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);
  const [preChatForm, setPreChatForm] = useState({
    name: '',
    email: '',
    department: 'support',
    message: '',
  });

  // Refs
  const listEndRef = useRef(null);
  const lastTypingEventRef = useRef(0);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const callPeerRef = useRef(null);
  const callStreamRef = useRef(null);

  const answerCall = async (accepted) => {
    if (!incomingCall) return;
    if (!accepted) {
      socket?.emit('call:answer', { callId: incomingCall.callId, accepted: false });
      return setIncomingCall(null);
    }
    try {
      callStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true, video: incomingCall.callType === 'video' });
      setIncomingCall((current) => current ? { ...current, accepted: true } : current);
      // Let React install the signalling listener with the accepted call state first.
      setTimeout(() => socket?.emit('call:answer', { callId: incomingCall.callId, accepted: true }), 50);
    } catch {
      socket?.emit('call:end', { callId: incomingCall.callId });
      setIncomingCall(null);
    }
  };

  const endCall = () => {
    if (incomingCall?.callId) socket?.emit('call:end', { callId: incomingCall.callId });
    callPeerRef.current?.close();
    callPeerRef.current = null;
    callStreamRef.current?.getTracks().forEach((track) => track.stop());
    callStreamRef.current = null;
    setIncomingCall(null);
  };

  // ── Socket ──────────────────────────────────────────────────────────────────
  const socket = useMemo(() => {
    if (token && backendUrl) {
      return getSocket(token, backendUrl);
    }
    return null;
  }, [token, backendUrl]);

  // ── Helper Functions ──────────────────────────────────────────────────────
  const scrollToBottom = () => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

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

  const getAttachmentUrl = (url = '') => {
    if (!url) return '#';
    if (url.startsWith('http')) return url;
    return `${backendUrl}${url}`;
  };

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

  // ── Socket Events ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) {
      setIsSocketConnected(false);
      setConnectionStatus(STATUS.DISCONNECTED);
      return;
    }

    const handleConnect = () => {
      setIsSocketConnected(true);
      setConnectionStatus(STATUS.CONNECTED);
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
      setConnectionStatus(STATUS.DISCONNECTED);
    };

    const handleConnecting = () => {
      setConnectionStatus(STATUS.CONNECTING);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connecting', handleConnecting);

    setIsSocketConnected(socket.connected);
    setConnectionStatus(socket.connected ? STATUS.CONNECTED : STATUS.DISCONNECTED);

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

  // ── Typing Indicators ─────────────────────────────────────────────────────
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

  // ── Message Handling ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket || !user?._id) return;

    const handleMessage = (payload) => {
      if (!payload?.message) return;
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
    const handleIncomingCall = (call) => setIncomingCall(call);
    const handleCallEnded = ({ callId }) => {
      if (incomingCall?.callId === callId) endCall();
    };
    const handleCallSignal = async ({ callId, signal }) => {
      if (incomingCall?.callId !== callId || !incomingCall.accepted) return;
      if (!callPeerRef.current && signal.description?.type === 'offer') {
        const peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        peer.onicecandidate = ({ candidate }) => candidate && socket.emit('call:signal', { callId, signal: { candidate } });
        callStreamRef.current?.getTracks().forEach((track) => peer.addTrack(track, callStreamRef.current));
        callPeerRef.current = peer;
      }
      const peer = callPeerRef.current;
      if (!peer) return;
      if (signal.description) {
        await peer.setRemoteDescription(signal.description);
        if (signal.description.type === 'offer') {
          const answer = await peer.createAnswer();
          await peer.setLocalDescription(answer);
          socket.emit('call:signal', { callId, signal: { description: peer.localDescription } });
        }
      }
      if (signal.candidate) await peer.addIceCandidate(signal.candidate);
    };
    socket.on('call:incoming', handleIncomingCall);
    socket.on('call:ended', handleCallEnded);
    socket.on('call:signal', handleCallSignal);

    return () => {
      socket.off(`chat:new_message_user:${user._id}`, handleMessage);
      socket.off('chat:new_message', handleMessage);
      socket.off('chat:message', handleMessage);
      socket.off('chat:typing', handleTyping);
      socket.off('call:incoming', handleIncomingCall);
      socket.off('call:ended', handleCallEnded);
      socket.off('call:signal', handleCallSignal);
    };
  }, [socket, user?._id, open, dedupeMessages, conversationId, incomingCall]);

  // ── API Calls ─────────────────────────────────────────────────────────────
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

  // ── Effects ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket || !conversationId) return;
    socket.emit('chat:join_conversation', { conversationId });
  }, [socket, conversationId]);

  useEffect(() => {
    if (open && user?._id && token && backendUrl) {
      fetchConversation();
      markRead();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    }
  }, [open, fetchConversation, markRead, user?._id, token, backendUrl]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(scrollToBottom, 50);
    }
  }, [messages]);

  useEffect(() => {
    if (!user) return;
    setPreChatForm((prev) => ({
      ...prev,
      name: prev.name || user?.name || '',
      email: prev.email || user?.email || '',
    }));
  }, [user]);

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

  // ── Render Helpers ────────────────────────────────────────────────────────
  const getStatusIcon = (message) => {
    const isTemp = message.isTemp || message.status === 'sending';
    const hasError = message.error || message.status === 'error';

    if (hasError) return null;
    if (isTemp) return <ClockIcon className="w-3 h-3 ml-1 opacity-70" />;
    if (message.status === 'sent') return <CheckIcon className="w-3 h-3 ml-1 opacity-70" />;
    if (message.status === 'read') return <DoubleCheckIcon className="w-3 h-3 ml-1 opacity-70" />;
    return null;
  };

  const getStatusText = () => {
    if (connectionStatus === STATUS.CONNECTED) return 'Online • Usually replies in minutes';
    if (connectionStatus === STATUS.CONNECTING) return 'Connecting...';
    return 'Offline • Leave a message';
  };

  const getStatusColor = () => {
    if (connectionStatus === STATUS.CONNECTED) return 'text-green-600';
    if (connectionStatus === STATUS.CONNECTING) return 'text-yellow-600';
    return 'text-red-500';
  };

  const shouldShowPreChatForm = open && !loading && !preChatSubmitted && messages.length === 0;

  if (!user) return null;

  // ── Main Render ───────────────────────────────────────────────────────────
  return (
    <div className="font-sans">
      <AnimatePresence>
        {incomingCall && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed z-[60] bottom-6 left-6 w-[calc(100%-3rem)] max-w-sm rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/10">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Incoming {incomingCall.callType} call</p>
            <h2 className="mt-1 text-lg font-semibold text-gray-900">Support is calling</h2>
            <p className="mt-1 text-sm text-gray-500">Accept to join the call, or decline to continue chatting.</p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => answerCall(false)} className="flex-1 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100">Decline</button>
              {incomingCall.accepted ? <button onClick={endCall} className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">End call</button> : <button onClick={() => answerCall(true)} className="flex-1 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700">Accept</button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        onClick={() => setOpen((o) => !o)}
        className={`fixed z-50 flex items-center justify-center w-14 h-14 text-white rounded-full shadow-lg cursor-pointer bottom-6 right-6 transition-all duration-300 ${open ? 'bg-gray-700 rotate-90' : 'bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl'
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
                className="absolute flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 border-2 border-white rounded-full -top-1 -right-1"
              >
                {unread > 9 ? '9+' : unread}
              </motion.span>
            )}
          </div>
        )}
      </motion.button>

      {/* Chat Panel */}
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
            className={`fixed z-40 overflow-hidden bg-white shadow-2xl ${isExpanded
                ? 'inset-0 rounded-none'
                : 'bottom-24 right-6 w-[calc(100%-2rem)] sm:w-[380px] rounded-lg'
              }`}
            style={{
              height: isExpanded ? '100%' : '600px',
              maxHeight: isExpanded ? '100%' : 'calc(100vh - 120px)',
            }}
          >
            <div className="flex flex-col h-full">

              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-white">
                <div className="flex items-center flex-1 min-w-0">
                  {isExpanded && (
                    <button
                      onClick={() => setIsExpanded(false)}
                      className="p-1.5 mr-2 rounded hover:bg-gray-100 text-gray-600 transition-colors"
                    >
                      <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                  )}

                  <div className="flex items-center flex-1 min-w-0 space-x-3">
                    <div className="relative flex-shrink-0">
                      <div className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg">
                        <SupportIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${connectionStatus === STATUS.CONNECTED ? 'bg-green-500' :
                          connectionStatus === STATUS.CONNECTING ? 'bg-yellow-500' : 'bg-gray-300'
                        }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">Support</h3>
                      <p className={`text-xs truncate ${getStatusColor()}`}>
                        {getStatusText()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center ml-2 space-x-1">
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-1.5 rounded hover:bg-gray-100 text-gray-500 transition-colors lg:hidden"
                  >
                    {isExpanded ? <MinimizeIcon className="w-4 h-4" /> : <MaximizeIcon className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setOpen(false)}
                    className="p-1.5 rounded hover:bg-gray-100 text-gray-500 transition-colors"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-hidden bg-gray-50">
                <div className="h-full px-4 py-3 overflow-y-auto">
                  {shouldShowPreChatForm ? (
                    <div className="max-w-md p-4 mx-auto my-2 bg-white border border-gray-200 rounded-lg shadow-sm">
                      <h4 className="text-base font-semibold text-gray-900">Start a Chat</h4>
                      <p className="mt-1 mb-3 text-sm text-gray-600">
                        Fill in the form below to begin.
                      </p>
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={preChatForm.name}
                          onChange={(e) => setPreChatForm((prev) => ({ ...prev, name: e.target.value }))}
                          placeholder="Name"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <input
                          type="email"
                          value={preChatForm.email}
                          onChange={(e) => setPreChatForm((prev) => ({ ...prev, email: e.target.value }))}
                          placeholder="Email"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <select
                          value={preChatForm.department}
                          onChange={(e) => setPreChatForm((prev) => ({ ...prev, department: e.target.value }))}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="support">Support</option>
                          <option value="finance">Finance</option>
                        </select>
                        <textarea
                          rows={3}
                          value={preChatForm.message}
                          onChange={(e) => setPreChatForm((prev) => ({ ...prev, message: e.target.value }))}
                          placeholder="Your message"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none resize-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={startChat}
                          disabled={!preChatForm.name.trim() || !preChatForm.email.trim() || !preChatForm.message.trim()}
                          className="w-full px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Start Chat
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {loading && (
                        <div className="flex items-center justify-center py-12">
                          <div className="flex space-x-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      )}

                      {!loading && messages.length === 0 && (
                        <div className="py-12 text-center">
                          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-lg bg-blue-50">
                            <ChatIcon className="w-8 h-8 text-blue-500" />
                          </div>
                          <h4 className="text-base font-semibold text-gray-900">Welcome to Support</h4>
                          <p className="max-w-xs mx-auto mt-1 text-sm text-gray-500">
                            Send us a message and we'll respond as soon as possible.
                          </p>
                        </div>
                      )}

                      {/* Messages */}
                      {messages.reduce((acc, message, index) => {
                        const date = formatDate(message.createdAt);
                        const prevDate = index > 0 ? formatDate(messages[index - 1].createdAt) : null;

                        if (date !== prevDate) {
                          acc.push(
                            <div key={`date-${date}`} className="flex justify-center my-4">
                              <span className="px-3 py-1 text-xs font-medium text-gray-500 bg-gray-100 rounded-full">
                                {date}
                              </span>
                            </div>
                          );
                        }

                        const fromUser = message.senderRole === 'user';
                        const isTemp = message.isTemp || message.status === 'sending';
                        const hasError = message.error || message.status === 'error';

                        acc.push(
                          <motion.div
                            key={message._id || message.tempId}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.15 }}
                            className={`flex mb-3 ${fromUser ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-[80%] ${fromUser ? 'items-end' : 'items-start'}`}>
                              {!fromUser && (
                                <div className="flex items-center mb-1 ml-1">
                                  <SupportIcon className="w-3 h-3 mr-1 text-gray-500" />
                                  <span className="text-xs font-medium text-gray-600">Support</span>
                                </div>
                              )}
                              <div className={`flex ${fromUser ? 'flex-row-reverse' : 'flex-row'} items-end`}>
                                <div className={`flex-shrink-0 ${fromUser ? 'ml-2' : 'mr-2'}`}>
                                  <div className={`flex items-center justify-center w-7 h-7 text-xs font-medium rounded-lg ${fromUser
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-gray-200 text-gray-700'
                                    }`}>
                                    {fromUser ? <UserIcon className="w-3.5 h-3.5" /> : 'S'}
                                  </div>
                                </div>
                                <div className={`rounded-lg px-3.5 py-2 max-w-full ${fromUser
                                    ? 'bg-blue-600 text-white rounded-tr-sm'
                                    : 'bg-white text-gray-800 border border-gray-200 rounded-tl-sm'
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
                                      className={`block text-xs underline mt-1 ${attachment.isTemp ? 'opacity-70 pointer-events-none' : ''
                                        } ${fromUser ? 'text-white/80' : 'text-blue-600'}`}
                                    >
                                      📎 {attachment.originalName}
                                    </a>
                                  ))}
                                  <div className={`flex items-center justify-end mt-1 space-x-1 text-[10px] ${fromUser ? 'text-white/60' : 'text-gray-400'
                                    }`}>
                                    <span>{formatTime(message.createdAt)}</span>
                                    {getStatusIcon(message)}
                                    {hasError && <span className="ml-1 text-red-500">Failed</span>}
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
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            className="flex mb-3"
                          >
                            <div className="max-w-[80%]">
                              <div className="flex items-center mb-1 ml-1">
                                <SupportIcon className="w-3 h-3 mr-1 text-gray-500" />
                                <span className="text-xs font-medium text-gray-600">Support</span>
                              </div>
                              <div className="flex items-end">
                                <div className="flex-shrink-0 mr-2">
                                  <div className="flex items-center justify-center text-xs font-medium text-gray-700 bg-gray-200 rounded-lg w-7 h-7">S</div>
                                </div>
                                <div className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg rounded-tl-sm">
                                  <div className="flex space-x-1">
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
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

              {/* Input Area */}
              {!shouldShowPreChatForm && (
                <div className="p-3 bg-white border-t border-gray-200">
                  {connectionStatus !== STATUS.CONNECTED && (
                    <div className="px-3 py-2 mb-2 text-sm text-yellow-800 border border-yellow-200 rounded-lg bg-yellow-50">
                      <div className="flex items-center">
                        <ClockIcon className="flex-shrink-0 w-4 h-4 mr-2" />
                        <span>Offline. Message will be sent when reconnected.</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-end space-x-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="items-center justify-center hidden p-2 transition-colors border border-gray-300 rounded-lg sm:flex hover:bg-gray-50"
                      title="Attach file"
                    >
                      <AttachmentIcon className="w-4 h-4 text-gray-600" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => setFiles(Array.from(e.target.files || []))}
                    />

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
                        className="w-full px-3 py-2 text-sm transition-colors border border-gray-300 rounded-lg outline-none resize-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Type a message..."
                        disabled={loading}
                        style={{
                          minHeight: '42px',
                          maxHeight: '100px'
                        }}
                      />
                    </div>

                    <button
                      onClick={sendMessage}
                      disabled={(!input.trim() && files.length === 0) || loading}
                      className={`p-2 rounded-lg transition-colors ${(!input.trim() && files.length === 0) || loading
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      title="Send message"
                    >
                      <SendIcon className="w-4 h-4" />
                    </button>
                  </div>

                  {files.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {files.map((file, idx) => (
                        <div key={`${file.name}-${file.size}-${idx}`} className="flex items-center justify-between px-2.5 py-1.5 text-xs bg-gray-50 rounded-lg">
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

                  <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                    <span>Support Center</span>
                    <span className="hidden sm:inline">🔒 Secure</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-bounce {
          animation: bounce 0.8s ease-in-out infinite;
        }
        
        .overflow-y-auto::-webkit-scrollbar {
          width: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </div>
  );
};

export default ChatWidget;
