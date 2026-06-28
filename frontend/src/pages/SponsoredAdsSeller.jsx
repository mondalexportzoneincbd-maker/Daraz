import React, { useContext, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';
import {
    Rocket,
    Calendar,
    CreditCard,
    Wallet,
    CheckCircle,
    Clock,
    XCircle,
    AlertCircle,
    TrendingUp,
    Crown,
    Gem,
    Zap,
    Shield,
    Send,
    RefreshCw,
    Eye,
    Info,
    ChevronDown,
    ChevronUp,
    User,
    Hash,
    Banknote,
    Receipt
} from 'lucide-react';

const SponsoredAdsSeller = () => {
    const { backendUrl, token, user } = useContext(ShopContext);
    const [campaigns, setCampaigns] = useState([]);
    const [products, setProducts] = useState([]);
    const [settings, setSettings] = useState(null);
    const [form, setForm] = useState({
        productId: '',
        planType: 'monthly',
        paymentMethod: 'bkash',
        paymentNumber: '',
        paymentTransactionId: ''
    });
    const [loading, setLoading] = useState(false);
    const sellerCode = user?.sellerProfile?.sellerId || user?.sellerId || '';
    const [expandedCampaign, setExpandedCampaign] = useState(null);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const authHeaders = useMemo(() => ({ headers: { Authorization: `Bearer ${token}` } }), [token]);

    const fetchData = async () => {
        if (!token) return;
        try {
            const [campaignRes, productsRes, settingsRes] = await Promise.all([
                axios.get(`${backendUrl}/api/sponsored-ads/mine`, authHeaders),
                axios.get(`${backendUrl}/api/seller/products`, authHeaders),
                axios.get(`${backendUrl}/api/sponsored-ads/public-settings`)
            ]);
            setCampaigns(campaignRes.data.campaigns || []);
            setProducts(productsRes.data.products || []);
            setSettings(settingsRes?.data?.settings || null);
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to load sponsored ads data');
        }
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    const getAmount = () => {
        if (!settings) return 0;
        return form.planType === 'yearly' ? Number(settings.yearlyPrice || 3000) : Number(settings.monthlyPrice || 250);
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800 border-yellow-200', text: 'Pending Review' },
            approved: { icon: CheckCircle, color: 'bg-green-100 text-green-800 border-green-200', text: 'Approved' },
            rejected: { icon: XCircle, color: 'bg-red-100 text-red-800 border-red-200', text: 'Rejected' }
        };
        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;
        return (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${config.color}`}>
                <Icon size={12} />
                {config.text}
            </span>
        );
    };

    const submitCampaign = async (e) => {
        e.preventDefault();
        if (!form.productId) {
            toast.error('Please select a product');
            return;
        }
        if (!form.paymentNumber || !form.paymentTransactionId) {
            toast.error('Please provide payment details');
            return;
        }
        setLoading(true);
        try {
            const payload = { ...form };
            const res = await axios.post(`${backendUrl}/api/sponsored-ads/create`, payload, authHeaders);
            toast.success(res.data.message || 'Sponsorship request submitted');
            setForm({
                productId: '',
                planType: 'monthly',
                paymentMethod: 'bkash',
                paymentNumber: '',
                paymentTransactionId: ''
            });
            fetchData();
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to create sponsorship request');
        } finally {
            setLoading(false);
        }
    };

    const stats = {
        total: campaigns.length,
        active: campaigns.filter(c => c.status === 'approved' && new Date(c.endDate) > new Date()).length,
        pending: campaigns.filter(c => c.status === 'pending').length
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

    const CampaignCard = ({ campaign }) => {
        const isExpanded = expandedCampaign === campaign._id;
        const isActive = campaign.status === 'approved' && new Date(campaign.endDate) > new Date();
        const statusConfig = getStatusBadge(campaign.status);
        const StatusIcon = statusConfig.props.icon;

        // Format date helper
        const formatDate = (dateString) => {
            if (!dateString) return 'N/A';
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        };

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all ${isActive ? 'border-green-200 ring-1 ring-green-100' : 'border-gray-200'
                    }`}
            >
                <div className="p-5">
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${campaign.status === 'approved' ? 'from-green-500 to-emerald-500' :
                                        campaign.status === 'pending' ? 'from-yellow-500 to-orange-500' :
                                            'from-red-500 to-rose-500'
                                    } flex items-center justify-center shadow-md`}>
                                    <Rocket className="text-white" size={22} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">{campaign.productId?.name || 'Unknown Product'}</h3>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full capitalize bg-gray-100 text-gray-700">
                                            {campaign.planType}
                                        </span>
                                        {isActive && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700">
                                                <Zap size={10} />
                                                Active
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Campaign Info Line */}
                            <div className="mb-3 text-sm text-gray-600">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <span className="inline-flex items-center gap-1">
                                        <Hash size={12} className="text-gray-400" />
                                        Status: {getStatusBadge(campaign.status)}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Calendar size={12} className="text-gray-400" />
                                        Plan: <span className="font-medium capitalize">{campaign.planType}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Banknote size={12} className="text-gray-400" />
                                        Paid: <span className="font-medium">৳{campaign.amountPaid}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <CreditCard size={12} className="text-gray-400" />
                                        Via: <span className="font-medium uppercase">{campaign.paymentMethod}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <User size={12} className="text-gray-400" />
                                        Seller ID: <code className="px-1.5 py-0.5 text-xs font-mono bg-gray-100 rounded">{campaign.sellerCode || campaign.sellerId || 'N/A'}</code>
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Receipt size={12} className="text-gray-400" />
                                        Txn: <code className="px-1.5 py-0.5 text-xs font-mono bg-gray-100 rounded">{campaign.paymentTransactionId}</code>
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3 sm:grid-cols-4">
                                <div className="p-2 rounded-lg bg-gray-50">
                                    <p className="text-xs text-gray-500">Amount Paid</p>
                                    <p className="text-sm font-bold text-gray-900">৳{campaign.amountPaid}</p>
                                </div>
                                <div className="p-2 rounded-lg bg-gray-50">
                                    <p className="text-xs text-gray-500">Payment Method</p>
                                    <p className="text-sm font-medium text-gray-700 uppercase">{campaign.paymentMethod}</p>
                                </div>
                                <div className="p-2 rounded-lg bg-gray-50">
                                    <p className="text-xs text-gray-500">Transaction ID</p>
                                    <p className="font-mono text-xs text-gray-600 truncate">{campaign.paymentTransactionId}</p>
                                </div>
                                <div className="p-2 rounded-lg bg-gray-50">
                                    <p className="text-xs text-gray-500">Status</p>
                                    <div className="mt-1">{getStatusBadge(campaign.status)}</div>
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

                        <button
                            onClick={() => setExpandedCampaign(isExpanded ? null : campaign._id)}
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
                                className="pt-4 mt-4 border-t border-gray-100"
                            >
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="p-3 rounded-lg bg-gray-50">
                                        <p className="mb-1 text-xs font-medium text-gray-500">Payment Details</p>
                                        <div className="space-y-1 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Payment Number:</span>
                                                <span className="font-medium">{campaign.paymentNumber || 'N/A'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Transaction ID:</span>
                                                <span className="font-mono text-xs">{campaign.paymentTransactionId}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Amount:</span>
                                                <span className="font-semibold text-green-600">৳{campaign.amountPaid}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Seller ID:</span>
                                                <code className="font-mono text-xs">{campaign.sellerCode || campaign.sellerId || 'N/A'}</code>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 rounded-lg bg-gray-50">
                                        <p className="mb-1 text-xs font-medium text-gray-500">Campaign Info</p>
                                        <div className="space-y-1 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Campaign ID:</span>
                                                <code className="font-mono text-xs">{campaign._id.slice(-8)}</code>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Plan Type:</span>
                                                <span className="font-medium capitalize">{campaign.planType}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Status:</span>
                                                <span className="font-medium capitalize">{campaign.status}</span>
                                            </div>
                                            {campaign.rejectionReason && (
                                                <div className="p-2 mt-2 rounded-lg bg-red-50">
                                                    <p className="text-xs font-medium text-red-700">Rejection Reason</p>
                                                    <p className="text-xs text-red-600">{campaign.rejectionReason}</p>
                                                </div>
                                            )}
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

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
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
                        <p className="text-gray-600">Boost your products with sponsored campaigns and reach more customers</p>
                    </div>
                    <button
                        onClick={fetchData}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-3">
                    <StatCard icon={Rocket} label="Total Campaigns" value={stats.total} color="bg-purple-600" gradient="from-purple-50 to-pink-50" />
                    <StatCard icon={Zap} label="Active Campaigns" value={stats.active} color="bg-green-600" gradient="from-green-50 to-emerald-50" />
                    <StatCard icon={Clock} label="Pending Review" value={stats.pending} color="bg-yellow-600" gradient="from-yellow-50 to-amber-50" />
                </div>

                {/* Pricing Info Banner */}
                <div className="p-5 mb-8 border border-purple-100 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 rounded-xl">
                            <TrendingUp size={20} className="text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-700">Pricing Information</p>
                            <p className="text-lg font-semibold text-purple-700">
                                ৳{settings?.monthlyPrice ?? 250}/month or ৳{settings?.yearlyPrice ?? 3000}/year
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Pay via bKash, Nagad, or Rocket to <span className="font-mono font-medium">+8801790169897</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Create Campaign Form */}
                <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                    <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-purple-100 rounded-xl">
                                <Send size={18} className="text-purple-600" />
                            </div>
                            <h2 className="text-lg font-semibold text-gray-900">Create Sponsorship Request</h2>
                        </div>
                    </div>

                    <form onSubmit={submitCampaign} className="p-6 space-y-5">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {/* Product Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Select Product <span className="text-red-500">*</span>
                                </label>
                                <select
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white"
                                    value={form.productId}
                                    onChange={(e) => setForm((p) => ({ ...p, productId: e.target.value }))}
                                    required
                                >
                                    <option value="">Select a product</option>
                                    {products.map((p) => (
                                        <option key={p._id} value={p._id}>{p.name}</option>
                                    ))}
                                </select>
                                {products.length === 0 && (
                                    <p className="mt-1 text-xs text-amber-600">
                                        No products found. Please add products first.
                                    </p>
                                )}
                            </div>

                            {/* Plan Type */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Plan Type <span className="text-red-500">*</span>
                                </label>
                                <div className="flex gap-3 p-1 bg-gray-100 rounded-xl">
                                    <button
                                        type="button"
                                        onClick={() => setForm(p => ({ ...p, planType: 'monthly' }))}
                                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${form.planType === 'monthly'
                                                ? 'bg-white text-purple-600 shadow-sm'
                                                : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <Calendar size={16} />
                                        Monthly - ৳{settings?.monthlyPrice ?? 250}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setForm(p => ({ ...p, planType: 'yearly' }))}
                                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${form.planType === 'yearly'
                                                ? 'bg-white text-purple-600 shadow-sm'
                                                : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <Crown size={16} />
                                        Yearly - ৳{settings?.yearlyPrice ?? 3000}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {/* Payment Method */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Payment Method <span className="text-red-500">*</span>
                                </label>
                                <select
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white"
                                    value={form.paymentMethod}
                                    onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                                >
                                    {(settings?.supportedPaymentMethods || ['bkash', 'nagad', 'rocket']).map((method) => (
                                        <option key={method} value={method}>{method.toUpperCase()}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Payment Number */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Your Payment Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                    placeholder="e.g., 01XXXXXXXXX"
                                    value={form.paymentNumber}
                                    onChange={(e) => setForm((p) => ({ ...p, paymentNumber: e.target.value }))}
                                    required
                                />
                            </div>
                        </div>

                        {/* Transaction ID & Seller ID */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Payment Transaction ID <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                    placeholder="Enter transaction ID from your payment"
                                    value={form.paymentTransactionId}
                                    onChange={(e) => setForm((p) => ({ ...p, paymentTransactionId: e.target.value }))}
                                    required
                                />
                            </div>

                            {/* Seller ID Display */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    Seller ID <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-600 font-mono"
                                        value={sellerCode || 'Seller ID not available'}
                                        readOnly
                                        disabled
                                    />
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                        <Shield size={16} className="text-green-500" />
                                    </div>
                                </div>
                                {!sellerCode && (
                                    <p className="mt-2 text-sm text-red-600">
                                        ⚠️ Seller ID is required before submitting a sponsored ad payment. Please contact support.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Amount and Payment Info */}
                        <div className="p-4 space-y-3 bg-gray-50 rounded-xl">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-700">Amount to Pay:</span>
                                <span className="text-2xl font-bold text-purple-600">৳{getAmount()}</span>
                            </div>
                            <div className="pt-3 border-t border-gray-200">
                                <p className="text-sm text-gray-600">
                                    <span className="font-medium">Payment Instructions:</span> Send payment to <span className="font-mono font-medium">+8801790169897</span> (bKash/Nagad/Rocket)
                                </p>
                                {sellerCode && (
                                    <p className="mt-2 text-sm text-gray-600">
                                        <span className="font-medium">Reference:</span> Use Seller ID <code className="px-1.5 py-0.5 font-mono text-xs bg-white rounded">{sellerCode}</code> as your payment reference for secure verification.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading || !sellerCode}
                            className="flex items-center justify-center w-full gap-2 px-6 py-3 text-white transition-all shadow-md bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <RefreshCw size={18} className="animate-spin" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <Send size={18} />
                                    Submit Sponsorship Request
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Campaigns List */}
                <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                    <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-purple-100 rounded-xl">
                                <Rocket size={18} className="text-purple-600" />
                            </div>
                            <h2 className="text-lg font-semibold text-gray-900">My Campaigns</h2>
                            <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                                {campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                    </div>

                    <div className="p-6">
                        {campaigns.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Rocket size={48} className="mb-3 text-gray-300" />
                                <p className="text-gray-500">No campaigns yet</p>
                                <p className="mt-1 text-sm text-gray-400">Create your first sponsored campaign above</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {campaigns.map((campaign) => (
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

export default SponsoredAdsSeller;