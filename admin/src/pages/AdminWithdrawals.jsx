import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import axios from "../utils/axiosConfig";
import { BACKEND_URL } from "../constants/appConstants";
import {
  DollarSign,
  Wallet,
  Users,
  Store,
  Search,
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Download,
  TrendingUp,
  TrendingDown,
  Calendar,
  Mail,
  Phone,
  Building,
  CreditCard,
  Banknote,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  FileText,
  Receipt,
  Printer,
  Copy,
  Share2
} from "lucide-react";

const STATUS_OPTIONS = ["all", "requested", "approved", "paid", "rejected"];
const STATUS_COLORS = {
  requested: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-blue-100 text-blue-800 border-blue-200",
  paid: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200"
};

const AdminWithdrawals = ({ token }) => {
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [withdrawals, setWithdrawals] = useState([]);
  const [tab, setTab] = useState("seller");
  const [expandedId, setExpandedId] = useState(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, paid: 0, rejected: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchWithdrawals = async () => {
    try {
      setLoading(true);
      const query = filterStatus !== "all" ? `?status=${filterStatus}` : "";
      const endpoint = tab === "seller"
        ? `${BACKEND_URL}/api/seller/admin/withdrawals${query}`
        : `${BACKEND_URL}/api/user/admin/cashback-withdrawals${query}`;
      const { data } = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const withdrawalsData = data.withdrawals || [];
      setWithdrawals(withdrawalsData);

      // Calculate stats
      const statsData = {
        total: withdrawalsData.length,
        pending: withdrawalsData.filter(w => w.status === 'requested').length,
        approved: withdrawalsData.filter(w => w.status === 'approved').length,
        paid: withdrawalsData.filter(w => w.status === 'paid').length,
        rejected: withdrawalsData.filter(w => w.status === 'rejected').length
      };
      setStats(statsData);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch withdrawal requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, [filterStatus, tab]);

  const filteredData = useMemo(() => {
    let filtered = [...withdrawals];
    
    // Search filter
    const q = search.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter((item) =>
        [item.sellerName, item.sellerEmail, item.businessName, item.method, item.accountDetails, item.userName, item.userEmail]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      );
    }
    
    // Date range filter
    if (dateRange.start) {
      filtered = filtered.filter(item => new Date(item.requestedAt) >= new Date(dateRange.start));
    }
    if (dateRange.end) {
      filtered = filtered.filter(item => new Date(item.requestedAt) <= new Date(dateRange.end));
    }
    
    return filtered;
  }, [withdrawals, search, dateRange]);

  const updateStatus = async (entry, status) => {
    try {
      const endpoint = tab === "seller"
        ? `${BACKEND_URL}/api/seller/admin/withdrawals/${entry.sellerId}/${entry.withdrawalId}`
        : `${BACKEND_URL}/api/user/admin/cashback-withdrawals/${entry.userId}/${entry.withdrawalId}`;

      await axios.put(endpoint, { status }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(`Withdrawal marked as ${status}`);
      fetchWithdrawals();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update withdrawal status");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const StatCard = ({ icon: Icon, label, value, color, gradient, trend, trendValue }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-1">
              {trend === 'up' ? <TrendingUp size={12} className="text-green-500" /> : <TrendingDown size={12} className="text-red-500" />}
              <span className={`text-xs ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>{trendValue}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const StatusBadge = ({ status }) => (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-800'}`}>
      {status === 'requested' && <Clock size={12} />}
      {status === 'approved' && <CheckCircle size={12} />}
      {status === 'paid' && <CheckCircle size={12} />}
      {status === 'rejected' && <XCircle size={12} />}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );

  const ActionButtons = ({ entry }) => {
    const buttons = [];
    
    if (entry.status === "requested") {
      buttons.push(
        <button
          key="approve"
          onClick={() => updateStatus(entry, "approved")}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
        >
          <CheckCircle size={12} />
          Approve
        </button>,
        <button
          key="reject"
          onClick={() => updateStatus(entry, "rejected")}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
        >
          <XCircle size={12} />
          Reject
        </button>
      );
    }
    
    if (tab === 'seller' && entry.status === "approved") {
      buttons.push(
        <button
          key="paid"
          onClick={() => updateStatus(entry, "paid")}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <DollarSign size={12} />
          Mark Paid
        </button>
      );
    }
    
    return <div className="flex flex-wrap gap-2">{buttons}</div>;
  };

  const WithdrawalCard = ({ entry }) => {
    const isExpanded = expandedId === entry.withdrawalId;
    const amount = tab === 'seller' ? entry.grossAmount : entry.amount;
    const netAmount = tab === 'seller' ? entry.netAmount : entry.amount;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md"
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center justify-center w-10 h-10 shadow-sm rounded-xl bg-gradient-to-r from-blue-500 to-purple-600">
                  {tab === 'seller' ? <Store size={18} className="text-white" /> : <Wallet size={18} className="text-white" />}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{tab === 'seller' ? entry.sellerName : entry.userName}</h3>
                  <p className="text-xs text-gray-500">{tab === 'seller' ? entry.sellerEmail : entry.userEmail}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Amount</p>
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(amount)}</p>
                </div>
                {tab === 'seller' && (
                  <>
                    <div className="p-2 rounded-lg bg-gray-50">
                      <p className="text-xs text-gray-500">Commission (10%)</p>
                      <p className="text-sm font-semibold text-orange-600">-{formatCurrency(entry.commissionAmount)}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-green-50">
                      <p className="text-xs text-gray-500">Net Payout</p>
                      <p className="text-lg font-bold text-green-600">{formatCurrency(entry.netAmount)}</p>
                    </div>
                  </>
                )}
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Method</p>
                  <p className="text-sm font-medium text-gray-700 uppercase">{entry.method}</p>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Status</p>
                  <StatusBadge status={entry.status} />
                </div>
              </div>
              
              {entry.accountDetails && (
                <div className="p-2 mt-3 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Account Details</p>
                  <p className="text-sm text-gray-700 break-all">{entry.accountDetails}</p>
                </div>
              )}
              
              <div className="flex items-center justify-between pt-2 mt-3 border-t border-gray-100">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Calendar size={12} />
                  {formatDate(entry.requestedAt)}
                </div>
                <ActionButtons entry={entry} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const WithdrawalTableRow = ({ entry }) => {
    const amount = tab === 'seller' ? entry.grossAmount : entry.amount;
    
    return (
      <tr className="transition-colors border-b border-gray-100 hover:bg-gray-50/50">
        <td className="px-4 py-3">
          <div>
            <p className="font-medium text-gray-900">{tab === 'seller' ? entry.sellerName : entry.userName}</p>
            <p className="text-xs text-gray-500">{tab === 'seller' ? entry.sellerEmail : entry.userEmail}</p>
            {tab === 'seller' && entry.businessName && (
              <p className="text-xs text-gray-400 mt-0.5">{entry.businessName}</p>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          <p className="font-medium text-gray-900 uppercase">{entry.method}</p>
          {entry.accountDetails && (
            <p className="text-xs text-gray-500 break-all max-w-[200px]">{entry.accountDetails}</p>
          )}
        </td>
        <td className="px-4 py-3 font-semibold text-gray-900">{formatCurrency(amount)}</td>
        {tab === 'seller' && (
          <td className="px-4 py-3 text-orange-600">-{formatCurrency(entry.commissionAmount)}</td>
        )}
        {tab === 'seller' && (
          <td className="px-4 py-3 font-semibold text-green-600">{formatCurrency(entry.netAmount)}</td>
        )}
        <td className="px-4 py-3"><StatusBadge status={entry.status} /></td>
        <td className="px-4 py-3 text-sm text-gray-500">{formatDate(entry.requestedAt)}</td>
        <td className="px-4 py-3"><ActionButtons entry={entry} /></td>
      </tr>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <DollarSign className="text-blue-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Withdrawals Management</h1>
            </div>
            <p className="text-gray-600">Manage seller and cashback wallet withdrawal requests</p>
          </div>
          <button
            onClick={fetchWithdrawals}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard icon={DollarSign} label="Total Requests" value={stats.total} color="bg-blue-600" gradient="from-blue-50 to-indigo-50" />
          <StatCard icon={Clock} label="Pending" value={stats.pending} color="bg-yellow-600" gradient="from-yellow-50 to-amber-50" />
          <StatCard icon={CheckCircle} label="Approved" value={stats.approved} color="bg-blue-600" gradient="from-blue-50 to-sky-50" />
          <StatCard icon={CheckCircle} label="Paid" value={stats.paid} color="bg-green-600" gradient="from-green-50 to-emerald-50" />
          <StatCard icon={XCircle} label="Rejected" value={stats.rejected} color="bg-red-600" gradient="from-red-50 to-rose-50" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1 mb-6 bg-gray-100 rounded-xl w-fit">
          <button
            onClick={() => setTab('seller')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${tab === 'seller' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <Store size={18} />
            Seller Withdrawals
          </button>
          <button
            onClick={() => setTab('cashback')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${tab === 'cashback' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <Wallet size={18} />
            Cashback Wallet
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={18} />
              <input
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
                placeholder="Search by name, email, business, method..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <select
              className="px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2.5 text-gray-600 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
            >
              <Filter size={16} />
              Date Range
              <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>
          
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-4 mt-4 border border-gray-200 bg-gray-50 rounded-xl"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">From Date</label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-sm font-medium text-gray-700">To Date</label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Withdrawals List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <RefreshCw className="text-blue-500 animate-spin" size={40} />
            <p className="mt-4 text-gray-500">Loading withdrawal requests...</p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <DollarSign size={48} className="mb-3 text-gray-300" />
            <p className="text-gray-500">No withdrawal requests found</p>
            <p className="mt-1 text-sm text-gray-400">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            {/* Mobile View - Cards */}
            {isMobile ? (
              <div className="space-y-3">
                {filteredData.map((entry) => (
                  <WithdrawalCard key={entry.withdrawalId} entry={entry} />
                ))}
              </div>
            ) : (
              /* Desktop View - Table */
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">{tab === 'seller' ? 'Seller' : 'User'}</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Method</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Amount</th>
                        {tab === 'seller' && <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Commission</th>}
                        {tab === 'seller' && <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Net</th>}
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Status</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Requested</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredData.map((entry) => (
                        <WithdrawalTableRow key={entry.withdrawalId} entry={entry} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminWithdrawals;