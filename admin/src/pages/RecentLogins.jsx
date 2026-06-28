import React, { useEffect, useState, useMemo, Fragment } from 'react';
import axios from '../utils/axiosConfig';
import { BACKEND_URL } from '../constants/appConstants';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  RefreshCw,
  Calendar,
  Users,
  Monitor,
  Globe,
  Clock,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Laptop,
  Tablet,
  MoreVertical,
  Download,
  Eye,
  Shield,
  AlertCircle,
  ArrowUpDown,
  User,
  Mail,
  Wifi,
  MapPin,
  Activity,
  TrendingUp,
  BarChart3,
  PieChart,
  Layers
} from 'lucide-react';

const RecentLogins = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'time', direction: 'desc' });
  const [selectedDeviceTypes, setSelectedDeviceTypes] = useState([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState(null);
  const itemsPerPage = 10;

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${BACKEND_URL}/api/admin/all-users`);
      setUsers(res.data.users || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch login data');
      setError('Failed to fetch login data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Extract unique device types for filtering
  const deviceTypes = useMemo(() => {
    const types = new Set();
    users.forEach(user => {
      (user.loginHistory || []).forEach(history => {
        if (history.device) types.add(history.device);
      });
    });
    return Array.from(types);
  }, [users]);

  // Process and filter data
  const processedData = useMemo(() => {
    let result = users.flatMap((u) =>
      (u.loginHistory || []).map((h, idx) => ({
        id: `${u._id}-${idx}`,
        userId: u._id,
        name: u.name,
        email: u.email,
        device: h.device,
        ip: h.ip,
        time: new Date(h.loginAt),
        timestamp: h.loginAt,
        location: h.location || 'Unknown',
        userAgent: h.userAgent || ''
      }))
    );

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.name.toLowerCase().includes(term) || 
        item.email.toLowerCase().includes(term) ||
        item.device.toLowerCase().includes(term) ||
        item.ip.includes(term) ||
        item.location.toLowerCase().includes(term)
      );
    }

    // Apply device type filter
    if (selectedDeviceTypes.length > 0) {
      result = result.filter(item => 
        selectedDeviceTypes.includes(item.device)
      );
    }

    // Apply date range filter
    if (dateRange.start) {
      const startDate = new Date(dateRange.start);
      startDate.setHours(0, 0, 0, 0);
      result = result.filter(item => item.time >= startDate);
    }

    if (dateRange.end) {
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      result = result.filter(item => item.time <= endDate);
    }

    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        
        if (sortConfig.key === 'name') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [users, searchTerm, sortConfig, selectedDeviceTypes, dateRange]);

  // Pagination
  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return processedData.slice(startIndex, startIndex + itemsPerPage);
  }, [processedData, currentPage, itemsPerPage]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
    setCurrentPage(1);
  };

  const handleDeviceTypeChange = (deviceType) => {
    setSelectedDeviceTypes(prev =>
      prev.includes(deviceType)
        ? prev.filter(d => d !== deviceType)
        : [...prev, deviceType]
    );
    setCurrentPage(1);
  };

  const handleDateFilterChange = (type, value) => {
    setDateRange(prev => ({ ...prev, [type]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDeviceTypes([]);
    setDateRange({ start: '', end: '' });
    setSortConfig({ key: 'time', direction: 'desc' });
    setCurrentPage(1);
    setExpandedRow(null);
  };

  const refreshData = () => {
    fetchUsers();
    toast.info('🔄 Login data refreshed');
  };

  const getDeviceIcon = (device) => {
    const deviceLower = device.toLowerCase();
    if (deviceLower.includes('window') || deviceLower.includes('mac') || deviceLower.includes('linux')) {
      return <Laptop size={16} className="text-blue-500" />;
    }
    if (deviceLower.includes('iphone') || deviceLower.includes('android') || deviceLower.includes('mobile')) {
      return <Smartphone size={16} className="text-green-500" />;
    }
    if (deviceLower.includes('ipad') || deviceLower.includes('tablet')) {
      return <Tablet size={16} className="text-purple-500" />;
    }
    return <Monitor size={16} className="text-gray-500" />;
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const exportToCSV = () => {
    const headers = "Name,Email,Device,IP Address,Location,Login Time\n";
    const csvContent = processedData.reduce((acc, item) => {
      return acc + `"${item.name}","${item.email}","${item.device}","${item.ip}","${item.location}","${formatDate(item.time)}"\n`;
    }, headers);

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `login_activity_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully');
  };

  const stats = useMemo(() => ({
    totalLogins: processedData.length,
    uniqueUsers: new Set(processedData.map(item => item.userId)).size,
    deviceTypes: deviceTypes.length,
    uniqueIPs: new Set(processedData.map(item => item.ip)).size,
    todayLogins: processedData.filter(item => {
      const today = new Date();
      return item.time.toDateString() === today.toDateString();
    }).length
  }), [processedData, deviceTypes]);

  const StatCard = ({ icon: Icon, label, value, color, description }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-6 bg-gradient-to-br ${color} rounded-2xl border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
          {description && (
            <p className="mt-1 text-xs text-gray-500">{description}</p>
          )}
        </div>
        <div className="p-3 bg-white/50 rounded-xl backdrop-blur-sm">
          <Icon size={24} className="text-gray-700" />
        </div>
      </div>
    </motion.div>
  );

  const ActionButton = ({ icon: Icon, label, onClick, variant = "primary", size = "md" }) => {
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
      success: "bg-green-600 text-white hover:bg-green-700 shadow-sm",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
      secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-sm"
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-cyan-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 mb-8 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <Shield className="text-blue-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Login Activity</h1>
            </div>
            <p className="text-gray-600">Monitor user authentication and device access patterns</p>
          </div>
          
          <div className="flex flex-col gap-3 sm:flex-row">
            <ActionButton
              icon={Download}
              label="Export CSV"
              variant="secondary"
              onClick={exportToCSV}
            />
            <ActionButton
              icon={RefreshCw}
              label="Refresh Data"
              onClick={refreshData}
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            icon={Activity}
            label="Total Logins"
            value={stats.totalLogins}
            color="from-blue-50 to-indigo-50"
          />
          <StatCard
            icon={Users}
            label="Unique Users"
            value={stats.uniqueUsers}
            color="from-green-50 to-emerald-50"
          />
          <StatCard
            icon={Monitor}
            label="Device Types"
            value={stats.deviceTypes}
            color="from-purple-50 to-violet-50"
          />
          <StatCard
            icon={Globe}
            label="Unique IPs"
            value={stats.uniqueIPs}
            color="from-amber-50 to-orange-50"
          />
          <StatCard
            icon={Clock}
            label="Today's Logins"
            value={stats.todayLogins}
            color="from-rose-50 to-pink-50"
          />
        </div>

        {/* Filters Section */}
        <div className="p-6 mb-8 bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Search Activity
              </label>
              <div className="relative">
                <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={18} />
                <input
                  type="text"
                  placeholder="Search by name, email, device, IP or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full py-2.5 pl-10 pr-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Date Range
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <Calendar className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => handleDateFilterChange('start', e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="relative">
                  <Calendar className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => handleDateFilterChange('end', e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Device Types
              </label>
              <div className="flex flex-wrap gap-2">
                {deviceTypes.slice(0, 4).map(device => (
                  <button
                    key={device}
                    onClick={() => handleDeviceTypeChange(device)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded-xl border transition-all ${
                      selectedDeviceTypes.includes(device) 
                        ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm' 
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {getDeviceIcon(device)}
                    {device}
                  </button>
                ))}
                {deviceTypes.length > 4 && (
                  <button className="px-3 py-1.5 text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100">
                    +{deviceTypes.length - 4} more
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Active Filters */}
          {(searchTerm || selectedDeviceTypes.length > 0 || dateRange.start || dateRange.end) && (
            <div className="flex flex-wrap items-center gap-3 pt-4 mt-4 border-t border-gray-200">
              <span className="text-sm font-medium text-gray-700">Active filters:</span>
              <div className="flex flex-wrap gap-2">
                {searchTerm && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-blue-800 bg-blue-100 rounded-lg">
                    Search: "{searchTerm}"
                    <button onClick={() => setSearchTerm('')} className="ml-1 hover:text-blue-900">×</button>
                  </span>
                )}
                {selectedDeviceTypes.map(device => (
                  <span key={device} className="inline-flex items-center gap-1 px-2 py-1 text-xs text-green-800 bg-green-100 rounded-lg">
                    {device}
                    <button onClick={() => handleDeviceTypeChange(device)} className="ml-1 hover:text-green-900">×</button>
                  </span>
                ))}
                {dateRange.start && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-purple-800 bg-purple-100 rounded-lg">
                    From: {dateRange.start}
                    <button onClick={() => handleDateFilterChange('start', '')} className="ml-1 hover:text-purple-900">×</button>
                  </span>
                )}
                {dateRange.end && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-lg bg-amber-100 text-amber-800">
                    To: {dateRange.end}
                    <button onClick={() => handleDateFilterChange('end', '')} className="ml-1 hover:text-amber-900">×</button>
                  </span>
                )}
              </div>
              <button
                onClick={clearFilters}
                className="ml-auto text-sm text-blue-600 hover:text-blue-700"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <div className="relative">
              <RefreshCw className="text-blue-500 animate-spin" size={32} />
              <div className="absolute inset-0 border-2 border-blue-200 rounded-full border-t-blue-500 animate-ping"></div>
            </div>
            <p className="mt-4 text-lg font-medium text-gray-600">Loading login activity...</p>
            <p className="mt-1 text-sm text-gray-500">Please wait while we fetch the latest data</p>
          </div>
        ) : error ? (
          <div className="p-6 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
            <div className="flex items-center gap-3">
              <AlertCircle size={20} />
              <div className="flex-1">
                <p className="font-medium">Unable to load login data</p>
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
        ) : processedData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-white border border-gray-200 rounded-2xl">
            <div className="p-4 mb-4 bg-gray-100 rounded-2xl">
              <Shield className="text-gray-400" size={48} />
            </div>
            <h3 className="text-xl font-medium text-gray-900">No Login Activity Found</h3>
            <p className="max-w-md mt-2 text-gray-600">
              {users.length === 0 
                ? "No user data available. Users will appear here once they start logging in."
                : "No login records match your current filters. Try adjusting your search criteria."
              }
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl md:block">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-gray-200 bg-gray-50/80">
                    <tr>
                      <th 
                        className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase transition-colors cursor-pointer hover:bg-gray-100/50"
                        onClick={() => handleSort('name')}
                      >
                        <div className="flex items-center gap-2">
                          <User size={14} />
                          <span>User</span>
                          {sortConfig.key === 'name' && (
                            sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                          )}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">
                        Device & Location
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">
                        Network
                      </th>
                      <th 
                        className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase transition-colors cursor-pointer hover:bg-gray-100/50"
                        onClick={() => handleSort('time')}
                      >
                        <div className="flex items-center gap-2">
                          <Clock size={14} />
                          <span>Login Time</span>
                          {sortConfig.key === 'time' && (
                            sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                          )}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold tracking-wider text-right text-gray-600 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedData.map((row) => (
                      <Fragment key={row.id}>
                        <tr className="transition-colors hover:bg-gray-50/50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-10 h-10 shadow-sm rounded-xl bg-gradient-to-r from-blue-500 to-purple-600">
                                <User className="text-white" size={18} />
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900">{row.name}</div>
                                <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-500">
                                  <Mail size={12} />
                                  {row.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {getDeviceIcon(row.device)}
                              <div>
                                <div className="text-sm font-medium text-gray-900">{row.device}</div>
                                <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-500">
                                  <MapPin size={10} />
                                  {row.location}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Wifi size={14} className="text-gray-400" />
                              <code className="px-2 py-1 font-mono text-xs bg-gray-100 rounded-lg">{row.ip}</code>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">{formatDate(row.time)}</div>
                            <div className="text-xs text-gray-500 mt-0.5">{getTimeAgo(row.time)}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex justify-end">
                              <button
                                onClick={() => setExpandedRow(expandedRow === row.id ? null : row.id)}
                                className="p-2 text-gray-400 transition-colors rounded-lg hover:bg-gray-100 hover:text-gray-600"
                              >
                                {expandedRow === row.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                              </button>
                            </div>
                          </td>
                        </tr>
                        {expandedRow === row.id && (
                          <tr className="bg-blue-50/30">
                            <td colSpan="5" className="px-6 py-4">
                              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div>
                                  <h5 className="flex items-center gap-2 mb-3 font-semibold text-gray-900">
                                    <Eye size={16} />
                                    Session Details
                                  </h5>
                                  <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                      <span className="text-gray-600">User ID:</span>
                                      <code className="font-mono text-gray-900">{row.userId}</code>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-gray-600">Device Type:</span>
                                      <span className="font-medium">{row.device}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-gray-600">Location:</span>
                                      <span className="font-medium">{row.location}</span>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <h5 className="flex items-center gap-2 mb-3 font-semibold text-gray-900">
                                    <Shield size={16} />
                                    Security Information
                                  </h5>
                                  <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                      <span className="text-gray-600">IP Address:</span>
                                      <code className="font-mono text-gray-900">{row.ip}</code>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-gray-600">Timestamp:</span>
                                      <span className="font-medium">{row.time.toISOString()}</span>
                                    </div>
                                    {row.userAgent && (
                                      <div>
                                        <span className="text-gray-600">User Agent:</span>
                                        <div className="p-2 mt-1 bg-white border border-gray-200 rounded-lg">
                                          <code className="text-xs break-all">{row.userAgent}</code>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="flex flex-col gap-4 md:hidden">
              {paginatedData.map((row) => (
                <div key={row.id} className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 shadow-sm rounded-xl bg-gradient-to-r from-blue-500 to-purple-600">
                        <User className="text-white" size={18} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{row.name}</h3>
                        <p className="text-sm text-gray-500">{row.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setExpandedRow(expandedRow === row.id ? null : row.id)}
                      className="p-2 text-gray-400 transition-colors rounded-lg hover:bg-gray-100"
                    >
                      {expandedRow === row.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      {getDeviceIcon(row.device)}
                      <span className="text-gray-900">{row.device}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wifi size={14} className="text-gray-400" />
                      <code className="px-2 py-1 text-xs bg-gray-100 rounded">{row.ip}</code>
                    </div>
                    <div className="col-span-2">
                      <div className="text-gray-900">{formatDate(row.time)}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{getTimeAgo(row.time)}</div>
                    </div>
                  </div>

                  {expandedRow === row.id && (
                    <div className="p-4 mt-4 border border-gray-200 bg-gray-50 rounded-xl">
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="font-medium text-gray-600">Location:</span>
                          <div className="text-gray-900 mt-0.5">{row.location}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">User ID:</span>
                          <div className="font-mono text-xs text-gray-900 break-all mt-0.5">{row.userId}</div>
                        </div>
                        {row.userAgent && (
                          <div>
                            <span className="font-medium text-gray-600">User Agent:</span>
                            <div className="text-xs text-gray-500 mt-0.5 break-all">{row.userAgent}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col items-center justify-between gap-4 mt-8 sm:flex-row">
                <div className="text-sm text-gray-600">
                  Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * itemsPerPage, processedData.length)}
                  </span> of{' '}
                  <span className="font-medium">{processedData.length}</span> login records
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 rounded-xl disabled:opacity-50 hover:bg-gray-50 hover:shadow-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 rounded-xl disabled:opacity-50 hover:bg-gray-50 hover:shadow-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default RecentLogins;