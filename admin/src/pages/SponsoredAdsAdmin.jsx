import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiService from '../services/apiService';
import { toast } from 'react-toastify';
import {
  TrendingUp,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  RefreshCw,
  AlertCircle,
  Zap,
  Rocket,
  Target,
  Users,
  BarChart3,
  CreditCard,
  Phone,
  Mail,
  Building,
  FileText,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Download,
  Printer,
  MoreVertical,
  Shield,
  Award,
  Crown,
  Gem,
  Sparkles,
  Wallet,
  Banknote,
  Receipt,
  TrendingDown,
  User,
  Hash,
  IdCard
} from 'lucide-react';

const SponsoredAdsAdmin = () => {
  const [settings, setSettings] = useState({ monthlyPrice: 250, yearlyPrice: 3000 });
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlan, setFilterPlan] = useState('all');
  const [expandedCampaign, setExpandedCampaign] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0, active: 0 });
  const [searchType, setSearchType] = useState('all'); // 'all', 'sellerId', 'email', 'name', 'product', 'transaction'

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [settingsRes, campaignsRes] = await Promise.all([
        apiService.sponsoredAds.getSettings(),
        apiService.sponsoredAds.getCampaigns()
      ]);
      setSettings(settingsRes.settings || { monthlyPrice: 250, yearlyPrice: 3000 });
      const campaignsData = campaignsRes.campaigns || [];
      setCampaigns(campaignsData);

      // Calculate stats
      setStats({
        total: campaignsData.length,
        pending: campaignsData.filter(c => c.status === 'pending').length,
        approved: campaignsData.filter(c => c.status === 'approved').length,
        rejected: campaignsData.filter(c => c.status === 'rejected').length,
        active: campaignsData.filter(c => c.status === 'approved' && new Date(c.endDate) > new Date()).length
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load sponsored ads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      await apiService.sponsoredAds.updateSettings({
        monthlyPrice: Number(settings.monthlyPrice),
        yearlyPrice: Number(settings.yearlyPrice)
      });
      toast.success('Pricing updated successfully');
      load();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update pricing');
    } finally {
      setSavingSettings(false);
    }
  };

  const updateCampaign = async (id, status) => {
    if (!['approved', 'rejected'].includes(status)) return;

    try {
      await apiService.sponsoredAds.updateCampaignStatus(id, status);
      toast.success(`Campaign ${status} successfully`);
      load();
    } catch (error) {
      toast.error(error?.response?.data?.message || `Failed to ${status} campaign`);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock size={12} />;
      case 'approved': return <CheckCircle size={12} />;
      case 'rejected': return <XCircle size={12} />;
      default: return <AlertCircle size={12} />;
    }
  };

  const getPlanIcon = (plan) => {
    return plan === 'monthly' ? <Calendar size={14} /> : <Crown size={14} />;
  };

  const filteredCampaigns = () => {
    let filtered = [...campaigns];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(c => {
        // Get seller information
        const sellerId = c.sellerCode || c.sellerProfile?.sellerId || c.sellerId?._id || '';
        const sellerEmail = c.sellerId?.email || '';
        const sellerName = c.sellerId?.name || c.sellerProfile?.businessName || '';
        const productName = c.productId?.name || '';
        const transactionId = c.paymentTransactionId || '';

        // Search based on selected search type
        switch (searchType) {
          case 'sellerId':
            return sellerId.toLowerCase().includes(term);
          case 'email':
            return sellerEmail.toLowerCase().includes(term);
          case 'name':
            return sellerName.toLowerCase().includes(term);
          case 'product':
            return productName.toLowerCase().includes(term);
          case 'transaction':
            return transactionId.toLowerCase().includes(term);
          default:
            return sellerId.toLowerCase().includes(term) ||
                   sellerEmail.toLowerCase().includes(term) ||
                   sellerName.toLowerCase().includes(term) ||
                   productName.toLowerCase().includes(term) ||
                   transactionId.toLowerCase().includes(term);
        }
      });
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(c => c.status === filterStatus);
    }

    if (filterPlan !== 'all') {
      filtered = filtered.filter(c => c.planType === filterPlan);
    }

    return filtered;
  };

  const StatCard = ({ icon: Icon, label, value, color, gradient }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md cursor-pointer`}
      onClick={() => {
        if (label === 'Pending') setFilterStatus('pending');
        if (label === 'Approved') setFilterStatus('approved');
        if (label === 'Rejected') setFilterStatus('rejected');
      }}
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

  const CampaignCard = ({ campaign }) => {
    const isExpanded = expandedCampaign === campaign._id;
    const isActive = campaign.status === 'approved' && new Date(campaign.endDate) > new Date();

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md"
      >
        <div className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-12 h-12 shadow-sm rounded-xl bg-gradient-to-r from-purple-500 to-pink-600">
                  <Rocket size={22} className="text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{campaign.productId?.name || 'Unknown Product'}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">{campaign.sellerId?.name || campaign.sellerId?.email || 'Unknown Seller'}</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(campaign.status)}`}>
                      {getStatusIcon(campaign.status)}
                      {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                    </span>
                    {isActive && campaign.status === 'approved' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700">
                        <Zap size={10} />
                        Active
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Seller Info Line */}
              <div className="flex flex-wrap items-center gap-3 mb-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Hash size={12} className="text-gray-400" />
                  Seller ID: <code className="px-1.5 py-0.5 font-mono bg-gray-100 rounded">{campaign.sellerCode || campaign.sellerProfile?.sellerId || campaign.sellerId?._id?.slice(-8) || 'N/A'}</code>
                </span>
                <span className="flex items-center gap-1">
                  <Mail size={12} className="text-gray-400" />
                  Email: {campaign.sellerId?.email || 'N/A'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3 sm:grid-cols-4">
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Plan</p>
                  <p className="flex items-center gap-1 text-sm font-semibold text-gray-900 capitalize">
                    {getPlanIcon(campaign.planType)}
                    {campaign.planType}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Amount Paid</p>
                  <p className="text-sm font-semibold text-green-600">{formatCurrency(campaign.amountPaid)}</p>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Payment Method</p>
                  <p className="text-sm font-medium text-gray-700 uppercase">{campaign.paymentMethod || 'N/A'}</p>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Transaction ID</p>
                  <p className="font-mono text-xs text-gray-600 truncate">{campaign.paymentTransactionId || 'N/A'}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  Start: {formatDate(campaign.startDate)}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  End: {formatDate(campaign.endDate)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  Applied: {formatDate(campaign.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex gap-1">
              <button
                onClick={() => setExpandedCampaign(isExpanded ? null : campaign._id)}
                className="p-1.5 text-gray-400 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
          </div>

          {campaign.status === 'pending' && (
            <div className="flex gap-2 pt-3 mt-4 border-t border-gray-100">
              <button
                onClick={() => updateCampaign(campaign._id, 'approved')}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm"
              >
                <CheckCircle size={14} />
                Approve Campaign
              </button>
              <button
                onClick={() => updateCampaign(campaign._id, 'rejected')}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all shadow-sm"
              >
                <XCircle size={14} />
                Reject Campaign
              </button>
            </div>
          )}

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="pt-4 mt-4 border-t border-gray-100"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-2 text-xs font-medium text-gray-500">Payment Details</p>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payment Number:</span>
                        <span className="font-medium">{campaign.paymentNumber || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Transaction ID:</span>
                        <span className="font-mono text-xs">{campaign.paymentTransactionId || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Seller ID:</span>
                        <code className="font-mono text-xs">{campaign.sellerCode || campaign.sellerProfile?.sellerId || campaign.sellerId?._id?.slice(-8) || 'N/A'}</code>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Amount:</span>
                        <span className="font-semibold text-green-600">{formatCurrency(campaign.amountPaid)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-2 text-xs font-medium text-gray-500">Seller Information</p>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        <User size={12} className="text-gray-400" />
                        <span>{campaign.sellerId?.name || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail size={12} className="text-gray-400" />
                        <span>{campaign.sellerId?.email || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone size={12} className="text-gray-400" />
                        <span>{campaign.sellerId?.phone || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Hash size={12} className="text-gray-400" />
                        <span>Seller ID: <code className="font-mono text-xs">{campaign.sellerCode || campaign.sellerProfile?.sellerId || 'N/A'}</code></span>
                      </div>
                      {campaign.sellerProfile?.businessName && (
                        <div className="flex items-center gap-2">
                          <Building size={12} className="text-gray-400" />
                          <span>{campaign.sellerProfile?.businessName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {campaign.rejectionReason && (
                    <div className="p-3 rounded-lg bg-red-50 sm:col-span-2">
                      <p className="mb-1 text-xs font-medium text-red-700">Rejection Reason</p>
                      <p className="text-sm text-red-600">{campaign.rejectionReason}</p>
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

  const filtered = filteredCampaigns();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50/20 to-pink-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <Rocket className="text-purple-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Sponsored Ads</h1>
            </div>
            <p className="text-gray-600">Manage sponsored product campaigns and pricing</p>
          </div>
          <button
            onClick={load}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-5">
          <StatCard icon={Rocket} label="Total" value={stats.total} color="bg-purple-600" gradient="from-purple-50 to-pink-50" />
          <StatCard icon={Clock} label="Pending" value={stats.pending} color="bg-yellow-600" gradient="from-yellow-50 to-amber-50" />
          <StatCard icon={CheckCircle} label="Approved" value={stats.approved} color="bg-green-600" gradient="from-green-50 to-emerald-50" />
          <StatCard icon={XCircle} label="Rejected" value={stats.rejected} color="bg-red-600" gradient="from-red-50 to-rose-50" />
          <StatCard icon={Zap} label="Active" value={stats.active} color="bg-blue-600" gradient="from-blue-50 to-cyan-50" />
        </div>

        {/* Pricing Settings */}
        <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 rounded-xl">
                <DollarSign size={18} className="text-blue-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Pricing Settings</h2>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Monthly Price (BDT)</label>
                <div className="relative">
                  <span className="absolute text-gray-500 transform -translate-y-1/2 left-3 top-1/2">৳</span>
                  <input
                    className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    type="number"
                    value={settings.monthlyPrice}
                    onChange={(e) => setSettings((p) => ({ ...p, monthlyPrice: Number(e.target.value) }))}
                    placeholder="Monthly price"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Yearly Price (BDT)</label>
                <div className="relative">
                  <span className="absolute text-gray-500 transform -translate-y-1/2 left-3 top-1/2">৳</span>
                  <input
                    className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    type="number"
                    value={settings.yearlyPrice}
                    onChange={(e) => setSettings((p) => ({ ...p, yearlyPrice: Number(e.target.value) }))}
                    placeholder="Yearly price"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <button
                  className="w-full px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-sm disabled:opacity-50"
                  onClick={saveSettings}
                  disabled={savingSettings}
                >
                  {savingSettings ? <RefreshCw size={16} className="mx-auto animate-spin" /> : 'Save Settings'}
                </button>
              </div>
            </div>

            <div className="p-3 mt-4 rounded-lg bg-blue-50">
              <p className="text-sm text-blue-800">
                💡 Pricing updates will apply to new campaign purchases. Existing campaigns will not be affected.
              </p>
            </div>
          </div>
        </div>

        {/* Campaigns Section */}
        <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 rounded-xl">
                  <Target size={18} className="text-purple-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Campaign Requests</h2>
                <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                  {filtered.length} campaigns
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

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="pt-4 mt-4 border-t border-gray-200"
                >
                  <div className="grid grid-cols-1 gap-4">
                    {/* Search Type Selector */}
                    <div className="flex flex-wrap gap-2">
                      <div className="flex-1 min-w-[150px]">
                        <label className="block mb-1 text-xs font-medium text-gray-500">Search By</label>
                        <select
                          value={searchType}
                          onChange={(e) => setSearchType(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                        >
                          <option value="all">All Fields</option>
                          <option value="sellerId">Seller ID</option>
                          <option value="email">Email Address</option>
                          <option value="name">Seller Name</option>
                          <option value="product">Product Name</option>
                          <option value="transaction">Transaction ID</option>
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block mb-1 text-xs font-medium text-gray-500">Search</label>
                        <div className="relative">
                          <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                          <input
                            type="text"
                            placeholder={
                              searchType === 'sellerId' ? 'Search by Seller ID...' :
                              searchType === 'email' ? 'Search by Email...' :
                              searchType === 'name' ? 'Search by Seller Name...' :
                              searchType === 'product' ? 'Search by Product Name...' :
                              searchType === 'transaction' ? 'Search by Transaction ID...' :
                              'Search by Seller ID, Email, Name, Product or Transaction...'
                            }
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>

                      <select
                        value={filterPlan}
                        onChange={(e) => setFilterPlan(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="all">All Plans</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="text-purple-500 animate-spin" size={32} />
                <p className="mt-3 text-gray-500">Loading campaigns...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Rocket size={48} className="mb-3 text-gray-300" />
                <p className="text-gray-500">No campaign requests found</p>
                <p className="mt-1 text-sm text-gray-400">Campaigns will appear here when sellers submit requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((campaign) => (
                  <CampaignCard key={campaign._id} campaign={campaign} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SponsoredAdsAdmin;