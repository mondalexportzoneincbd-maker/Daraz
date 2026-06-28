import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from '../utils/axiosConfig';
import { BACKEND_URL, CURRENCY } from '../constants/appConstants';
import { toast } from 'react-toastify';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Eye,
  EyeOff,
  RefreshCw,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Download,
  User,
  ShoppingBag,
  DollarSign,
  MapPin,
  Globe,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Users,
  Fingerprint,
  Lock,
  Key,
  Activity,
  Zap,
  Flame,
  Target,
  Flag,
  Award
} from 'lucide-react';

const FraudDetection = ({ token }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    summary: {},
    flaggedOrders: [],
    suspiciousIps: [],
    multipleAccountCandidates: [],
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchFraudDashboard = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/order/fraud/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setData(response.data);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load fraud dashboard');
    } finally {
      setLoading(false);
    }
  };

  const markReviewed = async (orderId, reviewedByAdmin) => {
    try {
      await axios.patch(
        `${BACKEND_URL}/api/order/fraud/review`,
        { orderId, reviewedByAdmin },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Review status updated');
      fetchFraudDashboard();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update review status');
    }
  };

  useEffect(() => {
    fetchFraudDashboard();
  }, [token]);

  const getRiskColor = (level, score) => {
    if (level === 'high') return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200', icon: AlertTriangle };
    if (level === 'medium') return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', icon: AlertCircle };
    return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', icon: ShieldCheck };
  };

  const filteredOrders = useMemo(() => {
    let filtered = data.flaggedOrders || [];
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order._id.toLowerCase().includes(term) ||
        String(order.userId).toLowerCase().includes(term) ||
        (order.fraudAnalysis?.reasons || []).some(reason => reason.toLowerCase().includes(term))
      );
    }
    
    if (riskFilter !== 'all') {
      filtered = filtered.filter(order => order.fraudAnalysis?.level === riskFilter);
    }
    
    return filtered;
  }, [data.flaggedOrders, searchTerm, riskFilter]);

  const stats = {
    flaggedOrders: data.summary.flaggedOrders || 0,
    highRiskOrders: data.summary.highRiskOrders || 0,
    suspiciousIps: data.summary.suspiciousIps || 0,
    multiAccountIps: data.summary.multiAccountIps || 0
  };

  const StatCard = ({ icon: Icon, label, value, color, gradient, description }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
          {description && <p className="mt-1 text-xs text-gray-500">{description}</p>}
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const ActionButton = ({ icon: Icon, label, onClick, variant = "primary", size = "md", disabled = false }) => {
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700",
      success: "bg-green-600 text-white hover:bg-green-700",
      danger: "bg-red-600 text-white hover:bg-red-700",
      warning: "bg-orange-600 text-white hover:bg-orange-700",
      secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200"
    };
    
    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-base"
    };
    
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`inline-flex items-center gap-2 font-medium transition-all duration-200 rounded-xl ${variants[variant]} ${sizes[size]} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <Icon size={16} />
        {label}
      </button>
    );
  };

  const FraudOrderCard = ({ order }) => {
    const isExpanded = expandedOrder === order._id;
    const risk = getRiskColor(order.fraudAnalysis?.level, order.fraudAnalysis?.score);
    const RiskIcon = risk.icon;
    const isReviewed = order.fraudAnalysis?.reviewedByAdmin;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all ${risk.border}`}
      >
        <div className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-xl ${risk.bg}`}>
                  <RiskIcon size={18} className={risk.text} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">Order #{order._id.slice(-8)}</h3>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${risk.bg} ${risk.text}`}>
                      {order.fraudAnalysis?.level?.toUpperCase()} Risk ({order.fraudAnalysis?.score})
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">User ID: {String(order.userId).slice(-8)}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-3 sm:grid-cols-4">
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Amount</p>
                  <p className="text-sm font-bold text-gray-900">{CURRENCY}{order.amount}</p>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">IP Address</p>
                  <code className="font-mono text-xs text-gray-700">{order.ipAddress || 'unknown'}</code>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Status</p>
                  <span className={`inline-flex items-center gap-1 text-xs font-medium ${isReviewed ? 'text-green-600' : 'text-orange-600'}`}>
                    {isReviewed ? <CheckCircle size={12} /> : <Clock size={12} />}
                    {isReviewed ? 'Reviewed' : 'Pending Review'}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Date</p>
                  <p className="text-xs text-gray-700">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="mb-3">
                <p className="mb-1 text-xs font-medium text-gray-500">Risk Reasons</p>
                <div className="flex flex-wrap gap-1">
                  {(order.fraudAnalysis?.reasons || []).map((reason, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 text-xs text-red-700 rounded-lg bg-red-50">
                      <AlertCircle size={10} />
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
              className="p-1.5 text-gray-400 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
          
          <div className="flex gap-2 pt-3 mt-4 border-t border-gray-100">
            <ActionButton
              icon={isReviewed ? XCircle : CheckCircle}
              label={isReviewed ? "Mark Unreviewed" : "Mark Reviewed"}
              variant={isReviewed ? "secondary" : "success"}
              size="sm"
              onClick={() => markReviewed(order._id, !isReviewed)}
            />
          </div>
          
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="pt-4 mt-4 border-t border-gray-100"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">Order Details</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order ID:</span>
                        <code className="font-mono text-xs">{order._id}</code>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">User ID:</span>
                        <code className="font-mono text-xs">{order.userId}</code>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Fraud Score:</span>
                        <span className="font-medium">{order.fraudAnalysis?.score}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">Additional Info</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Items Count:</span>
                        <span className="font-medium">{order.items?.length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payment Method:</span>
                        <span className="font-medium">{order.paymentMethod || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Created At:</span>
                        <span className="font-medium">{new Date(order.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  const FraudOrderRow = ({ order }) => {
    const risk = getRiskColor(order.fraudAnalysis?.level, order.fraudAnalysis?.score);
    const RiskIcon = risk.icon;
    const isReviewed = order.fraudAnalysis?.reviewedByAdmin;

    return (
      <tr className="transition-colors border-b border-gray-100 hover:bg-gray-50/50">
        <td className="px-4 py-3">
          <div className="font-mono text-sm font-medium text-gray-900">#{order._id.slice(-8)}</div>
        </td>
        <td className="px-4 py-3">
          <code className="font-mono text-xs text-gray-600">{String(order.userId).slice(-8)}</code>
        </td>
        <td className="px-4 py-3 font-semibold text-gray-900">{CURRENCY}{order.amount}</td>
        <td className="px-4 py-3">
          <code className="font-mono text-xs text-gray-600">{order.ipAddress || 'unknown'}</code>
        </td>
        <td className="px-4 py-3">
          <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${risk.bg} ${risk.text}`}>
            <RiskIcon size={12} />
            {order.fraudAnalysis?.level?.toUpperCase()} ({order.fraudAnalysis?.score})
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex flex-wrap max-w-xs gap-1">
            {(order.fraudAnalysis?.reasons || []).slice(0, 2).map((reason, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 px-1.5 py-0.5 text-xs bg-red-50 text-red-700 rounded">
                <AlertCircle size={8} />
                {reason}
              </span>
            ))}
            {(order.fraudAnalysis?.reasons || []).length > 2 && (
              <span className="text-xs text-gray-400">+{order.fraudAnalysis.reasons.length - 2}</span>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          <span className={`inline-flex items-center gap-1 text-xs font-medium ${isReviewed ? 'text-green-600' : 'text-orange-600'}`}>
            {isReviewed ? <CheckCircle size={12} /> : <Clock size={12} />}
            {isReviewed ? 'Reviewed' : 'Pending'}
          </span>
        </td>
        <td className="px-4 py-3">
          <ActionButton
            icon={isReviewed ? XCircle : CheckCircle}
            label={isReviewed ? "Unreview" : "Review"}
            variant={isReviewed ? "secondary" : "success"}
            size="sm"
            onClick={() => markReviewed(order._id, !isReviewed)}
          />
        </td>
      </tr>
    );
  };

  const IpCard = ({ ip }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-red-100 rounded-lg">
            <MapPin size={16} className="text-red-600" />
          </div>
          <code className="font-mono text-sm font-semibold text-gray-900">{ip.ipAddress}</code>
        </div>
        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${
          ip.highestScore >= 70 ? 'bg-red-100 text-red-800' : ip.highestScore >= 40 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
        }`}>
          <Shield size={10} />
          Score: {ip.highestScore}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-2 text-center rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Orders</p>
          <p className="text-lg font-bold text-gray-900">{ip.count}</p>
        </div>
        <div className="p-2 text-center rounded-lg bg-gray-50">
          <p className="text-xs text-gray-500">Accounts</p>
          <p className="text-lg font-bold text-gray-900">{ip.uniqueAccounts}</p>
        </div>
      </div>
    </motion.div>
  );

  const MultiAccountCard = ({ item }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Users size={16} className="text-purple-600" />
        </div>
        <code className="font-mono text-sm font-semibold text-gray-900">{item.ipAddress}</code>
      </div>
      <div className="mb-2">
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-purple-800 bg-purple-100 rounded-full">
          {item.uniqueAccounts} accounts linked
        </span>
      </div>
      <div className="flex flex-wrap gap-1 mt-2">
        {item.linkedUsers.slice(0, 3).map((user, idx) => (
          <span key={idx} className="px-2 py-1 text-xs text-gray-700 bg-gray-100 rounded-lg">
            {user}
          </span>
        ))}
        {item.linkedUsers.length > 3 && (
          <span className="px-2 py-1 text-xs text-gray-500">+{item.linkedUsers.length - 3} more</span>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50/20 to-orange-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <ShieldAlert className="text-red-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Fraud Detection System</h1>
            </div>
            <p className="text-gray-600">Monitor and analyze suspicious activities across the platform</p>
          </div>
          <ActionButton
            icon={RefreshCw}
            label="Refresh Dashboard"
            onClick={fetchFraudDashboard}
            disabled={loading}
          />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
          <StatCard
            icon={AlertTriangle}
            label="Flagged Orders"
            value={stats.flaggedOrders}
            color="bg-orange-600"
            gradient="from-orange-50 to-amber-50"
            description="Awaiting review"
          />
          <StatCard
            icon={Flame}
            label="High Risk Orders"
            value={stats.highRiskOrders}
            color="bg-red-600"
            gradient="from-red-50 to-rose-50"
            description="Urgent attention needed"
          />
          <StatCard
            icon={MapPin}
            label="Suspicious IPs"
            value={stats.suspiciousIps}
            color="bg-yellow-600"
            gradient="from-yellow-50 to-amber-50"
            description="Monitor closely"
          />
          <StatCard
            icon={Users}
            label="Multi-Account IPs"
            value={stats.multiAccountIps}
            color="bg-purple-600"
            gradient="from-purple-50 to-violet-50"
            description="Potential fraud rings"
          />
        </div>

        {/* Flagged Orders Section */}
        <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-red-100 rounded-xl">
                  <AlertTriangle size={18} className="text-red-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Suspicious Order Detection</h2>
                <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                  {filteredOrders.length} orders
                </span>
              </div>
              
              <div className="flex gap-3">
                <div className="relative">
                  <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:w-64"
                  />
                </div>
                
                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Risks</option>
                  <option value="high">High Risk</option>
                  <option value="medium">Medium Risk</option>
                  <option value="low">Low Risk</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="text-blue-500 animate-spin" size={32} />
                <p className="mt-3 text-gray-500">Loading fraud data...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <ShieldCheck size={48} className="mb-3 text-green-300" />
                <p className="text-gray-500">No suspicious orders detected</p>
                <p className="mt-1 text-sm text-gray-400">All orders appear clean</p>
              </div>
            ) : (
              <>
                {/* Mobile View - Cards */}
                {isMobile ? (
                  <div className="space-y-3">
                    {filteredOrders.map((order) => (
                      <FraudOrderCard key={order._id} order={order} />
                    ))}
                  </div>
                ) : (
                  /* Desktop View - Table */
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50">
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Order</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">User</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Amount</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">IP</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Risk</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Reasons</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Reviewed</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredOrders.map((order) => (
                          <FraudOrderRow key={order._id} order={order} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* IP Tracking Section */}
        <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-yellow-100 rounded-xl">
                <Globe size={18} className="text-yellow-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">IP Tracking</h2>
              <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                {data.suspiciousIps?.length || 0} suspicious IPs
              </span>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="text-blue-500 animate-spin" size={32} />
                <p className="mt-3 text-gray-500">Loading IP data...</p>
              </div>
            ) : (data.suspiciousIps || []).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Globe size={48} className="mb-3 text-gray-300" />
                <p className="text-gray-500">No suspicious IPs detected</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(data.suspiciousIps || []).map((ip, idx) => (
                  <IpCard key={idx} ip={ip} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Multiple Account Detection Section */}
        <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-100 rounded-xl">
                <Users size={18} className="text-purple-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Multiple Account Detection</h2>
              <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                {data.multipleAccountCandidates?.length || 0} IP clusters
              </span>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="text-blue-500 animate-spin" size={32} />
                <p className="mt-3 text-gray-500">Loading account data...</p>
              </div>
            ) : (data.multipleAccountCandidates || []).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <ShieldCheck size={48} className="mb-3 text-green-300" />
                <p className="text-gray-500">No multi-account IP clusters detected</p>
                <p className="mt-1 text-sm text-gray-400">All IPs appear clean</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(data.multipleAccountCandidates || []).map((item, idx) => (
                  <MultiAccountCard key={idx} item={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FraudDetection;