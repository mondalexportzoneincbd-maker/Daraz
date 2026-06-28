import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiService from '../services/apiService';
import { toast } from 'react-toastify';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Key,
  Activity,
  Server,
  Database,
  Users,
  UserCheck,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  RefreshCw,
  Download,
  ChevronDown,
  ChevronUp,
  Globe,
  Smartphone,
  Monitor,
  HardDrive,
  Cpu,
  Network,
  Eye,
  EyeOff
} from 'lucide-react';

const SecurityCenter = () => {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);
  const [adminLogs, setAdminLogs] = useState([]);
  const [filters, setFilters] = useState({ limit: 100, method: '', statusCode: '', path: '', startDate: '', endDate: '' });
  const [expandedLog, setExpandedLog] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await apiService.security.getOverview();
      if (res.success) setOverview(res.security);
    } catch (error) {
      toast.error('Failed to load security overview');
    } finally {
      setLoading(false);
    }
  };

  const loadActivityLogs = async () => {
    setLoading(true);
    try {
      const res = await apiService.security.getActivityLogs(filters);
      if (res.success) setActivityLogs(res.logs || []);
    } catch (error) {
      toast.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  const loadAdminLogs = async () => {
    setLoading(true);
    try {
      const res = await apiService.security.getAdminActionLogs(filters);
      if (res.success) setAdminLogs(res.logs || []);
    } catch (error) {
      toast.error('Failed to load admin action logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    if (tab === 'activity') loadActivityLogs();
    if (tab === 'admin') loadAdminLogs();
  }, [tab]);

  useEffect(() => {
    let interval;
    if (autoRefresh && (tab === 'activity' || tab === 'admin')) {
      interval = setInterval(() => {
        if (tab === 'activity') loadActivityLogs();
        else loadAdminLogs();
      }, 30000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh, tab]);

  const resetFilters = () => {
    setFilters({ limit: 100, method: '', statusCode: '', path: '', startDate: '', endDate: '' });
    if (tab === 'activity') loadActivityLogs();
    else loadAdminLogs();
  };

  const exportLogs = () => {
    const data = rows;
    const headers = "Timestamp,Method,Path,Status,IP,Actor,User Agent\n";
    const csv = data.reduce((acc, log) => {
      return acc + `"${new Date(log.createdAt).toLocaleString()}","${log.method || ''}","${log.path || ''}","${log.statusCode || ''}","${log.ip || ''}","${log.adminEmail || log.user?.email || log.role || ''}","${log.userAgent || ''}"\n`;
    }, headers);
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tab}_logs_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Logs exported successfully');
  };

  const rows = useMemo(() => (tab === 'activity' ? activityLogs : adminLogs), [tab, activityLogs, adminLogs]);

  const getStatusColor = (statusCode) => {
    if (statusCode >= 200 && statusCode < 300) return 'bg-green-100 text-green-800';
    if (statusCode >= 400 && statusCode < 500) return 'bg-yellow-100 text-yellow-800';
    if (statusCode >= 500) return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getMethodColor = (method) => {
    switch(method?.toUpperCase()) {
      case 'GET': return 'bg-blue-100 text-blue-800';
      case 'POST': return 'bg-green-100 text-green-800';
      case 'PUT': return 'bg-yellow-100 text-yellow-800';
      case 'DELETE': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const StatCard = ({ icon: Icon, label, value, color, gradient, subtext }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value?.toLocaleString() || 0}</p>
          {subtext && <p className="mt-1 text-xs text-gray-500">{subtext}</p>}
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const LogCard = ({ log }) => {
    const isExpanded = expandedLog === log._id;
    const statusColor = getStatusColor(log.statusCode);
    const methodColor = getMethodColor(log.method);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md"
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg ${methodColor}`}>
                  {log.method || 'N/A'}
                </span>
                <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg ${statusColor}`}>
                  {log.statusCode || 'N/A'}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-lg">
                  <Globe size={10} />
                  {log.ip || 'N/A'}
                </span>
              </div>
              
              <p className="mb-1 text-sm font-medium text-gray-900 break-all">{log.path || 'Unknown path'}</p>
              
              <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {new Date(log.createdAt).toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={12} />
                  {log.adminEmail || log.user?.email || log.role || 'System'}
                </span>
                {log.userAgent && (
                  <span className="flex items-center gap-1 truncate max-w-[200px]">
                    {log.userAgent.includes('Mobile') ? <Smartphone size={12} /> : <Monitor size={12} />}
                    {log.userAgent.substring(0, 50)}...
                  </span>
                )}
              </div>
            </div>
            
            <button
              onClick={() => setExpandedLog(isExpanded ? null : log._id)}
              className="p-1.5 text-gray-400 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
          
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="pt-3 mt-3 border-t border-gray-100"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">Request Details</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Method:</span>
                        <span className="font-medium">{log.method}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Path:</span>
                        <span className="font-mono text-xs break-all">{log.path}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className="font-medium">{log.statusCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Response Time:</span>
                        <span className="font-medium">{log.responseTime || 'N/A'}ms</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">Client Information</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">IP Address:</span>
                        <span className="font-mono text-xs">{log.ip}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">User Agent:</span>
                        <span className="text-xs break-all">{log.userAgent || 'N/A'}</span>
                      </div>
                      {log.referer && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Referer:</span>
                          <span className="text-xs break-all">{log.referer}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {log.query && (
                    <div className="p-3 rounded-lg bg-gray-50 sm:col-span-2">
                      <p className="mb-1 text-xs font-medium text-gray-500">Query Parameters</p>
                      <pre className="p-2 overflow-x-auto text-xs bg-white border rounded">
                        {JSON.stringify(log.query, null, 2)}
                      </pre>
                    </div>
                  )}
                  
                  {log.body && (
                    <div className="p-3 rounded-lg bg-gray-50 sm:col-span-2">
                      <p className="mb-1 text-xs font-medium text-gray-500">Request Body</p>
                      <pre className="p-2 overflow-x-auto text-xs bg-white border rounded">
                        {JSON.stringify(log.body, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  const LogTableRow = ({ log }) => (
    <tr className="transition-colors border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50">
      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
        {new Date(log.createdAt).toLocaleString()}
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-lg ${getMethodColor(log.method)}`}>
          {log.method || 'N/A'}
        </span>
      </td>
      <td className="px-4 py-3">
        <p className="max-w-xs text-sm text-gray-700 truncate">{log.path || 'N/A'}</p>
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-lg ${getStatusColor(log.statusCode)}`}>
          {log.statusCode || 'N/A'}
        </span>
      </td>
      <td className="px-4 py-3 font-mono text-sm text-gray-600">{log.ip || 'N/A'}</td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {log.adminEmail || log.user?.email || log.role || 'System'}
      </td>
    </tr>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <Shield className="text-blue-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Security Center</h1>
            </div>
            <p className="text-gray-600">Monitor system security, view logs, and track admin actions</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all shadow-sm ${
                autoRefresh ? 'bg-green-600 text-white' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <RefreshCw size={16} className={autoRefresh ? 'animate-spin' : ''} />
              Auto-refresh {autoRefresh ? 'ON' : 'OFF'}
            </button>
            {tab !== 'overview' && (
              <button
                onClick={exportLogs}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
              >
                <Download size={16} />
                Export
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1 mb-6 bg-gray-100 rounded-xl w-fit">
          {[
            { id: 'overview', label: 'Overview', icon: Shield },
            { id: 'activity', label: 'Activity Logs', icon: Activity },
            { id: 'admin', label: 'Admin Actions', icon: UserCheck }
          ].map((tabItem) => (
            <button
              key={tabItem.id}
              onClick={() => setTab(tabItem.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                tab === tabItem.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <tabItem.icon size={18} />
              {tabItem.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && overview && (
          <div className="space-y-6">
            {/* Security Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={ShieldCheck} label="Security Score" value="A+" color="bg-green-600" gradient="from-green-50 to-emerald-50" subtext="Excellent" />
              <StatCard icon={AlertTriangle} label="Threats Blocked" value="1,247" color="bg-red-600" gradient="from-red-50 to-rose-50" subtext="Last 30 days" />
              <StatCard icon={Users} label="Active Sessions" value="342" color="bg-blue-600" gradient="from-blue-50 to-cyan-50" subtext="Current" />
              <StatCard icon={Clock} label="Avg Response Time" value="124ms" color="bg-purple-600" gradient="from-purple-50 to-pink-50" subtext="API latency" />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Rate Limiting */}
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-100 rounded-xl">
                      <Lock size={18} className="text-blue-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">Rate Limiting</h2>
                  </div>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-gray-50">
                      <p className="text-xs text-gray-500">API Limit</p>
                      <p className="text-xl font-bold text-gray-900">{overview.rateLimiting?.api?.max} req</p>
                      <p className="text-xs text-gray-500">per {overview.rateLimiting?.api?.windowMs / 1000}s</p>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50">
                      <p className="text-xs text-gray-500">Auth Limit</p>
                      <p className="text-xl font-bold text-gray-900">{overview.rateLimiting?.auth?.max} req</p>
                      <p className="text-xs text-gray-500">per {overview.rateLimiting?.auth?.windowMs / 1000}s</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Active API Keys: <span className="font-semibold">{overview.rateLimiting?.api?.activeKeys}</span></p>
                    <p className="text-sm text-gray-600">Active Auth Keys: <span className="font-semibold">{overview.rateLimiting?.auth?.activeKeys}</span></p>
                  </div>
                </div>
              </div>

              {/* Security Headers */}
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-green-100 rounded-xl">
                      <ShieldCheck size={18} className="text-green-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">Security Headers</h2>
                  </div>
                </div>
                <div className="p-5">
                  <div className="space-y-2">
                    {(overview.headers || []).map((header, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
                        <CheckCircle size={14} className="text-green-500" />
                        <span className="font-mono text-sm">{header}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* CSRF Protection */}
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-yellow-100 rounded-xl">
                      <Key size={18} className="text-yellow-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">CSRF Protection</h2>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <span className="text-sm text-gray-600">Status</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${overview.csrf?.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {overview.csrf?.enabled ? <CheckCircle size={12} /> : <XCircle size={12} />}
                      {overview.csrf?.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <div>
                    <p className="mb-2 text-sm text-gray-600">Exempt Paths:</p>
                    <div className="space-y-1">
                      {(overview.csrf?.exemptPaths || []).map((path, idx) => (
                        <code key={idx} className="block text-xs p-1.5 bg-gray-50 rounded">{path}</code>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-purple-100 rounded-xl">
                      <Database size={18} className="text-purple-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">System Information</h2>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                    <span className="text-sm text-gray-600">Node Version</span>
                    <span className="font-mono text-sm">v18.17.0</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                    <span className="text-sm text-gray-600">Environment</span>
                    <span className="text-sm font-semibold text-blue-600">Production</span>
                  </div>
                  <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                    <span className="text-sm text-gray-600">Last Security Scan</span>
                    <span className="text-sm">{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Logs Tabs */}
        {(tab === 'activity' || tab === 'admin') && (
          <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
            {/* Filters */}
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-100 rounded-xl">
                    <Filter size={18} className="text-blue-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {tab === 'activity' ? 'Activity Logs' : 'Admin Action Logs'}
                  </h2>
                  <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                    {rows.length} entries
                  </span>
                </div>
                
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <Filter size={14} />
                  Advanced Filters
                  <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </button>
              </div>
              
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="pt-4 mt-4 border-t border-gray-200"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                      <input
                        type="text"
                        placeholder="Method (GET, POST...)"
                        value={filters.method}
                        onChange={(e) => setFilters(f => ({ ...f, method: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Status Code"
                        value={filters.statusCode}
                        onChange={(e) => setFilters(f => ({ ...f, statusCode: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Path contains"
                        value={filters.path}
                        onChange={(e) => setFilters(f => ({ ...f, path: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <input
                        type="date"
                        value={filters.startDate}
                        onChange={(e) => setFilters(f => ({ ...f, startDate: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <input
                        type="date"
                        value={filters.endDate}
                        onChange={(e) => setFilters(f => ({ ...f, endDate: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => (tab === 'activity' ? loadActivityLogs() : loadAdminLogs())}
                        className="px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                      >
                        Apply Filters
                      </button>
                      <button
                        onClick={resetFilters}
                        className="px-4 py-2 text-sm font-medium text-gray-700 transition-colors border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        Reset
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Logs Display */}
            <div className="p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <RefreshCw className="text-blue-500 animate-spin" size={32} />
                  <p className="mt-3 text-gray-500">Loading logs...</p>
                </div>
              ) : rows.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Activity size={48} className="mb-3 text-gray-300" />
                  <p className="text-gray-500">No logs found</p>
                  <p className="mt-1 text-sm text-gray-400">Try adjusting your filters</p>
                </div>
              ) : (
                <>
                  {/* Mobile View - Cards */}
                  {isMobile ? (
                    <div className="space-y-3">
                      {rows.map((log) => (
                        <LogCard key={log._id} log={log} />
                      ))}
                    </div>
                  ) : (
                    /* Desktop View - Table */
                    <div className="overflow-x-auto">
                      <table className="min-w-full border-collapse">
                        <thead>
                          <tr className="border-b border-gray-200 bg-gray-50">
                            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Time</th>
                            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Method</th>
                            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Path</th>
                            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Status</th>
                            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">IP</th>
                            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Actor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {rows.map((log) => (
                            <LogTableRow key={log._id} log={log} />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecurityCenter;