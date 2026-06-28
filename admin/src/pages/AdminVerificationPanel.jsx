import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { toast } from "react-toastify";
import { BACKEND_URL } from "../constants/appConstants";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  XCircle,
  BadgeCheck,
  Search,
  Filter,
  RefreshCw,
  Shield,
  UserCheck,
  Clock,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Download,
  Eye,
  Users,
  FileCheck,
  AlertCircle,
  Calendar,
  Mail,
  User,
  ShieldCheck,
  ShieldOff,
  Menu,
  X,
  TrendingUp,
  Award,
  Star,
  FileText,
  Building,
  Phone,
  MapPin,
  CreditCard
} from "lucide-react";

import { MdVerified } from "react-icons/md";

const AdminVerificationPanel = ({ token }) => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [verifiedUsers, setVerifiedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [expandedUser, setExpandedUser] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [stats, setStats] = useState({
    pending: 0,
    verified: 0,
    rejected: 0
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pendingRes, verifiedRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/admin/verification-requests`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${BACKEND_URL}/api/admin/verified-users`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
      ]);

      const pendingData = pendingRes.data.requests || [];
      const verifiedData = verifiedRes.data.users || [];

      const normalizedPendingData = pendingData.map((request) => ({
        _id: request._id,
        requestId: request._id,
        userId: request.userId?._id || null,
        name: request.userId?.name || "Unknown User",
        email: request.userId?.email || "N/A",
        phone: request.userId?.phone || "N/A",
        requestDate: request.createdAt ? new Date(request.createdAt).toLocaleDateString() : "N/A",
        deliveredOrdersCount: request.deliveredOrdersAtRequest ?? request.userId?.deliveredOrdersCount ?? 0,
        milestone: request.milestone ?? null,
        status: request.status,
        rejectionReason: request.rejectionReason || "",
        documents: request.documents || [],
        businessName: request.businessName || request.userId?.businessName || "N/A",
        businessType: request.businessType || "N/A"
      }));

      const normalizedVerifiedData = verifiedData.map((user) => ({
        _id: user._id,
        name: user.name || "Unknown User",
        email: user.email || "N/A",
        phone: user.phone || "N/A",
        verificationDate: user.verificationDate ? new Date(user.verificationDate).toLocaleDateString() : "N/A",
        joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A",
        documents: user.documents || [],
        businessName: user.businessName || "N/A",
        deliveredOrdersCount: user.deliveredOrdersCount || 0,
        totalRevenue: user.totalRevenue || 0
      }));

      setPendingRequests(normalizedPendingData);
      setVerifiedUsers(normalizedVerifiedData);
      setStats({
        pending: normalizedPendingData.length,
        verified: normalizedVerifiedData.length,
        rejected: 0
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch verification data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (requestId) => {
    try {
      await axios.put(
        `${BACKEND_URL}/api/admin/approve-verification/${requestId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("✅ Verification approved successfully!");
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to approve verification");
    }
  };

  const handleReject = async (requestId) => {
    const reason = window.prompt("Please provide a rejection reason:", "");
    if (!reason || !reason.trim()) {
      toast.error("Rejection reason is required");
      return;
    }
    try {
      await axios.put(
        `${BACKEND_URL}/api/admin/reject-verification/${requestId}`,
        { reason: reason.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("❌ Verification request rejected");
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to reject request");
    }
  };

  const handleRemove = async (userId) => {
    if (window.confirm("Are you sure you want to remove this user's verification badge?")) {
      try {
        await axios.put(
          `${BACKEND_URL}/api/admin/remove-verification/${userId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("🔓 Verification badge removed");
        fetchData();
      } catch (err) {
        console.error(err);
        toast.error("Failed to remove badge");
      }
    }
  };

  const handleBulkApprove = async () => {
    try {
      await Promise.all(
        selectedUsers.map(requestId =>
          axios.put(
            `${BACKEND_URL}/api/admin/approve-verification/${requestId}`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          )
        )
      );
      toast.success(`✅ ${selectedUsers.length} users approved successfully!`);
      setSelectedUsers([]);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to approve users");
    }
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'ascending' ? 'descending' : 'ascending'
    }));
  };

  const sortedData = (data) => {
    if (!sortConfig.key) return data;
    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key] || '';
      const bValue = b[sortConfig.key] || '';
      if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
      return 0;
    });
  };

  const filteredPendingRequests = sortedData(pendingRequests).filter(user =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.businessName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredVerifiedUsers = sortedData(verifiedUsers).filter(user =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.businessName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const toggleSelectAll = () => {
    setSelectedUsers(prev =>
      prev.length === pendingRequests.length ? [] : pendingRequests.map(user => user._id)
    );
  };

  const toggleUserExpand = (userId) => {
    setExpandedUser(prev => prev === userId ? null : userId);
  };

  const exportToCSV = (data, filename) => {
    const headers = "Name,Email,Business,Orders,Verification Date,Status\n";
    const csvContent = data.reduce((acc, user) => {
      return acc + `"${user.name}","${user.email}","${user.businessName || 'N/A'}","${user.deliveredOrdersCount || 0}","${user.verificationDate || user.requestDate || 'N/A'}","${activeTab === "pending" ? 'Pending' : 'Verified'}"\n`;
    }, headers);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    URL.revokeObjectURL(url);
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

  const ActionButton = ({ icon: Icon, label, onClick, variant = "primary", size = "md", showLabel = true, disabled = false }) => {
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
      success: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500",
      danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
      secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-500"
    };
    const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-4 py-2 text-sm", lg: "px-6 py-3 text-base" };
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 rounded-xl ${variants[variant]} ${sizes[size]} focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap`}
      >
        <Icon size={16} />
        {showLabel && label}
      </button>
    );
  };

  const DocumentList = ({ documents }) => (
    <div className="space-y-2">
      {documents && documents.length > 0 ? (
        documents.map((doc, index) => (
          <a
            key={index}
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 text-sm text-gray-700 transition-all duration-200 bg-white border border-gray-200 rounded-xl hover:shadow-md hover:border-gray-300 group"
          >
            <div className="p-2 transition-colors bg-blue-100 rounded-lg group-hover:bg-blue-200">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <span className="flex-1 font-medium">Document {index + 1}</span>
            <span className="text-xs text-gray-500">{doc.type || 'PDF'}</span>
            <Eye className="w-4 h-4 text-gray-400 transition-colors group-hover:text-blue-600" />
          </a>
        ))
      ) : (
        <div className="flex items-center gap-3 p-3 text-sm text-gray-500 bg-gray-50 rounded-xl">
          <AlertCircle className="w-4 h-4" />
          No documents submitted
        </div>
      )}
    </div>
  );

  const MobileUserCard = ({ user, type, isSelected, onSelect, onExpand, isExpanded }) => {
    const isPending = type === 'pending';
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-4 transition-all duration-200 bg-white border rounded-2xl shadow-sm ${isExpanded ? 'border-blue-300 ring-2 ring-blue-100' : 'border-gray-200'}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start flex-1 gap-3">
            {isPending && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={onSelect}
                className="flex-shrink-0 w-5 h-5 mt-1 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center justify-center flex-shrink-0 w-10 h-10 shadow-sm rounded-xl bg-gradient-to-br from-blue-500 to-blue-600">
                  <User className="text-white" size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <h4 className="text-base font-semibold text-gray-900 truncate">{user.name}</h4>
                    {!isPending && <BadgeCheck size={16} className="flex-shrink-0 text-blue-500" />}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                <span className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-lg">
                  <Calendar size={10} />
                  {isPending ? user.requestDate : user.verificationDate}
                </span>
                {user.deliveredOrdersCount > 0 && (
                  <span className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-lg">
                    <TrendingUp size={10} />
                    {user.deliveredOrdersCount} orders
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onExpand}
            className={`p-2 transition-all rounded-lg ${isExpanded ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:bg-gray-100'}`}
          >
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>

        <div className="flex gap-2 mt-4">
          {isPending ? (
            <>
              <ActionButton icon={CheckCircle} label="Approve" variant="success" size="sm" onClick={() => handleApprove(user._id)} showLabel={!isMobile} />
              <ActionButton icon={XCircle} label="Reject" variant="danger" size="sm" onClick={() => handleReject(user._id)} showLabel={!isMobile} />
            </>
          ) : (
            <ActionButton icon={ShieldOff} label="Remove Badge" variant="danger" size="sm" onClick={() => handleRemove(user.userId || user._id)} showLabel={!isMobile} />
          )}
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 overflow-hidden"
            >
              <div className="p-4 space-y-4 bg-gray-50 rounded-xl">
                <div>
                  <h5 className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-900">
                    <Building size={14} />
                    Business Information
                  </h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Business:</span><span className="font-medium">{user.businessName || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Type:</span><span className="font-medium">{user.businessType || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Orders:</span><span className="font-medium">{user.deliveredOrdersCount || 0}</span></div>
                  </div>
                </div>
                <div>
                  <h5 className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-900">
                    <FileText size={14} />
                    Documents
                  </h5>
                  <DocumentList documents={user.documents} />
                </div>
                {user.rejectionReason && (
                  <div className="p-3 text-sm text-red-700 bg-red-50 rounded-xl">
                    <strong>Rejection Reason:</strong> {user.rejectionReason}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const DesktopUserRow = ({ user, type, isSelected, onSelect, onExpand, isExpanded }) => {
    const isPending = type === 'pending';
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`transition-all duration-200 border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50 ${isExpanded ? 'bg-blue-50/30' : ''}`}
      >
        <div className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center flex-1 gap-4">
              {isPending && (
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={onSelect}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              )}
              <div className="flex items-center flex-1 gap-4">
                <div className="flex items-center justify-center w-12 h-12 shadow-sm rounded-xl bg-gradient-to-br from-blue-500 to-blue-600">
                  <User className="text-white" size={22} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{user.name}</h4>
                    {!isPending && <BadgeCheck size={16} className="text-blue-500" />}
                  </div>
                  <p className="text-sm text-gray-500">{user.email}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Calendar size={12} />{isPending ? user.requestDate : user.verificationDate}</span>
                    {user.deliveredOrdersCount > 0 && <span className="flex items-center gap-1"><TrendingUp size={12} />{user.deliveredOrdersCount} orders</span>}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isPending ? (
                <>
                  <ActionButton icon={CheckCircle} label="Approve" variant="success" size="sm" onClick={() => handleApprove(user._id)} />
                  <ActionButton icon={XCircle} label="Reject" variant="danger" size="sm" onClick={() => handleReject(user._id)} />
                </>
              ) : (
                <ActionButton icon={ShieldOff} label="Remove Badge" variant="danger" size="sm" onClick={() => handleRemove(user._id)} />
              )}
              <button onClick={onExpand} className={`p-2 rounded-lg transition-all ${isExpanded ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:bg-gray-100'}`}>
                {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-5 overflow-hidden"
              >
                <div className="grid grid-cols-2 gap-6 p-5 bg-gray-50 rounded-xl">
                  <div>
                    <h5 className="flex items-center gap-2 mb-3 font-semibold text-gray-900">
                      <Building size={16} />
                      Business Information
                    </h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex"><span className="w-32 text-gray-500">Business Name:</span><span className="font-medium">{user.businessName || 'N/A'}</span></div>
                      <div className="flex"><span className="w-32 text-gray-500">Business Type:</span><span className="font-medium">{user.businessType || 'N/A'}</span></div>
                      <div className="flex"><span className="w-32 text-gray-500">Delivered Orders:</span><span className="font-medium">{user.deliveredOrdersCount || 0}</span></div>
                      <div className="flex"><span className="w-32 text-gray-500">Phone:</span><span className="font-medium">{user.phone || 'N/A'}</span></div>
                    </div>
                  </div>
                  <div>
                    <h5 className="flex items-center gap-2 mb-3 font-semibold text-gray-900">
                      <FileText size={16} />
                      Verification Documents
                    </h5>
                    <DocumentList documents={user.documents} />
                  </div>
                </div>
                {user.rejectionReason && (
                  <div className="p-3 mt-4 text-sm text-red-700 bg-red-50 rounded-xl">
                    <strong>Rejection Reason:</strong> {user.rejectionReason}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  const UserComponent = isMobile ? MobileUserCard : DesktopUserRow;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 sm:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <ShieldCheck className="text-blue-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Verification Hub</h1>
            </div>
            <p className="text-gray-600">Manage user verification requests and trusted accounts</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ActionButton icon={Download} label="Export Report" variant="secondary" onClick={() => exportToCSV(activeTab === "pending" ? pendingRequests : verifiedUsers, activeTab === "pending" ? 'pending_requests' : 'verified_users')} />
            <ActionButton icon={RefreshCw} label="Refresh Data" onClick={fetchData} />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-3">
          <StatCard icon={Clock} label="Pending Requests" value={stats.pending} color="bg-orange-500" gradient="from-orange-50 to-amber-50" description="Awaiting review" />
          <StatCard icon={MdVerified} label="Verified Users" value={stats.verified} color="bg-green-500" gradient="from-green-50 to-emerald-50" description="Trusted accounts" />
          <StatCard icon={Shield} label="Rejected Requests" value={stats.rejected} color="bg-red-500" gradient="from-red-50 to-rose-50" description="Not approved" />
        </div>

        {/* Main Content Card */}
        <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab("pending")}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all border-b-2 ${activeTab === "pending" ? "border-blue-600 text-blue-600 bg-blue-50/50" : "border-transparent text-gray-500 hover:text-gray-700"}`}
            >
              <Users size={18} />
              Pending Requests
              <span className={`px-2 py-0.5 text-xs rounded-full ${activeTab === "pending" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}>{stats.pending}</span>
            </button>
            <button
              onClick={() => setActiveTab("verified")}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all border-b-2 ${activeTab === "verified" ? "border-green-600 text-green-600 bg-green-50/50" : "border-transparent text-gray-500 hover:text-gray-700"}`}
            >
              <BadgeCheck size={18} />
              Verified Users
              <span className={`px-2 py-0.5 text-xs rounded-full ${activeTab === "verified" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{stats.verified}</span>
            </button>
          </div>

          {/* Search and Bulk Actions */}
          <div className="p-5 border-b border-gray-200 bg-gray-50/50">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={18} />
                <input
                  type="text"
                  placeholder="Search by name, email, or business..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full py-2.5 pl-10 pr-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
              {activeTab === "pending" && selectedUsers.length > 0 && (
                <ActionButton icon={CheckCircle} label={`Approve Selected (${selectedUsers.length})`} variant="success" onClick={handleBulkApprove} />
              )}
            </div>
          </div>

          {/* Content Area */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <RefreshCw className="text-blue-500 animate-spin" size={32} />
                <div className="absolute inset-0 border-2 border-blue-200 rounded-full border-t-blue-500 animate-ping"></div>
              </div>
              <p className="mt-4 text-lg font-medium text-gray-600">Loading verification data...</p>
            </div>
          ) : (
            <div>
              {activeTab === "pending" && (
                <>
                  {filteredPendingRequests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="p-4 mb-4 bg-blue-50 rounded-2xl">
                        <Clock className="text-blue-400" size={48} />
                      </div>
                      <h3 className="text-xl font-medium text-gray-900">No Pending Requests</h3>
                      <p className="max-w-md mt-2 text-gray-600">All verification requests have been processed.</p>
                    </div>
                  ) : (
                    <>
                      {!isMobile && filteredPendingRequests.length > 0 && (
                        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50/50">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={selectedUsers.length === filteredPendingRequests.length && filteredPendingRequests.length > 0}
                              onChange={toggleSelectAll}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-600">
                              {selectedUsers.length > 0 ? `${selectedUsers.length} selected` : `Total: ${filteredPendingRequests.length} requests`}
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="divide-y divide-gray-100">
                        {filteredPendingRequests.map((user) => (
                          <UserComponent
                            key={user._id}
                            user={user}
                            type="pending"
                            isSelected={selectedUsers.includes(user._id)}
                            onSelect={() => toggleUserSelection(user._id)}
                            onExpand={() => toggleUserExpand(user._id)}
                            isExpanded={expandedUser === user._id}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}

              {activeTab === "verified" && (
                <>
                  {filteredVerifiedUsers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="p-4 mb-4 bg-green-50 rounded-2xl">
                        <UserCheck className="text-green-400" size={48} />
                      </div>
                      <h3 className="text-xl font-medium text-gray-900">No Verified Users</h3>
                      <p className="max-w-md mt-2 text-gray-600">Start approving verification requests to build your trusted community.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {filteredVerifiedUsers.map((user) => (
                        <UserComponent
                          key={user._id}
                          user={user}
                          type="verified"
                          onExpand={() => toggleUserExpand(user._id)}
                          isExpanded={expandedUser === user._id}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminVerificationPanel;