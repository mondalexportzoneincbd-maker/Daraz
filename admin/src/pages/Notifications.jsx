import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { useAdminNotifications } from '../context/AdminNotificationContext';
import {
  Bell,
  Send,
  Users,
  UserCheck,
  Tag,
  Link2,
  Image,
  X,
  Search,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  ShoppingBag,
  Shield,
  Mail,
  MessageSquare,
  Eye,
  Calendar,
  Filter,
  Download,
  Trash2,
  Star,
  Award,
  Zap,
  Globe,
  Smartphone,
  Monitor,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Copy,
  Share2
} from 'lucide-react';

const defaultPayload = {
  title: '',
  message: '',
  type: 'system',
  target: 'all',
  userIds: [],
  link: '',
  image: null,
};

const Notifications = () => {
  const [payload, setPayload] = useState(defaultPayload);
  const {
    users,
    history,
    sending,
    loadingUsers,
    loadingHistory,
    fetchHistory,
    sendNotification,
    markNotificationsSeen,
  } = useAdminNotifications();
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [expandedId, setExpandedId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [charCount, setCharCount] = useState({ title: 0, message: 0 });

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    markNotificationsSeen();
  }, [markNotificationsSeen]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) =>
      [user.name, user.email].some((value) => String(value || '').toLowerCase().includes(query))
    );
  }, [search, users]);

  const filteredHistory = useMemo(() => {
    let filtered = [...history];
    if (selectedType !== 'all') {
      filtered = filtered.filter(item => item.type === selectedType);
    }
    if (dateRange.start) {
      filtered = filtered.filter(item => new Date(item.createdAt) >= new Date(dateRange.start));
    }
    if (dateRange.end) {
      filtered = filtered.filter(item => new Date(item.createdAt) <= new Date(dateRange.end));
    }
    return filtered;
  }, [history, selectedType, dateRange]);


  useEffect(() => {
    setCharCount({ title: payload.title.length, message: payload.message.length });
  }, [payload.title, payload.message]);

  const toggleUserSelection = (userId) => {
    setPayload((prev) => {
      const selected = new Set(prev.userIds || []);
      if (selected.has(userId)) selected.delete(userId);
      else selected.add(userId);
      return { ...prev, userIds: Array.from(selected) };
    });
  };

  const toggleSelectAll = () => {
    if (payload.userIds.length === filteredUsers.length) {
      setPayload(prev => ({ ...prev, userIds: [] }));
    } else {
      setPayload(prev => ({ ...prev, userIds: filteredUsers.map(u => u._id) }));
    }
  };

  const submitNotification = async (e) => {
    e.preventDefault();

    if (!payload.title.trim() || !payload.message.trim()) {
      toast.warning('Please provide both title and message');
      return;
    }

    if (payload.target === 'users' && (!payload.userIds || payload.userIds.length === 0)) {
      toast.warning('Please select at least one user');
      return;
    }

    try {
      const response = await sendNotification(payload);
      if (response?.success) {
        toast.success(`✅ Sent to ${response.delivered || 0} users`);
        setPayload(defaultPayload);
        setImagePreview(null);
        setSearch('');
        markNotificationsSeen();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send notification');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setPayload((prev) => ({ ...prev, image: file }));
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      system: 'bg-blue-100 text-blue-700',
      promotion: 'bg-purple-100 text-purple-700',
      order: 'bg-green-100 text-green-700',
      security: 'bg-red-100 text-red-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getTypeIcon = (type) => {
    const icons = {
      system: <Shield size={14} />,
      promotion: <TrendingUp size={14} />,
      order: <ShoppingBag size={14} />,
      security: <AlertCircle size={14} />
    };
    return icons[type] || <Bell size={14} />;
  };

  const StatCard = ({ icon: Icon, label, value, color, gradient }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const stats = {
    total: history.length,
    system: history.filter(h => h.type === 'system').length,
    promotion: history.filter(h => h.type === 'promotion').length,
    order: history.filter(h => h.type === 'order').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <Bell className="text-blue-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Notifications Center</h1>
            </div>
            <p className="text-gray-600">Send and manage in-app notifications to users</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchHistory}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 rounded-xl hover:bg-gray-50"
            >
              <RefreshCw size={16} className={loadingHistory ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
          <StatCard icon={Bell} label="Total Sent" value={stats.total} color="bg-blue-600" gradient="from-blue-50 to-indigo-50" />
          <StatCard icon={Shield} label="System" value={stats.system} color="bg-blue-500" gradient="from-blue-50 to-sky-50" />
          <StatCard icon={TrendingUp} label="Promotions" value={stats.promotion} color="bg-purple-600" gradient="from-purple-50 to-pink-50" />
          <StatCard icon={ShoppingBag} label="Orders" value={stats.order} color="bg-green-600" gradient="from-green-50 to-emerald-50" />
        </div>

        {/* Create Notification Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl"
        >
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 rounded-xl">
                <Send size={18} className="text-blue-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Create Notification</h2>
            </div>
          </div>

          <form onSubmit={submitNotification} className="p-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={payload.title}
                  onChange={(e) => setPayload((prev) => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="Write a short title"
                  maxLength={120}
                />
                <div className="flex justify-end mt-1">
                  <span className={`text-xs ${charCount.title > 100 ? 'text-orange-500' : 'text-gray-400'}`}>
                    {charCount.title}/120
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
                <select
                  value={payload.type}
                  onChange={(e) => setPayload((prev) => ({ ...prev, type: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                >
                  <option value="system">📢 System</option>
                  <option value="promotion">🎉 Promotion</option>
                  <option value="order">📦 Order</option>
                  <option value="security">🔒 Security</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                value={payload.message}
                onChange={(e) => setPayload((prev) => ({ ...prev, message: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                rows={4}
                placeholder="Write the notification message"
                maxLength={1000}
              />
              <div className="flex justify-end mt-1">
                <span className={`text-xs ${charCount.message > 800 ? 'text-orange-500' : 'text-gray-400'}`}>
                  {charCount.message}/1000
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  <div className="flex items-center gap-1">
                    <Link2 size={14} />
                    Link (optional)
                  </div>
                </label>
                <input
                  type="text"
                  value={payload.link}
                  onChange={(e) => setPayload((prev) => ({ ...prev, link: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="/profile/orders or https://example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  <div className="flex items-center gap-1">
                    <Image size={14} />
                    Image (optional)
                  </div>
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleImageChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {imagePreview && (
                  <div className="relative mt-2">
                    <img src={imagePreview} alt="Preview" className="w-auto h-20 border border-gray-200 rounded-lg" />
                    <button
                      type="button"
                      onClick={() => { setPayload(prev => ({ ...prev, image: null })); setImagePreview(null); }}
                      className="absolute p-1 text-white bg-red-500 rounded-full -top-2 -right-2 hover:bg-red-600"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Target Audience</label>
              <div className="flex gap-3 p-1 bg-gray-100 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => setPayload(prev => ({ ...prev, target: 'all', userIds: [] }))}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${payload.target === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  <Users size={16} />
                  All Users
                </button>
                <button
                  type="button"
                  onClick={() => setPayload(prev => ({ ...prev, target: 'users' }))}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${payload.target === 'users' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  <UserCheck size={16} />
                  Selected Users
                </button>
              </div>
            </div>

            {payload.target === 'users' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="overflow-hidden border border-gray-200 rounded-xl"
              >
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search users by name or email..."
                        className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="px-3 py-2 text-sm font-medium text-blue-600 rounded-lg bg-blue-50 hover:bg-blue-100"
                    >
                      {payload.userIds.length === filteredUsers.length ? 'Deselect All' : 'Select All'}
                    </button>
                    <span className="text-sm text-gray-500">{payload.userIds.length} selected</span>
                  </div>
                </div>

                <div className="overflow-y-auto max-h-80">
                  {loadingUsers ? (
                    <div className="flex items-center justify-center py-8">
                      <RefreshCw className="text-blue-500 animate-spin" size={24} />
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="py-8 text-center text-gray-500">No users found</div>
                  ) : (
                    filteredUsers.map((user) => {
                      const checked = payload.userIds.includes(user._id);
                      return (
                        <label
                          key={user._id}
                          className={`flex items-center gap-3 p-3 border-b border-gray-100 cursor-pointer transition-colors hover:bg-gray-50 ${checked ? 'bg-blue-50/30' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleUserSelection(user._id)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div className="flex items-center flex-1 gap-3">
                            <div className="flex items-center justify-center w-8 h-8 text-xs font-semibold text-white rounded-full bg-gradient-to-r from-blue-500 to-purple-600">
                              {(user.name || user.email).charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{user.name || 'N/A'}</p>
                              <p className="text-xs text-gray-500">{user.email}</p>
                            </div>
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="flex items-center justify-center w-full gap-2 px-6 py-3 font-semibold text-white transition-all shadow-md bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
            >
              {sending ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Send Notification
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* History Section */}
        <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 rounded-xl">
                  <Clock size={18} className="text-purple-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Recent Notifications</h2>
                <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                  {filteredHistory.length} sent
                </span>
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Filter size={14} />
                Filters
                <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="pt-4 mt-4 border-t border-gray-200"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="all">All Types</option>
                    <option value="system">System</option>
                    <option value="promotion">Promotion</option>
                    <option value="order">Order</option>
                    <option value="security">Security</option>
                  </select>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Start Date"
                  />
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="End Date"
                  />
                </div>
              </motion.div>
            )}
          </div>

          <div className="divide-y divide-gray-100">
            {loadingHistory ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="text-blue-500 animate-spin" size={32} />
                <p className="mt-3 text-gray-500">Loading history...</p>
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Bell size={48} className="mb-3 text-gray-300" />
                <p className="text-gray-500">No notifications sent yet</p>
                <p className="mt-1 text-sm text-gray-400">Create your first notification above</p>
              </div>
            ) : (
              filteredHistory.map((item) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-5 transition-colors hover:bg-gray-50/50"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex gap-3">
                      <div className={`p-2 rounded-xl ${getTypeColor(item.type)}`}>
                        {getTypeIcon(item.type)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-gray-900">{item.title}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${getTypeColor(item.type)}`}>
                            {item.type}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-gray-600">{item.message}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <Users size={12} />
                            To: {item.target === 'all' ? 'All Users' : `${item.userIds?.length || 0} users`}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {new Date(item.createdAt).toLocaleString()}
                          </span>
                        </div>
                        {item.metadata?.imageUrl && (
                          <img src={item.metadata.imageUrl} alt={item.title} className="w-auto h-16 mt-2 border border-gray-200 rounded-lg" />
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => setExpandedId(expandedId === item._id ? null : item._id)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {expandedId === item._id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedId === item._id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="pt-3 mt-3 border-t border-gray-100"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="p-3 rounded-lg bg-gray-50">
                            <p className="mb-1 text-xs font-medium text-gray-500">Recipients</p>
                            <p className="text-sm text-gray-900">
                              {item.target === 'all'
                                ? 'All registered users'
                                : `${item.userIds?.length || 0} specific users`}
                            </p>
                          </div>
                          <div className="p-3 rounded-lg bg-gray-50">
                            <p className="mb-1 text-xs font-medium text-gray-500">Delivery Time</p>
                            <p className="text-sm text-gray-900">{new Date(item.createdAt).toLocaleString()}</p>
                          </div>
                          {item.link && (
                            <div className="p-3 rounded-lg bg-gray-50">
                              <p className="mb-1 text-xs font-medium text-gray-500">Link</p>
                              <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 break-all hover:underline">
                                {item.link}
                              </a>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;