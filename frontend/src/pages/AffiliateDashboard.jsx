import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';
import {
  Copy,
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  ExternalLink,
  Send,
  Wallet,
  CreditCard,
  Banknote,
  ArrowRight,
  Zap,
  Target,
  BarChart3,
  Gift,
  Award,
  Crown,
  Sparkles,
  Share2,
  Link2,
  UserPlus,
  Info
} from 'lucide-react';

const AffiliateDashboard = () => {
  const { backendUrl, token, currency } = useContext(ShopContext);
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [payout, setPayout] = useState({ amount: '', method: 'bank', accountDetails: '' });
  const [recentReferrals, setRecentReferrals] = useState([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const authHeaders = useMemo(
    () => ({ headers: { Authorization: `Bearer ${token}` } }),
    [token]
  );

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await axios.get(`${backendUrl}/api/affiliate/overview`, authHeaders);
      setOverview(response.data);
      setRecentReferrals(response.data.recentReferrals || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load affiliate dashboard');
    } finally {
      setLoading(false);
    }
  }, [token, backendUrl, authHeaders]);

  useEffect(() => { loadOverview(); }, [loadOverview]);

  const handleRequestPayout = async (e) => {
    e.preventDefault();
    const amount = Number(payout.amount);
    if (amount < (overview?.minPayoutAmount || 0)) {
      toast.error(`Minimum payout amount is ${currency}${overview?.minPayoutAmount || 0}`);
      return;
    }
    if (!payout.accountDetails.trim()) {
      toast.error('Please provide account details');
      return;
    }
    try {
      await axios.post(`${backendUrl}/api/affiliate/payout/request`, {
        amount,
        method: payout.method,
        accountDetails: payout.accountDetails,
      }, authHeaders);
      toast.success('Payout request submitted successfully');
      setPayout({ amount: '', method: payout.method, accountDetails: '' });
      loadOverview();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to request payout');
    }
  };

  const copyToClipboard = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied to clipboard!`);
    } catch {
      toast.error(`Unable to copy ${label.toLowerCase()}`);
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
          <p className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">{value}</p>
          {subtext && <p className="mt-1 text-xs text-gray-500">{subtext}</p>}
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const stats = overview?.stats || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <TrendingUp className="text-blue-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Affiliate Dashboard</h1>
            </div>
            <p className="text-gray-600">Earn commissions by referring customers to our store</p>
          </div>
          <button
            onClick={loadOverview}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <RefreshCw className="text-blue-500 animate-spin" size={40} />
            <p className="mt-4 text-gray-500">Loading affiliate dashboard...</p>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-5">
              <StatCard
                icon={Users}
                label="Total Clicks"
                value={Number(stats.clicks || 0).toLocaleString()}
                color="bg-blue-600"
                gradient="from-blue-50 to-cyan-50"
              />
              <StatCard
                icon={UserPlus}
                label="Conversions"
                value={Number(stats.conversions || 0).toLocaleString()}
                color="bg-green-600"
                gradient="from-green-50 to-emerald-50"
              />
              <StatCard
                icon={DollarSign}
                label="Total Commission"
                value={`${currency}${Number(stats.totalCommission || 0).toFixed(2)}`}
                color="bg-purple-600"
                gradient="from-purple-50 to-pink-50"
              />
              <StatCard
                icon={Wallet}
                label="Available"
                value={`${currency}${Number(stats.availableCommission || 0).toFixed(2)}`}
                color="bg-amber-600"
                gradient="from-amber-50 to-orange-50"
              />
              <StatCard
                icon={CheckCircle}
                label="Paid"
                value={`${currency}${Number(stats.paidCommission || 0).toFixed(2)}`}
                color="bg-emerald-600"
                gradient="from-emerald-50 to-teal-50"
              />
            </div>

            {/* Referral Links Section */}
            <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-100 rounded-xl">
                    <Link2 size={18} className="text-blue-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">Your Referral Links</h2>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {/* Referral Link */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Unique Referral Link
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Link2 size={16} className="text-gray-400" />
                      </div>
                      <input
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl font-mono text-gray-600"
                        readOnly
                        value={overview?.referralLink || ''}
                      />
                    </div>
                    <button
                      onClick={() => copyToClipboard(overview?.referralLink || '', 'Referral link')}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-all shadow-sm"
                    >
                      <Copy size={16} />
                      Copy Link
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Share this link with potential customers to earn commissions
                  </p>
                </div>

                {/* Affiliate Link */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Affiliate Tracking Link
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Share2 size={16} className="text-gray-400" />
                      </div>
                      <input
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl font-mono text-gray-600"
                        readOnly
                        value={overview?.affiliateLink || ''}
                      />
                    </div>
                    <button
                      onClick={() => copyToClipboard(overview?.affiliateLink || '', 'Affiliate link')}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-all shadow-sm"
                    >
                      <Copy size={16} />
                      Copy Link
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Use this link for tracking specific campaigns
                  </p>
                </div>
              </div>
            </div>

            {/* Payout Request Section */}
            <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-green-100 rounded-xl">
                    <Send size={18} className="text-green-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">Request Payout</h2>
                </div>
              </div>

              <div className="p-6">
                <div className="p-4 mb-4 border bg-amber-50 rounded-xl border-amber-200">
                  <div className="flex items-center gap-2">
                    <Info size={16} className="text-amber-600" />
                    <p className="text-sm text-amber-800">
                      Minimum payout amount: <strong>{currency}{Number(overview?.minPayoutAmount || 0).toFixed(2)}</strong>
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-amber-700">
                    Available balance: {currency}{Number(stats.availableCommission || 0).toFixed(2)}
                  </p>
                </div>

                <form onSubmit={handleRequestPayout} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Amount <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <span className="text-gray-500">{currency}</span>
                        </div>
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          placeholder="0.00"
                          value={payout.amount}
                          onChange={(e) => setPayout((prev) => ({ ...prev, amount: e.target.value }))}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Payment Method <span className="text-red-500">*</span>
                      </label>
                      <select
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        value={payout.method}
                        onChange={(e) => setPayout((prev) => ({ ...prev, method: e.target.value }))}
                      >
                        <option value="bank">🏦 Bank Transfer</option>
                        <option value="bkash">💳 bKash</option>
                        <option value="nagad">📱 Nagad</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Account Details <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      placeholder="Enter your account number / details"
                      value={payout.accountDetails}
                      onChange={(e) => setPayout((prev) => ({ ...prev, accountDetails: e.target.value }))}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!payout.amount || !payout.accountDetails}
                    className="flex items-center justify-center w-full gap-2 px-6 py-3 font-semibold text-white transition-all shadow-md bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50"
                  >
                    <Send size={18} />
                    Submit Payout Request
                  </button>
                </form>
              </div>
            </div>

            {/* Recent Referrals */}
            {recentReferrals.length > 0 && (
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-purple-100 rounded-xl">
                      <Users size={18} className="text-purple-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">Recent Referrals</h2>
                    <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                      {recentReferrals.length} referrals
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="space-y-3">
                    {recentReferrals.map((referral, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500">
                            <UserPlus size={16} className="text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{referral.customerName || 'Customer'}</p>
                            <p className="text-xs text-gray-500">{new Date(referral.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-green-600">
                            +{currency}{Number(referral.commission).toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-500 capitalize">{referral.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* How It Works Section */}
            <div className="p-6 mt-8 bg-white border border-gray-200 shadow-sm rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <Sparkles size={18} className="text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">How It Works</h3>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 mx-auto mb-3 bg-blue-100 rounded-full">
                    <Share2 size={20} className="text-blue-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">1. Share Your Link</h4>
                  <p className="text-sm text-gray-500">Share your unique referral link with friends and followers</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 mx-auto mb-3 bg-green-100 rounded-full">
                    <UserPlus size={20} className="text-green-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">2. Get Referrals</h4>
                  <p className="text-sm text-gray-500">When someone signs up and makes a purchase, you earn commission</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 mx-auto mb-3 rounded-full bg-amber-100">
                    <Wallet size={20} className="text-amber-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">3. Withdraw Earnings</h4>
                  <p className="text-sm text-gray-500">Request payout once you reach the minimum threshold</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AffiliateDashboard;