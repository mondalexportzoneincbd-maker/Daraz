import React, { useEffect, useState, useMemo } from 'react';
import axios from '../utils/axiosConfig';
import { toast } from 'react-toastify';
import { BACKEND_URL } from '../constants/appConstants';
import {
  Search,
  Filter,
  RefreshCw,
  Ban,
  Shield,
  UserCheck,
  UserX,
  MoreVertical,
  Download,
  Eye,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Calendar,
  Mail,
  Phone,
  User,
  CheckCircle,
  XCircle,
  IdCard,
  IdCardIcon,
  ShieldAlert,
  Users,
  Activity,
  AlertCircle,
  FileText,
  Clock,
  X,
  Settings
} from 'lucide-react';

const AdminBanPanel = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [expandedUser, setExpandedUser] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [banReason, setBanReason] = useState('');
  const [showBanModal, setShowBanModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [banType, setBanType] = useState('temporary');
  const [banDurationHours, setBanDurationHours] = useState(24);
  const [banHistoryByUser, setBanHistoryByUser] = useState({});
  const [stats, setStats] = useState({
    total: 0,
    banned: 0,
    active: 0
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${BACKEND_URL}/api/admin/all-users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const allUsers = res.data.users || [];
      setUsers(allUsers);

      // Calculate stats
      const bannedCount = allUsers.filter(user => user.isBanned).length;
      setStats({
        total: allUsers.length,
        banned: bannedCount,
        active: allUsers.length - bannedCount
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch users');
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleBan = async (userId, reason = "Violation of terms of service") => {
    try {
      setLoading(true);
      await axios.put(`${BACKEND_URL}/api/admin/ban-user/${userId}`,
        { reason, banType, durationHours: banType === 'temporary' ? Number(banDurationHours || 24) : null },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      toast.success('🚫 User banned successfully');
      fetchUsers();
      setShowBanModal(false);
      setBanReason('');
      setBanType('temporary');
      setBanDurationHours(24);
    } catch (err) {
      console.error(err);
      toast.error('Failed to ban user');
    } finally {
      setLoading(false);
    }
  };

  const handleUnban = async (userId) => {
    try {
      setLoading(true);
      await axios.put(`${BACKEND_URL}/api/admin/unban-user/${userId}`, { reason: 'Unbanned by admin from moderation panel' }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      toast.success('✅ User unbanned successfully');
      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error('Failed to unban user');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) {
      toast.info('Please select at least one user');
      return;
    }

    try {
      setLoading(true);
      if (action === 'ban') {
        await Promise.all(
          selectedUsers.map(userId =>
            axios.put(`${BACKEND_URL}/api/admin/ban-user/${userId}`,
              { reason: "Bulk moderation action" },
              {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              }
            )
          )
        );
        toast.success(`🚫 ${selectedUsers.length} users banned successfully`);
      } else if (action === 'unban') {
        await Promise.all(
          selectedUsers.map(userId =>
            axios.put(`${BACKEND_URL}/api/admin/unban-user/${userId}`, {}, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            })
          )
        );
        toast.success(`✅ ${selectedUsers.length} users unbanned successfully`);
      }
      setSelectedUsers([]);
      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error(`Failed to ${action} users`);
    } finally {
      setLoading(false);
    }
  };


  const loadBanHistory = async (userId) => {
    try {
      const res = await axios.get(`${BACKEND_URL}/api/admin/ban-history/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setBanHistoryByUser(prev => ({
        ...prev,
        [userId]: res.data?.history || []
      }));
    } catch (err) {
      console.error('Failed to load ban history', err);
    }
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'ascending' ? 'descending' : 'ascending'
    }));
  };

  // Filter and sort users
  const filteredAndSortedUsers = useMemo(() => {
    let filtered = users.filter(user =>
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user._id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.customerId?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Apply status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(user =>
        selectedStatus === 'banned' ? user.isBanned : !user.isBanned
      );
    }

    // Apply sorting
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key] || '';
        const bValue = b[sortConfig.key] || '';

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return filtered;
  }, [users, searchQuery, selectedStatus, sortConfig]);

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleSelectAll = () => {
    setSelectedUsers(prev =>
      prev.length === filteredAndSortedUsers.length ? [] : filteredAndSortedUsers.map(user => user._id)
    );
  };

  const toggleUserExpand = (userId) => {
    setExpandedUser(prev => {
      const next = prev === userId ? null : userId;
      if (next) loadBanHistory(userId);
      return next;
    });
  };

  const openBanModal = (userId) => {
    setSelectedUserId(userId);
    setShowBanModal(true);
  };

  const exportToCSV = () => {
    const headers = "Name,Email,Phone,Status,Ban Reason,Last Login,Customer ID\n";
    const csvContent = filteredAndSortedUsers.reduce((acc, user) => {
      return acc + `"${user.name}","${user.email}","${user.phone}","${user.isBanned ? 'Banned' : 'Active'}","${user.banReason || 'N/A'}","${user.lastLogin || 'N/A'}","${user.customerId || 'N/A'}"\n`;
    }, headers);

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `user_moderation_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Reusable Components
  const StatCard = ({ icon: Icon, label, value, color, description }) => (
    <div className={`p-6 bg-gradient-to-br ${color} rounded-2xl border border-gray-100 shadow-xs`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {description && (
            <p className="mt-1 text-xs text-gray-500">{description}</p>
          )}
        </div>
        <div className="p-3 bg-white/50 rounded-xl backdrop-blur-sm">
          <Icon size={24} className="text-gray-700" />
        </div>
      </div>
    </div>
  );

  const ActionButton = ({ icon: Icon, label, onClick, variant = "primary", size = "md" }) => {
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-xs",
      success: "bg-green-600 text-white hover:bg-green-700 shadow-xs",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-xs",
      secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-xs"
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-base"
    };

    return (
      <button
        onClick={onClick}
        className={`inline-flex items-center gap-2 font-medium transition-all duration-200 rounded-xl ${variants[variant]} ${sizes[size]} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
      >
        <Icon size={16} />
        {label}
      </button>
    );
  };

  const UserCard = ({ user, isSelected, onSelect, onExpand, isExpanded }) => {
    const isBanned = user.isBanned;

    return (
      <div className={`p-6 transition-all duration-200 border border-gray-200 rounded-2xl hover:shadow-xs ${isExpanded ? 'bg-blue-50/30 border-blue-200' : 'bg-white'
        }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center flex-1 gap-4">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onSelect}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />

            <div className="flex items-center flex-1 min-w-0 gap-3">
              <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${isBanned ? 'bg-gradient-to-br from-red-500 to-red-600' : 'bg-gradient-to-br from-blue-500 to-blue-600'
                }`}>
                <User className="text-white" size={20} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-gray-900 truncate">{user.name}</h4>
                  {!isBanned && (
                    <UserCheck size={16} className="text-green-500" />
                  )}
                </div>
                <p className="text-sm text-gray-600 truncate">{user.email}</p>
                <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                  {user.phone && (
                    <span className="flex items-center gap-1">
                      <Phone size={12} />
                      {user.phone}
                    </span>
                  )}
                  {user.customerId && (
                    <span className="flex items-center gap-1">
                      <IdCard size={12} />
                      {user.customerId}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full border ${isBanned
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-green-50 text-green-700 border-green-200'
              }`}>
              {isBanned ? <Ban size={12} /> : <UserCheck size={12} />}
              {isBanned ? 'Banned' : 'Active'}
            </span>

            {isBanned ? (
              <ActionButton
                icon={CheckCircle}
                label="Unban"
                variant="success"
                size="sm"
                onClick={() => handleUnban(user._id)}
              />
            ) : (
              <ActionButton
                icon={Ban}
                label="Ban"
                variant="danger"
                size="sm"
                onClick={() => openBanModal(user._id)}
              />
            )}

            <button
              onClick={onExpand}
              className={`p-2 text-gray-400 transition-all duration-200 rounded-lg hover:bg-white hover:text-gray-600 ${isExpanded ? 'bg-white text-gray-600' : ''
                }`}
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="p-4 mt-4 border border-gray-200 bg-white/50 rounded-xl">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <h5 className="flex items-center gap-2 mb-3 font-medium text-gray-900">
                  <User size={16} />
                  User Information
                </h5>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-600">User ID:</span>
                    <code className="px-2 py-1 font-mono text-xs bg-gray-100 rounded-md">{user._id}</code>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="text-gray-400" />
                    <span>{user.email}</span>
                  </div>
                  {user.customerId && (
                    <div className="flex items-center gap-2">
                      <IdCard size={14} className="text-gray-400" />
                      <span>Customer ID: {user.customerId}</span>
                    </div>
                  )}
                  {user.joinDate && (
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-gray-400" />
                      <span>Joined: {user.joinDate}</span>
                    </div>
                  )}
                  {user.lastLogin && (
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-gray-400" />
                      <span>Last Login: {user.lastLogin}</span>
                    </div>
                  )}
                  {isBanned && user.banReason && (
                    <div className="flex items-start gap-2 pt-2 border-t border-gray-200">
                      <AlertTriangle size={14} className="text-red-500 mt-0.5" />
                      <div>
                        <span className="font-medium text-red-700">Ban Reason:</span>
                        <p className="text-red-600">{user.banReason}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h5 className="flex items-center gap-2 mb-3 font-medium text-gray-900">
                  <Settings size={16} />
                  Quick Actions
                </h5>
                <div className="space-y-2">
                  <button className="flex items-center w-full gap-2 px-3 py-2 text-sm text-gray-700 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200">
                    <Eye size={14} />
                    View Full Profile
                  </button>
                  <button className="flex items-center w-full gap-2 px-3 py-2 text-sm text-gray-700 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200">
                    <FileText size={14} />
                    Login History
                  </button>
                  <button className="flex items-center w-full gap-2 px-3 py-2 text-sm text-gray-700 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200">
                    <Activity size={14} />
                    Activity Log
                  </button>
                </div>

                <div className="pt-3 mt-4 border-t border-gray-200">
                  <h6 className="mb-2 text-xs font-semibold tracking-wide text-gray-600 uppercase">Ban History</h6>
                  <div className="space-y-2 overflow-auto max-h-40">
                    {(banHistoryByUser[user._id] || []).slice(0, 6).map((entry) => (
                      <div key={entry._id} className="p-2 text-xs border border-gray-200 rounded-lg bg-gray-50">
                        <p className="font-medium text-gray-800">{entry.action?.toUpperCase()} • {entry.source}</p>
                        <p className="text-gray-600">{entry.reason || 'No reason provided'}</p>
                        <p className="text-gray-500">{new Date(entry.createdAt).toLocaleString()}</p>
                      </div>
                    ))}
                    {(banHistoryByUser[user._id] || []).length === 0 && (
                      <p className="text-xs text-gray-500">No moderation actions recorded.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-rose-50/30">
      <div className="px-4 py-8 mx-auto max-w-7xl lg:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 mb-8 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white border border-gray-200 shadow-xs rounded-2xl">
                <ShieldAlert className="text-red-600" size={24} />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 font-display sm:text-4xl">
                User Moderation
              </h1>
            </div>
            <p className="text-gray-600">Manage user accounts and access restrictions</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <ActionButton
              icon={Download}
              label="Export Report"
              variant="secondary"
              onClick={exportToCSV}
            />
            <ActionButton
              icon={RefreshCw}
              label="Refresh Data"
              onClick={fetchUsers}
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3">
          <StatCard
            icon={Users}
            label="Total Users"
            value={stats.total}
            color="from-blue-50 to-indigo-50"
            description="All platform users"
          />
          <StatCard
            icon={UserCheck}
            label="Active Users"
            value={stats.active}
            color="from-green-50 to-emerald-50"
            description="Currently active"
          />
          <StatCard
            icon={UserX}
            label="Banned Users"
            value={stats.banned}
            color="from-red-50 to-rose-50"
            description="Restricted access"
          />
        </div>

        {/* Main Content */}
        <div className="overflow-hidden bg-white border border-gray-200 shadow-xs rounded-2xl">
          {/* Search and Filters */}
          <div className="p-6 border-b border-gray-200 bg-gray-50/30">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users by name, email, phone, or ID..."
                  className="w-full py-2.5 pl-10 pr-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="flex gap-3">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Users</option>
                  <option value="active">Active Only</option>
                  <option value="banned">Banned Only</option>
                </select>

                {selectedUsers.length > 0 && (
                  <div className="flex gap-2">
                    <ActionButton
                      icon={Ban}
                      label={`Ban (${selectedUsers.length})`}
                      variant="danger"
                      onClick={() => handleBulkAction('ban')}
                    />
                    <ActionButton
                      icon={CheckCircle}
                      label={`Unban (${selectedUsers.length})`}
                      variant="success"
                      onClick={() => handleBulkAction('unban')}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Selected Users Banner */}
          {selectedUsers.length > 0 && (
            <div className="px-6 py-4 border-b border-blue-200 bg-blue-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-blue-900">
                      {selectedUsers.length} user{selectedUsers.length !== 1 ? 's' : ''} selected
                    </p>
                    <p className="text-sm text-blue-700">
                      Choose an action to perform on all selected users
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedUsers([])}
                  className="p-2 text-blue-600 transition-colors rounded-lg hover:bg-blue-100"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <RefreshCw className="text-blue-500 animate-spin" size={32} />
                <div className="absolute inset-0 border-2 border-blue-200 rounded-full border-t-blue-500 animate-ping"></div>
              </div>
              <p className="mt-4 text-lg font-medium text-gray-600">Loading user data...</p>
              <p className="mt-1 text-sm text-gray-500">Please wait while we fetch the latest information</p>
            </div>
          ) : error ? (
            <div className="p-6 m-6 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
              <div className="flex items-center gap-3">
                <AlertTriangle size={20} />
                <div className="flex-1">
                  <p className="font-medium">Unable to load user data</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
                <ActionButton
                  icon={RefreshCw}
                  label="Try Again"
                  variant="danger"
                  onClick={fetchUsers}
                />
              </div>
            </div>
          ) : filteredAndSortedUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="p-4 mb-4 bg-gray-100 rounded-2xl">
                <Shield className="text-gray-400" size={48} />
              </div>
              <h3 className="text-xl font-medium text-gray-900">No Users Found</h3>
              <p className="max-w-md mt-2 text-gray-600">
                {searchQuery || selectedStatus !== 'all'
                  ? 'No users match your current search criteria. Try adjusting your filters.'
                  : 'No users found in the system.'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {/* Desktop Table Header */}
              <div className="hidden p-6 bg-gray-50/50 md:block">
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === filteredAndSortedUsers.length && filteredAndSortedUsers.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {selectedUsers.length > 0
                      ? `${selectedUsers.length} of ${filteredAndSortedUsers.length} selected`
                      : `Showing ${filteredAndSortedUsers.length} users`
                    }
                  </span>
                </div>
              </div>

              {/* User List */}
              {filteredAndSortedUsers.map((user) => (
                <UserCard
                  key={user._id}
                  user={user}
                  isSelected={selectedUsers.includes(user._id)}
                  onSelect={() => toggleUserSelection(user._id)}
                  onExpand={() => toggleUserExpand(user._id)}
                  isExpanded={expandedUser === user._id}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Ban Modal */}
      {showBanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-gray-200 shadow-2xl rounded-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-xl">
                  <Ban className="text-red-600" size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Restrict User Access</h3>
                  <p className="text-sm text-gray-600">Choose temporary or permanent suspension</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowBanModal(false);
                  setBanReason('');
                  setBanType('temporary');
                  setBanDurationHours(24);
                }}
                className="p-2 text-gray-400 transition-colors rounded-lg hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">

              <div className="grid grid-cols-1 gap-3 mb-4 md:grid-cols-2">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">Ban Type</label>
                  <select
                    value={banType}
                    onChange={(e) => setBanType(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl"
                  >
                    <option value="temporary">Temporary</option>
                    <option value="permanent">Permanent</option>
                  </select>
                </div>
                {banType === 'temporary' && (
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">Duration (hours)</label>
                    <input
                      type="number"
                      min="1"
                      value={banDurationHours}
                      onChange={(e) => setBanDurationHours(e.target.value)}
                      className="w-full p-2.5 border border-gray-300 rounded-xl"
                    />
                  </div>
                )}
              </div>

              <div className="mb-4">
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Reason for Restriction
                </label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Please provide a clear reason for banning this user. This will be recorded in the moderation logs..."
                  className="w-full h-32 p-3 text-sm transition-colors border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>

              <div className="p-4 border border-red-200 bg-red-50 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertTriangle size={16} className="text-red-500 mt-0.5" />
                  <div className="text-sm text-red-700">
                    <p className="font-medium">Important</p>
                    <p className="mt-1">Banned users will lose access to all platform features until manually unbanned.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowBanModal(false);
                  setBanReason('');
                  setBanType('temporary');
                  setBanDurationHours(24);
                }}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors bg-gray-100 rounded-xl hover:bg-gray-200"
              >
                Cancel
              </button>
              <ActionButton
                icon={Ban}
                label="Confirm Restriction"
                variant="danger"
                onClick={() => handleBan(selectedUserId, banReason)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBanPanel;