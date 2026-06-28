import React, { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ShopContext } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift, Truck, Clock, Crown, Star, Check, Calendar,
  RefreshCw, AlertCircle, ExternalLink, Wallet,
  CreditCard, Banknote, ArrowRight, TrendingUp,
  Award, Zap, Shield, Coins, Percent, Gem, Sparkles
} from 'lucide-react';

const rewardOptions = [
  {
    id: 'discount',
    label: '10% Off Coupon',
    cost: 100,
    icon: <Gift size={20} />,
    description: 'Save on your next purchase',
    type: 'coupon',
    color: 'from-purple-500 to-pink-500',
    bgColor: 'from-purple-50 to-pink-50'
  },
  {
    id: 'shipping',
    label: 'Free Shipping',
    cost: 50,
    icon: <Truck size={20} />,
    description: 'Free delivery on your order',
    type: 'shipping',
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'from-blue-50 to-cyan-50'
  },
  {
    id: 'early',
    label: 'Early Access',
    cost: 200,
    icon: <Clock size={20} />,
    description: 'Shop new collections first',
    type: 'early_access',
    color: 'from-amber-500 to-orange-500',
    bgColor: 'from-amber-50 to-orange-50'
  },
];

const getTierStyles = (tier) => {
  const styles = {
    Silver: { text: 'text-gray-700', bg: 'bg-gray-100', border: 'border-gray-200', icon: Shield, color: 'text-gray-600' },
    Gold: { text: 'text-yellow-800', bg: 'bg-yellow-100', border: 'border-yellow-200', icon: Award, color: 'text-yellow-600' },
    Platinum: { text: 'text-blue-800', bg: 'bg-blue-100', border: 'border-blue-200', icon: Gem, color: 'text-blue-600' }
  };
  return styles[tier] || styles.Silver;
};

const LoyaltyPoints = () => {
  const {
    user,
    backendUrl,
    token,
    fetchUserProfile,
    fetchCart,
    fetchPersonalCoupons,
    updateUserPartial,
    fetchFreeShippingData
  } = useContext(ShopContext);

  const [redeeming, setRedeeming] = useState(null);
  const [activeFreeShipping, setActiveFreeShipping] = useState(null);
  const [freeShippingCoupons, setFreeShippingCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userPoints, setUserPoints] = useState(Number.isFinite(Number(user?.loyaltyPoints)) ? Number(user?.loyaltyPoints) : 0);
  const [lastRedemption, setLastRedemption] = useState(null);
  const [debugInfo, setDebugInfo] = useState(null);
  const [cashbackWallet, setCashbackWallet] = useState({ available: 0, pending: 0, withdrawn: 0, totalEarned: 0 });
  const [cashbackHistory, setCashbackHistory] = useState([]);
  const [convertPoints, setConvertPoints] = useState(100);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('bank');
  const [withdrawAccount, setWithdrawAccount] = useState('');
  const [withdrawOtp, setWithdrawOtp] = useState('');
  const [activeTab, setActiveTab] = useState('rewards');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Update userPoints when user changes
  useEffect(() => {
    if (user && user.loyaltyPoints !== undefined && user.loyaltyPoints !== null) {
      const normalized = Number(user.loyaltyPoints);
      setUserPoints(Number.isFinite(normalized) && normalized > 0 ? normalized : 0);
    } else {
      setUserPoints(0);
    }
  }, [user?.loyaltyPoints]);

  // Fetch free shipping data
  useEffect(() => {
    if (user && token) {
      loadFreeShippingData();
      loadCashbackWallet();
    }
  }, [user, token]);

  const loadCashbackWallet = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/user/cashback/wallet`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.data?.success) {
        setCashbackWallet(response.data.wallet || { available: 0, pending: 0, withdrawn: 0, totalEarned: 0 });
        setCashbackHistory(response.data.history || []);
      }
    } catch (error) {
      console.error('Cashback wallet load error:', error);
    }
  };

  const loadFreeShippingData = async () => {
    try {
      setLoading(true);

      const activeResponse = await axios.get(`${backendUrl}/api/coupon/free-shipping/active`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (activeResponse.data.success) {
        if (activeResponse.data.activeCoupons && activeResponse.data.activeCoupons.length > 0) {
          const firstActive = activeResponse.data.activeCoupons[0];
          setActiveFreeShipping({
            couponCode: firstActive.code,
            expiresAt: firstActive.expirationDate,
            description: firstActive.description || 'Free Shipping Reward',
            type: 'coupon'
          });
        } else if (activeResponse.data.hasLegacyFreeShipping) {
          setActiveFreeShipping({
            couponCode: 'LEGACY_FREE_SHIPPING',
            expiresAt: null,
            description: 'Legacy Free Shipping',
            type: 'legacy'
          });
        } else {
          setActiveFreeShipping(null);
        }
      }

      const couponsResponse = await axios.get(`${backendUrl}/api/coupon/free-shipping/my-coupons`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (couponsResponse.data.success) {
        setFreeShippingCoupons(couponsResponse.data.coupons);
      }

    } catch (error) {
      console.error('Error loading free shipping data:', error);
      toast.error('Failed to load free shipping information');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const points = userPoints;
  const tier = user.membershipTier || 'Silver';
  const tierStyle = getTierStyles(tier);
  const TierIcon = tierStyle.icon;

  const redeem = async (reward) => {
    try {
      setRedeeming(reward);
      const rewardCost = rewardOptions.find(r => r.id === reward)?.cost || 0;

      if (points < rewardCost) {
        toast.error(`Insufficient points. You need ${rewardCost} points but have only ${points}`);
        setRedeeming(null);
        return;
      }

      const confirm = window.confirm(
        `Redeem ${rewardCost} points for ${reward === 'shipping' ? 'free shipping' :
          reward === 'discount' ? '10% discount coupon' : 'early access'}?\n\n` +
        `This will deduct ${rewardCost} points from your balance.`
      );

      if (!confirm) {
        setRedeeming(null);
        return;
      }

      const currentPoints = points;

      const res = await axios.post(
        `${backendUrl}/api/user/redeem-loyalty`,
        { reward },
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (res.data.success) {
        const newPoints = res.data.updatedPoints || Math.max(0, currentPoints - rewardCost);

        setUserPoints(newPoints);
        setLastRedemption({
          reward,
          pointsCost: rewardCost,
          oldPoints: currentPoints,
          newPoints: newPoints,
          timestamp: new Date().toISOString(),
          couponCode: res.data.coupon
        });

        if (updateUserPartial) {
          updateUserPartial({ loyaltyPoints: newPoints });
        }

        toast.success(res.data.message);

        if (reward === 'discount') {
          if (fetchPersonalCoupons) await fetchPersonalCoupons();
          if (res.data.coupon) toast.info(`Your coupon code: ${res.data.coupon}`);
        } else if (reward === 'shipping') {
          await loadFreeShippingData();
          if (fetchCart) await fetchCart();
          if (fetchFreeShippingData) await fetchFreeShippingData();
          if (res.data.coupon) toast.info(`Free shipping coupon created! Code: ${res.data.coupon}`);
        }

        setTimeout(async () => {
          try {
            await fetchUserProfile();
          } catch (err) {
            console.error('Error refreshing profile:', err);
          }
        }, 1000);

      } else {
        toast.error(res.data.message || 'Redemption failed');
      }
    } catch (err) {
      console.error('Redemption error:', err);
      toast.error(err.response?.data?.message || 'Redemption failed');
    } finally {
      setRedeeming(null);
    }
  };

  const debugCheckCoupons = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/coupon/debug/user-coupons`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setDebugInfo(res.data);
      toast.info(`Debug: ${res.data.coupons?.byType?.free_shipping?.length || 0} free shipping coupons`);
    } catch (error) {
      console.error('Debug error:', error);
      toast.error('Debug check failed');
    }
  };

  const refreshPoints = async () => {
    try {
      await fetchUserProfile();
      toast.success('Points refreshed');
    } catch (error) {
      console.error('Error refreshing points:', error);
      toast.error('Failed to refresh points');
    }
  };

  const isShippingActive = Boolean(
    activeFreeShipping &&
    (activeFreeShipping.couponCode === 'LEGACY_FREE_SHIPPING' ||
      (activeFreeShipping.couponCode && activeFreeShipping.type === 'coupon'))
  );

  const getDaysRemaining = () => {
    if (!activeFreeShipping || !activeFreeShipping.expiresAt) return null;
    const expires = new Date(activeFreeShipping.expiresAt);
    const today = new Date();
    const diffTime = expires - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const daysRemaining = getDaysRemaining();
  const formatDate = (dateString) => {
    if (!dateString) return 'No expiry';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const tierThresholds = { Silver: 0, Gold: 500, Platinum: 1000 };
  const nextTierPoints = tier === 'Silver' ? tierThresholds.Gold : tier === 'Gold' ? tierThresholds.Platinum : tierThresholds.Platinum;
  const pointsToNextTier = Math.max(nextTierPoints - points, 0);

  const convertToCashback = async () => {
    try {
      const response = await axios.post(`${backendUrl}/api/user/cashback/convert`, 
        { points: Number(convertPoints) }, 
        { withCredentials: true, headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (response.data?.success) {
        toast.success(response.data.message);
        setUserPoints(Number(response.data.loyaltyPoints || 0));
        await fetchUserProfile?.();
        await loadCashbackWallet();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to convert points');
    }
  };

  const requestCashbackWithdraw = async () => {
    const amount = Number(withdrawAmount);
    const normalizedAccount = String(withdrawAccount || '').trim();

    if (!Number.isFinite(amount) || amount < 50) {
      toast.error('Minimum withdrawal amount is ৳50');
      return;
    }

    if (!normalizedAccount) {
      toast.error('Please provide your withdrawal account details');
      return;
    }

    if (!user?.twoFactorEnabled) {
      toast.error('Enable 2FA in your profile before requesting cashback withdrawal');
      return;
    }
    try {
      await axios.post(`${backendUrl}/api/user/cashback/withdraw/request`, {
        amount,
        method: withdrawMethod,
        accountDetails: normalizedAccount,
      }, { withCredentials: true, headers: token ? { Authorization: `Bearer ${token}` } : {} });
      toast.success('OTP sent to your email. Enter OTP to confirm withdrawal.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to request withdrawal');
    }
  };

  const verifyCashbackWithdraw = async () => {
    try {
      await axios.post(`${backendUrl}/api/user/cashback/withdraw/verify`, 
        { otp: withdrawOtp }, 
        { withCredentials: true, headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      toast.success('Withdrawal request submitted for admin approval');
      setWithdrawOtp('');
      setWithdrawAmount('');
      await loadCashbackWallet();
      await fetchUserProfile?.();
    } catch (error) {
      toast.error(error.response?.data?.message || 'OTP verification failed');
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="p-4 bg-white border border-gray-200 shadow-sm rounded-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <Crown className="text-amber-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Loyalty Rewards</h1>
            </div>
            <p className="text-gray-600">Earn points, unlock rewards, and save money</p>
          </div>
          <button
            onClick={refreshPoints}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh Points
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
          <StatCard icon={Star} label="Total Points" value={points} color="bg-amber-500" />
          <StatCard icon={Award} label="Member Tier" value={tier} color="bg-purple-500" />
          <StatCard icon={Wallet} label="Cashback" value={`৳${cashbackWallet.available || 0}`} color="bg-green-500" />
          <StatCard icon={TrendingUp} label="Next Tier" value={`${pointsToNextTier} pts`} color="bg-blue-500" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1 mb-6 bg-gray-100 rounded-xl w-fit">
          {[
            { id: 'rewards', label: 'Rewards', icon: Gift },
            { id: 'cashback', label: 'Cashback Wallet', icon: Wallet },
            { id: 'history', label: 'Activity', icon: Clock }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-amber-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Rewards Tab */}
        {activeTab === 'rewards' && (
          <>
            {/* Tier Progress Card */}
            <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-center gap-2">
                  <div className={`p-2 ${tierStyle.bg} rounded-xl`}>
                    <TierIcon size={18} className={tierStyle.color} />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">Your Tier: {tier}</h2>
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between mb-2 text-sm text-gray-600">
                  <span>Progress to next tier</span>
                  <span>{points} / {nextTierPoints} points</span>
                </div>
                <div className="w-full h-3 overflow-hidden bg-gray-200 rounded-full">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((points / nextTierPoints) * 100, 100)}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                  />
                </div>
                <p className="mt-3 text-sm text-gray-600">
                  {pointsToNextTier > 0
                    ? `Earn ${pointsToNextTier} more points to reach ${tier === 'Silver' ? 'Gold' : tier === 'Gold' ? 'Platinum' : 'Platinum'} tier`
                    : 'Congratulations! You\'ve reached the highest tier!'}
                </p>
              </div>
            </div>

            {/* Rewards Grid */}
            <div className="grid grid-cols-1 gap-6 mb-8 sm:grid-cols-2 lg:grid-cols-3">
              {rewardOptions.map(({ id, label, cost, icon, description, type, color, bgColor }) => {
                const canRedeem = points >= cost && !(id === 'shipping' && isShippingActive);
                const isShippingItem = id === 'shipping';

                return (
                  <motion.div
                    key={id}
                    whileHover={canRedeem ? { scale: 1.02 } : {}}
                    className={`overflow-hidden rounded-2xl border transition-all ${
                      canRedeem
                        ? 'bg-white border-gray-200 hover:shadow-lg cursor-pointer'
                        : 'bg-gray-50 border-gray-200 opacity-75'
                    } ${isShippingItem && isShippingActive ? 'border-green-300 bg-green-50' : ''}`}
                    onClick={() => canRedeem && redeem(id)}
                  >
                    <div className={`p-1 bg-gradient-to-r ${color}`}></div>
                    <div className="p-5">
                      <div className="flex items-start gap-4 mb-4">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${bgColor}`}>
                          {icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{label}</h3>
                          <p className="text-sm text-gray-500">{description}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-1">
                          <Star size={14} className="text-amber-500" />
                          <span className="text-sm font-medium text-gray-700">{cost} points</span>
                        </div>
                        <button
                          disabled={!canRedeem || redeeming === id}
                          className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                            canRedeem
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-md'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          } ${redeeming === id ? 'opacity-50' : ''}`}
                        >
                          {isShippingItem && isShippingActive
                            ? 'Active'
                            : redeeming === id
                              ? 'Processing...'
                              : 'Redeem Now'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Active Free Shipping Banner */}
            {isShippingActive && activeFreeShipping && (
              <div className="p-6 border border-green-200 rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-green-100 rounded-xl">
                      <Truck size={24} className="text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-green-900">Active Free Shipping Reward</h4>
                      <p className="text-sm text-green-700 mt-0.5">
                        Free shipping will be automatically applied to your next eligible order.
                      </p>
                      {activeFreeShipping.couponCode && activeFreeShipping.couponCode !== 'LEGACY_FREE_SHIPPING' && (
                        <p className="mt-1 text-xs text-green-800">
                          Code: <code className="px-2 py-0.5 bg-green-100 rounded font-mono">{activeFreeShipping.couponCode}</code>
                        </p>
                      )}
                    </div>
                  </div>
                  {activeFreeShipping.expiresAt && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-white shadow-sm rounded-xl">
                      <Calendar size={16} className="text-green-600" />
                      <div>
                        <div className="text-sm font-semibold text-green-900">{daysRemaining} days left</div>
                        <div className="text-xs text-green-600">Expires {formatDate(activeFreeShipping.expiresAt)}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Cashback Tab */}
        {activeTab === 'cashback' && (
          <div className="space-y-6">
            {/* Wallet Balance Card */}
            <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-green-100 rounded-xl">
                    <Wallet size={18} className="text-green-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">Cashback Wallet</h2>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6 sm:grid-cols-4">
                  <div className="p-3 text-center bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500">Available</p>
                    <p className="text-xl font-bold text-green-600">৳{Number(cashbackWallet.available || 0).toFixed(2)}</p>
                  </div>
                  <div className="p-3 text-center bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500">Pending</p>
                    <p className="text-xl font-bold text-yellow-600">৳{Number(cashbackWallet.pending || 0).toFixed(2)}</p>
                  </div>
                  <div className="p-3 text-center bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500">Withdrawn</p>
                    <p className="text-xl font-bold text-gray-700">৳{Number(cashbackWallet.withdrawn || 0).toFixed(2)}</p>
                  </div>
                  <div className="p-3 text-center bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500">Total Earned</p>
                    <p className="text-xl font-bold text-blue-600">৳{Number(cashbackWallet.totalEarned || 0).toFixed(2)}</p>
                  </div>
                </div>

                {/* Convert Points */}
                <div className="p-5 mb-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                  <h3 className="mb-3 font-semibold text-gray-900">Convert Points to Cashback</h3>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <div className="relative">
                        <Coins size={18} className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                        <input
                          type="number"
                          min="100"
                          step="100"
                          value={convertPoints}
                          onChange={(e) => setConvertPoints(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl"
                          placeholder="Points to convert"
                        />
                      </div>
                    </div>
                    <button
                      onClick={convertToCashback}
                      className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:shadow-md transition-all"
                    >
                      Convert to Cashback
                    </button>
                    <p className="text-sm text-gray-600">100 points = ৳10 cashback</p>
                  </div>
                </div>

                {/* Withdraw Section */}
                <div className="pt-6 border-t border-gray-200">
                  <h3 className="mb-4 font-semibold text-gray-900">Withdraw Cashback</h3>
                  <div className="grid grid-cols-1 gap-4 mb-4 sm:grid-cols-3">
                    <input
                      type="number"
                      min="50"
                      placeholder="Amount (৳)"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="px-4 py-2.5 border border-gray-300 rounded-xl"
                    />
                    <select
                      value={withdrawMethod}
                      onChange={(e) => setWithdrawMethod(e.target.value)}
                      className="px-4 py-2.5 border border-gray-300 rounded-xl"
                    >
                      <option value="bank">Bank Transfer</option>
                      <option value="bkash">bKash</option>
                      <option value="nagad">Nagad</option>
                    </select>
                    <input
                      placeholder="Account details"
                      value={withdrawAccount}
                      onChange={(e) => setWithdrawAccount(e.target.value)}
                      className="px-4 py-2.5 border border-gray-300 rounded-xl"
                    />
                  </div>
                  <button
                    onClick={requestCashbackWithdraw}
                    className="w-full px-6 py-2.5 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-all"
                  >
                    Request Withdrawal
                  </button>
                  <div className="grid grid-cols-1 gap-3 mt-4 sm:grid-cols-2">
                    <input
                      placeholder="Enter OTP"
                      value={withdrawOtp}
                      onChange={(e) => setWithdrawOtp(e.target.value)}
                      className="px-4 py-2.5 border border-gray-300 rounded-xl"
                    />
                    <button
                      onClick={verifyCashbackWithdraw}
                      className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      Verify OTP & Submit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <Clock size={18} className="text-blue-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
              </div>
            </div>
            <div className="p-6">
              {lastRedemption && (
                <div className="p-4 mb-4 bg-amber-50 rounded-xl">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Gift size={16} className="text-amber-600" />
                      <span className="font-medium text-gray-900">Last Redemption:</span>
                      <span className="text-sm text-gray-700">
                        {lastRedemption.reward === 'shipping' ? 'Free Shipping' :
                          lastRedemption.reward === 'discount' ? '10% Off Coupon' : 'Early Access'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-red-600">-{lastRedemption.pointsCost} points</span>
                      <span className="text-xs text-gray-500">
                        {new Date(lastRedemption.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  {lastRedemption.couponCode && (
                    <div className="mt-2">
                      <code className="px-2 py-1 font-mono text-xs bg-white border rounded">
                        Code: {lastRedemption.couponCode}
                      </code>
                    </div>
                  )}
                </div>
              )}
              <div className="space-y-2">
                {cashbackHistory.slice(0, 5).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${item.type === 'earned' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                      <span className="text-sm text-gray-700 capitalize">{item.type}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-medium ${item.type === 'earned' ? 'text-green-600' : 'text-blue-600'}`}>
                        {item.type === 'earned' ? '+' : '-'} ৳{Number(item.amount).toFixed(2)}
                      </span>
                      <span className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
                {cashbackHistory.length === 0 && (
                  <div className="py-8 text-center text-gray-500">No activity yet</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="p-5 mt-8 bg-white border border-gray-200 shadow-sm rounded-2xl">
          <h4 className="flex items-center gap-2 mb-3 font-semibold text-gray-900">
            <Sparkles size={18} className="text-amber-500" />
            How Points Work
          </h4>
          <div className="grid grid-cols-1 gap-3 text-sm text-gray-600 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
              <span>Earn 10 points for every $1 spent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
              <span>Redeeming rewards DEDUCTS points from your balance</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
              <span>Free shipping costs 50 points and lasts 30 days</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
              <span>10% discount coupon costs 100 points</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
              <span>Early access costs 200 points</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
              <span>Tier upgrades happen every 500 points</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoyaltyPoints;