import { useEffect, useMemo, useRef, useState } from 'react';
import axios from '../utils/axiosConfig';
import { motion, AnimatePresence } from 'framer-motion';
import io from 'socket.io-client';
import { BACKEND_URL } from '../constants/appConstants';
import { toast } from 'react-toastify';
import {
  Send,
  Paperclip,
  Image,
  File,
  X,
  Smile,
  MoreVertical,
  Phone,
  Video,
  Search,
  User,
  Store,
  Clock,
  CheckCheck,
  Check,
  ChevronLeft,
  Users,
  MessageCircle,
  Shield,
  Pin,
  Trash2,
  Reply,
  Copy,
  AlertCircle,
  RefreshCw,
  Menu
} from 'lucide-react';

const Chat = () => {
  const socket = useMemo(() => io(BACKEND_URL, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
    auth: { token: localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken') || '' },
  }), []);
  const [tab, setTab] = useState('buyer');
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [activeBuyerId, setActiveBuyerId] = useState(null);
  const [activeSellerId, setActiveSellerId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [files, setFiles] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingMap, setTypingMap] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [isMobile, setIsMobile] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [onlineStatus, setOnlineStatus] = useState({});
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [pinnedMessages, setPinnedMessages] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [outgoingCall, setOutgoingCall] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);

  const startCall = async (callType) => {
    if (tab !== 'buyer' || !activeBuyerId || outgoingCall) return;
    try {
      localStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true, video: callType === 'video' });
    } catch {
      toast.error('Camera or microphone permission is required to call.');
      return;
    }
    socket.emit('call:start', { recipientId: activeBuyerId, callType }, (result) => {
      if (!result?.ok) localStreamRef.current?.getTracks().forEach((track) => track.stop());
      if (!result?.ok) return toast.error(result?.error || 'Unable to start the call.');
      setOutgoingCall({ callId: result.callId, callType, status: 'Ringing' });
    });
  };

  const endCall = (notify = true) => {
    if (notify && outgoingCall?.callId) socket.emit('call:end', { callId: outgoingCall.callId });
    peerRef.current?.close();
    peerRef.current = null;
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    setOutgoingCall(null);
  };

  const axiosCfg = useMemo(() => ({ withCredentials: true }), []);

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // On mobile, show sidebar by default when no conversation is selected
      if (mobile && !activeConversationId) {
        setShowSidebar(true);
      } else if (!mobile) {
        setShowSidebar(true);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [activeConversationId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    if (loadingConversations) return;
    setLoadingConversations(true);
    try {
      const url = tab === 'buyer'
        ? '/api/chat/admin/conversations'
        : '/api/chat/admin/seller/conversations';
      const res = await axios.get(`${BACKEND_URL}${url}`, axiosCfg);
      setConversations(res.data.conversations || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast.error('Failed to load conversations');
    } finally {
      setLoadingConversations(false);
    }
  };

  const openConversation = async (conv) => {
    const conversationId = conv._id;
    const buyerId = conv.userId?._id || conv.userId || null;
    const sellerId = conv.sellerUserId?._id || conv.sellerUserId || null;

    setActiveConversationId(conversationId);
    setActiveBuyerId(buyerId);
    setActiveSellerId(sellerId);

    // On mobile, hide sidebar when opening a conversation
    if (isMobile) {
      setShowSidebar(false);
    }

    try {
      const url = tab === 'buyer'
        ? `/api/chat/admin/conversation/by-id/${conversationId}/messages`
        : `/api/chat/admin/seller/conversation/${conversationId}/messages`;
      const res = await axios.get(`${BACKEND_URL}${url}`, axiosCfg);
      setMessages(res.data.messages || []);

      const roomId = res.data.conversationId || conversationId;
      socket.emit('chat:join', { role: 'admin' });
      socket.emit('chat:join_conversation', { conversationId: roomId });
    } catch (error) {
      console.error('Error opening conversation:', error);
      toast.error('Failed to load messages');
    }
  };

  const goBackToConversations = () => {
    setShowSidebar(true);
    // Optional: Clear active conversation if needed
    // setActiveConversationId(null);
  };

  const sendMessage = async () => {
    const hasText = input.trim().length > 0;
    if (!activeConversationId || (!hasText && files.length === 0) || sendingMessage) return;

    setSendingMessage(true);
    const tempId = Date.now().toString();
    const textToSend = input.trim();
    const filesToSend = [...files];

    const tempMessage = {
      _id: tempId,
      text: textToSend,
      senderRole: 'admin',
      createdAt: new Date().toISOString(),
      isTemp: true,
      status: 'sending',
      attachments: filesToSend.map(file => ({
        originalName: file.name,
        mimetype: file.type,
        size: file.size,
        isTemp: true
      }))
    };

    setMessages(prev => [...prev, tempMessage]);
    setInput('');
    setFiles([]);
    const replyToMessage = replyingTo;
    setReplyingTo(null);

    try {
      const form = new FormData();
      if (textToSend) form.append('text', textToSend);
      filesToSend.forEach((f) => form.append('files', f));
      if (replyToMessage) form.append('replyTo', replyToMessage._id);

      const url = tab === 'buyer'
        ? `/api/chat/admin/conversation/${activeConversationId}/send`
        : `/api/chat/admin/seller/conversation/${activeConversationId}/send`;

      const res = await axios.post(`${BACKEND_URL}${url}`, form, {
        ...axiosCfg,
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setMessages((prev) => reconcileSentMessage(prev, tempId, res.data.message));
        await fetchConversations();
        scrollToBottom();
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages((prev) =>
        prev.map(msg => msg._id === tempId ? { ...msg, status: 'error', error: true } : msg)
      );
      toast.error('Failed to send message');
      if (textToSend) setInput(textToSend);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const emitTyping = (typing) => {
    if (!activeConversationId) return;
    socket.emit('chat:typing', {
      conversationId: activeConversationId,
      fromRole: 'admin',
      toRole: tab === 'buyer' ? 'buyer' : 'seller',
      typing,
    });
  };

  const handleTyping = (value) => {
    setInput(value);
    if (!isTyping && value.trim()) {
      setIsTyping(true);
      emitTyping(true);
    }
    if (isTyping && !value.trim()) {
      setIsTyping(false);
      emitTyping(false);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        emitTyping(false);
      }
    }, 2000);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (mimetype) => {
    if (mimetype?.startsWith('image/')) return <Image size={16} />;
    return <File size={16} />;
  };

  const getStatusIcon = (message) => {
    if (message.error) return <AlertCircle size={12} className="text-red-500" />;
    if (message.status === 'sending') return <Clock size={12} className="text-gray-400 animate-pulse" />;
    if (message.status === 'sent') return <Check size={12} className="text-gray-400" />;
    if (message.status === 'delivered') return <CheckCheck size={12} className="text-gray-400" />;
    if (message.status === 'read') return <CheckCheck size={12} className="text-blue-500" />;
    return null;
  };

  const getAttachmentUrl = (url) => {
    if (!url) return '#';
    if (url.startsWith('http')) return url;
    return `${BACKEND_URL}${url}`;
  };

  const deleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await axios.delete(`${BACKEND_URL}/api/chat/admin/message/${messageId}`, axiosCfg);
      setMessages(prev => prev.filter(m => m._id !== messageId));
      toast.success('Message deleted');
    } catch (error) {
      toast.error('Failed to delete message');
    }
  };

  const pinMessage = (message) => {
    setPinnedMessages(prev => {
      const isPinned = prev.some(m => m._id === message._id);
      if (isPinned) {
        toast.success('Message unpinned');
        return prev.filter(m => m._id !== message._id);
      }
      toast.success('Message pinned');
      return [message, ...prev].slice(0, 3);
    });
  };

  const copyMessage = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const reconcileSentMessage = (prevMessages, tempId, sentMessage) => {
    const withoutTemp = prevMessages.filter((msg) => String(msg._id) !== String(tempId));
    const hasServerMessage = withoutTemp.some((msg) => String(msg._id) === String(sentMessage?._id));
    if (hasServerMessage) return withoutTemp;
    return [...withoutTemp, { ...sentMessage, status: 'sent' }];
  };

  useEffect(() => {
    fetchConversations();
  }, [tab]);

  useEffect(() => {
    socket.emit('chat:join', { role: 'admin' });
    return () => socket.disconnect();
  }, [socket]);

  useEffect(() => {
    const onNewMessage = ({ message, conversationId }) => {
      if (!message) return;

      const isCurrent = activeConversationId && String(conversationId) === String(activeConversationId);
      if (isCurrent) {
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(message._id))) return prev;
          return [...prev, message];
        });
        scrollToBottom();
      }
      fetchConversations();
    };

    const onTyping = ({ conversationId, fromRole, typing }) => {
      if (fromRole === 'admin') return;
      if (!conversationId || String(conversationId) !== String(activeConversationId)) return;
      setTypingMap((prev) => ({ ...prev, [conversationId]: Boolean(typing) }));
    };

    const onStatusChange = ({ userId, status }) => {
      setOnlineStatus(prev => ({ ...prev, [userId]: status }));
    };
    const onCallAnswered = async ({ callId, accepted }) => {
      if (outgoingCall?.callId !== callId) return;
      if (!accepted) {
        toast.info('The user declined the call.');
        endCall(false);
      } else {
        const peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        peer.onicecandidate = ({ candidate }) => candidate && socket.emit('call:signal', { callId, signal: { candidate } });
        localStreamRef.current?.getTracks().forEach((track) => peer.addTrack(track, localStreamRef.current));
        peerRef.current = peer;
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);
        socket.emit('call:signal', { callId, signal: { description: peer.localDescription } });
        setOutgoingCall((current) => current ? { ...current, status: 'Connected' } : current);
      }
    };
    const onCallSignal = async ({ callId, signal }) => {
      if (outgoingCall?.callId !== callId || !peerRef.current) return;
      if (signal.description) await peerRef.current.setRemoteDescription(signal.description);
      if (signal.candidate) await peerRef.current.addIceCandidate(signal.candidate);
    };
    const onCallEnded = ({ callId }) => {
      if (outgoingCall?.callId === callId) endCall(false);
    };

    socket.on('chat:new_message_admin', onNewMessage);
    socket.on('chat:new_message_admin_seller', onNewMessage);
    socket.on('chat:message', onNewMessage);
    socket.on('chat:typing', onTyping);
    socket.on('user:status', onStatusChange);
    socket.on('call:answered', onCallAnswered);
    socket.on('call:ended', onCallEnded);
    socket.on('call:signal', onCallSignal);

    return () => {
      socket.off('chat:new_message_admin', onNewMessage);
      socket.off('chat:new_message_admin_seller', onNewMessage);
      socket.off('chat:message', onNewMessage);
      socket.off('chat:typing', onTyping);
      socket.off('user:status', onStatusChange);
      socket.off('call:answered', onCallAnswered);
      socket.off('call:ended', onCallEnded);
      socket.off('call:signal', onCallSignal);
    };
  }, [activeConversationId, tab, outgoingCall, socket]);

  const activeTyping = Boolean(typingMap[activeConversationId]);
  const filteredConversations = conversations.filter(conv => {
    const name = tab === 'buyer'
      ? (conv.userId?.name || conv.userId?.email || '')
      : (conv.sellerUserId?.name || conv.sellerUserId?.email || '');
    const departmentMatches = tab !== 'buyer'
      ? true
      : (departmentFilter === 'all' ? true : (conv.department || 'support') === departmentFilter);
    return name.toLowerCase().includes(searchQuery.toLowerCase()) && departmentMatches;
  });

  const activeConversation = conversations.find(c => c._id === activeConversationId);
  const participantName = tab === 'buyer'
    ? (activeConversation?.userId?.name || activeConversation?.userId?.email || 'User')
    : (activeConversation?.sellerUserId?.name || activeConversation?.sellerUserId?.email || 'Seller');

  return (
    <div className="h-[calc(100vh-100px)] bg-gray-50 rounded-2xl overflow-hidden shadow-lg border border-gray-200">
      <div className="relative flex h-full">
        {/* Sidebar - Conversations List */}
        <AnimatePresence mode="wait">
          {(showSidebar || !isMobile) && (
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className={`${isMobile
                ? 'absolute inset-y-0 left-0 z-30 w-80 shadow-2xl'
                : 'relative w-80'
                } bg-white border-r border-gray-200 flex flex-col`}
            >
              {/* Tabs */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                  <button
                    onClick={() => {
                      setTab('buyer');
                      setActiveConversationId(null);
                      if (isMobile) setShowSidebar(true);
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${tab === 'buyer'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    <Users size={16} />
                    Buyers
                  </button>
                  <button
                    onClick={() => {
                      setTab('seller');
                      setActiveConversationId(null);
                      if (isMobile) setShowSidebar(true);
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${tab === 'seller'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    <Store size={16} />
                    Sellers
                  </button>
                </div>

                {/* Search */}
                <div className="relative mt-4">
                  <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={18} />
                  <input
                    type="text"
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-0 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  />
                </div>

                {tab === 'buyer' && (
                  <div className="flex gap-2 mt-3">
                    {['all', 'support', 'finance'].map((item) => (
                      <button
                        key={item}
                        onClick={() => setDepartmentFilter(item)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${departmentFilter === item ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {item === 'all' ? 'All' : item.charAt(0).toUpperCase() + item.slice(1)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Conversations List */}
              <div className="flex-1 overflow-y-auto">
                {loadingConversations ? (
                  <div className="flex items-center justify-center py-12">
                    <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
                  </div>
                ) : filteredConversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                    <MessageCircle size={48} className="mb-3 text-gray-300" />
                    <p className="text-gray-500">No conversations yet</p>
                    <p className="mt-1 text-sm text-gray-400">Messages will appear here</p>
                  </div>
                ) : (
                  filteredConversations.map((conv, idx) => {
                    const name = tab === 'buyer'
                      ? (conv.userId?.name || conv.userId?.email || 'Unknown User')
                      : (conv.sellerUserId?.name || conv.sellerUserId?.email || 'Unknown Seller');
                    const isActive = activeConversationId === conv._id;
                    const lastMessageTime = conv.lastMessageAt ? formatTime(conv.lastMessageAt) : '';
                    const unreadCount = conv.unreadCount || 0;

                    return (
                      <motion.button
                        key={conv._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => openConversation(conv)}
                        className={`w-full p-4 text-left transition-all duration-200 border-b border-gray-100 hover:bg-gray-50 ${isActive ? 'bg-blue-50/50 border-l-4 border-l-blue-500' : ''
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative flex-shrink-0">
                            <div className="flex items-center justify-center w-12 h-12 text-lg font-semibold text-white rounded-full shadow-md bg-gradient-to-r from-blue-500 to-purple-600">
                              {name.charAt(0).toUpperCase()}
                            </div>
                            {onlineStatus[conv.userId?._id || conv.sellerUserId?._id] === 'online' && (
                              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="font-semibold text-gray-900 truncate">{name}</p>
                              {lastMessageTime && <span className="text-xs text-gray-400">{lastMessageTime}</span>}
                            </div>
                            {tab === 'buyer' && (
                              <span className={`inline-flex px-2 py-0.5 mt-1 text-[10px] rounded-full font-medium ${((conv.department || 'support') === 'finance') ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                                {(conv.department || 'support').toUpperCase()}
                              </span>
                            )}
                            <p className="text-sm text-gray-500 truncate mt-0.5">{conv.lastMessage || 'No messages yet'}</p>
                          </div>
                          {unreadCount > 0 && (
                            <div className="flex items-center justify-center flex-shrink-0 w-5 h-5 bg-blue-500 rounded-full">
                              <span className="text-xs font-medium text-white">{unreadCount}</span>
                            </div>
                          )}
                        </div>
                      </motion.button>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Area */}
        <div className={`flex flex-col flex-1 bg-white transition-all duration-300 ${isMobile && showSidebar ? 'hidden' : ''
          }`}>
          {!activeConversationId ? (
            <div className="flex flex-col items-center justify-center flex-1 p-8">
              <div className="flex items-center justify-center w-24 h-24 mb-6 shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl">
                <MessageCircle size={48} className="text-white" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Select a conversation</h3>
              <p className="max-w-sm text-center text-gray-500">Choose a conversation from the sidebar to start chatting</p>
              {isMobile && (
                <button
                  onClick={() => setShowSidebar(true)}
                  className="flex items-center gap-2 px-4 py-2 mt-6 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  <Menu size={18} />
                  Show Conversations
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200 shadow-sm">
                <div className="flex items-center gap-3">
                  {/* Back button for mobile */}
                  {isMobile && (
                    <button
                      onClick={goBackToConversations}
                      className="p-2 text-gray-600 transition-colors rounded-lg hover:bg-gray-100"
                      title="Back to conversations"
                    >
                      <ChevronLeft size={20} />
                    </button>
                  )}
                  <div className="relative">
                    <div className="flex items-center justify-center w-10 h-10 font-semibold text-white rounded-full shadow-md bg-gradient-to-r from-blue-500 to-purple-600">
                      {participantName.charAt(0).toUpperCase()}
                    </div>
                    {onlineStatus[activeBuyerId || activeSellerId] === 'online' && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{participantName}</h3>
                    <p className="text-xs text-gray-500">
                      {onlineStatus[activeBuyerId || activeSellerId] === 'online' ? 'Online' : 'Offline'}
                    </p>
                    {tab === 'buyer' && (
                      <p className="text-xs text-gray-500">
                        {(activeConversation?.department || 'support').toUpperCase()} • {activeConversation?.contactName || activeConversation?.userId?.name || 'No name'} • {activeConversation?.contactEmail || activeConversation?.userId?.email || 'No email'}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => startCall('audio')} disabled={tab !== 'buyer' || !activeBuyerId || Boolean(outgoingCall)} className="p-2 text-gray-500 transition-colors rounded-lg hover:bg-gray-100 disabled:opacity-40" title="Start audio call">
                    <Phone size={18} />
                  </button>
                  <button onClick={() => startCall('video')} disabled={tab !== 'buyer' || !activeBuyerId || Boolean(outgoingCall)} className="p-2 text-gray-500 transition-colors rounded-lg hover:bg-gray-100 disabled:opacity-40" title="Start video call">
                    <Video size={18} />
                  </button>
                  <button className="p-2 text-gray-500 transition-colors rounded-lg hover:bg-gray-100" title="More options">
                    <MoreVertical size={18} />
                  </button>
                </div>
              </div>

              {/* Pinned Messages */}
              {pinnedMessages.length > 0 && (
                <div className="p-3 border-b border-yellow-200 bg-yellow-50">
                  <div className="flex items-center gap-2 text-sm text-yellow-800">
                    <Pin size={14} />
                    <span className="font-medium">Pinned Messages</span>
                  </div>
                  <div className="mt-2 space-y-2">
                    {pinnedMessages.map(msg => (
                      <div key={msg._id} className="flex items-center justify-between p-2 text-sm text-gray-700 bg-white rounded-lg">
                        <span className="truncate">{msg.text}</span>
                        <button onClick={() => pinMessage(msg)} className="text-gray-400 hover:text-gray-600">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Messages Area */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-gray-50">
                {messages.map((msg, idx) => {
                  const isAdmin = msg.senderRole === 'admin';
                  const showAvatar = idx === 0 || messages[idx - 1]?.senderRole !== msg.senderRole;

                  return (
                    <motion.div
                      key={msg._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex gap-2 max-w-[85%] sm:max-w-[75%] ${isAdmin ? 'flex-row-reverse' : 'flex-row'}`}>
                        {!isAdmin && showAvatar && (
                          <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 text-xs font-semibold text-white rounded-full shadow-sm bg-gradient-to-r from-blue-500 to-purple-600">
                            {participantName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className={`relative group ${!isAdmin && !showAvatar ? 'ml-10' : ''}`}>
                          {msg.replyTo && (
                            <div className="p-2 mb-1 text-xs bg-gray-200 border-l-2 border-blue-500 rounded-lg">
                              <p className="text-gray-500 truncate">↳ {msg.replyTo.text}</p>
                            </div>
                          )}
                          <div className={`rounded-2xl px-4 py-2.5 shadow-sm ${isAdmin ? 'bg-blue-600 text-white' : 'bg-white text-gray-900 border border-gray-200'}`}>
                            {msg.text && <p className="text-sm leading-relaxed break-words">{msg.text}</p>}
                            {(msg.attachments || []).map((att, attIdx) => (
                              <a
                                key={attIdx}
                                href={getAttachmentUrl(att.url)}
                                target="_blank"
                                rel="noreferrer"
                                className={`flex items-center gap-2 mt-1 text-xs underline ${isAdmin ? 'text-white/80' : 'text-gray-500'}`}
                              >
                                {getFileIcon(att.mimetype)}
                                {att.originalName} ({formatFileSize(att.size)})
                              </a>
                            ))}
                          </div>
                          <div className={`flex items-center gap-1 mt-1 text-[10px] ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                            <span className="text-gray-400">{formatTime(msg.createdAt)}</span>
                            {getStatusIcon(msg)}
                          </div>

                          {/* Message Actions on Hover */}
                          <div className={`absolute top-0 ${isAdmin ? '-left-20' : '-right-20'} hidden group-hover:flex gap-1 bg-white shadow-md rounded-lg p-1 border border-gray-200 z-10`}>
                            <button onClick={() => setReplyingTo(msg)} className="p-1 text-gray-500 transition-colors hover:text-blue-600" title="Reply">
                              <Reply size={14} />
                            </button>
                            <button onClick={() => copyMessage(msg.text)} className="p-1 text-gray-500 transition-colors hover:text-blue-600" title="Copy">
                              <Copy size={14} />
                            </button>
                            <button onClick={() => pinMessage(msg)} className="p-1 text-gray-500 transition-colors hover:text-yellow-600" title="Pin">
                              <Pin size={14} />
                            </button>
                            <button onClick={() => deleteMessage(msg._id)} className="p-1 text-gray-500 transition-colors hover:text-red-600" title="Delete">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        {isAdmin && showAvatar && (
                          <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 text-xs font-semibold text-white rounded-full shadow-sm bg-gradient-to-r from-green-500 to-teal-600">
                            A
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {activeTyping && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 bg-white rounded-2xl px-4 py-2.5 shadow-sm border border-gray-200">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                      <span className="text-xs text-gray-500">Typing...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Indicator */}
              {replyingTo && (
                <div className="flex items-center justify-between px-4 py-2 bg-gray-100 border-t border-gray-200">
                  <div className="flex items-center gap-2">
                    <Reply size={14} className="text-gray-500" />
                    <span className="text-sm text-gray-600">Replying to: {replyingTo.text?.slice(0, 50)}</span>
                  </div>
                  <button onClick={() => setReplyingTo(null)} className="text-gray-400 hover:text-gray-600">
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Input Area */}
              <div className="p-4 bg-white border-t border-gray-200">
                {files.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {files.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-1.5 text-sm">
                        {getFileIcon(file.type)}
                        <span className="truncate max-w-[150px]">{file.name}</span>
                        <button onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))} className="text-gray-400 hover:text-red-500">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex items-end gap-2">
                  <div className="flex gap-1">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2.5 text-gray-500 rounded-xl hover:bg-gray-100 transition-colors"
                      title="Attach file"
                    >
                      <Paperclip size={18} />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => setFiles(prev => [...prev, ...Array.from(e.target.files || [])])}
                    />
                    <button
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="p-2.5 text-gray-500 rounded-xl hover:bg-gray-100 transition-colors"
                      title="Add emoji"
                    >
                      <Smile size={18} />
                    </button>
                  </div>

                  <div className="relative flex-1">
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={(e) => handleTyping(e.target.value)}
                      onKeyDown={handleKeyPress}
                      rows={1}
                      className="w-full px-4 py-2.5 bg-gray-100 border-0 rounded-xl resize-none focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                      placeholder="Type a message..."
                      style={{ minHeight: '44px', maxHeight: '120px' }}
                    />
                  </div>

                  <button
                    onClick={sendMessage}
                    disabled={(!input.trim() && files.length === 0) || sendingMessage}
                    className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                  >
                    {sendingMessage ? <RefreshCw size={18} className="animate-spin" /> : <Send size={18} />}
                  </button>
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                  <span>Press Enter to send, Shift+Enter for new line</span>
                  <span className="flex items-center gap-1">
                    <Shield size={12} />
                    End-to-end encrypted
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add bounce animation */}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-bounce {
          animation: bounce 0.6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Chat;
