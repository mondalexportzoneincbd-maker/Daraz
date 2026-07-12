import React, {
  memo,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
  Suspense,
  startTransition,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { SellerContext } from "../context/SellerContext";
import axios from "axios";
import UserBadges from "../components/UserBadges";
import {
  PencilLine,
  Save,
  XCircle,
  MailCheck,
  ShieldCheck,
  LogOut,
  UserX,
  Camera,
  Ticket,
  Gift,
  Lock,
  Smartphone,
  Key,
  Loader2,
  Eye,
  EyeOff,
  Copy as CopyIcon,
  RefreshCcw,
  QrCode,
  Share2,
  Download,
  Bell,
  Palette,
  Zap,
  Star,
  Crown,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  X,
  Shield,
  Globe,
  CreditCard,
  Heart,
  MapPin,
  Calendar,
  User,
  Mail,
  Phone,
  Map,
  Hash,
  SparkleIcon,
  Info,
  ArrowRight,
  BarChart3,
  ShoppingBag,
  MessageSquare,
  UserCheck,
  Edit3,
  Upload,
  Users,
  TrendingUp,
  Award,
  Settings,
  HelpCircle,
  LogIn,
  Clock,
  Package,
  Truck,
  Home,
  Menu,
  ChevronRight,
  Search,
  Filter,
  MoreHorizontal,
  ThumbsUp,
  AlertCircle,
  DollarSign,
  Percent,
  Tag,
  Bookmark,
  Grid,
  List,
  LayoutGrid,
  Layers,
  Moon,
  Sun,
  Monitor,
  Wifi,
  Bluetooth,
  Battery,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  DownloadCloud,
  UploadCloud,
  Cloud,
  CloudOff,
  Database,
  HardDrive,
  Cpu,
  Thermometer,
  Wind,
  Droplet,
  Sunrise,
  Sunset,
  Coffee,
  Pizza,
  Apple,
  Bike,
  Car,
  Bus,
  Train,
  Plane,
  Ship,
  Anchor,
  Compass,
  MapPin as MapPinIcon,
  Navigation,
  Flag,
  Award as AwardIcon,
  Medal,
  Trophy,
  Gift as GiftIcon,
  PartyPopper,
  Sparkles,
  Flame,
  TrendingUp as TrendingUpIcon,
  TrendingDown,
  Activity,
  Heart as HeartIcon,
  ShoppingCart,
  Store,
  Truck as TruckIcon,
  Package as PackageIcon,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  CreditCard as CreditCardIcon,
  DollarSign as DollarSignIcon,
  Percent as PercentIcon,
  Tag as TagIcon,
  Bookmark as BookmarkIcon,
  Grid as GridIcon,
  List as ListIcon,
  LayoutGrid as LayoutGridIcon,
  Layers as LayersIcon,
  Moon as MoonIcon,
  Sun as SunIcon,
  Monitor as MonitorIcon,
  Wifi as WifiIcon,
  Bluetooth as BluetoothIcon,
  Battery as BatteryIcon,
  Volume2 as Volume2Icon,
  VolumeX as VolumeXIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  DownloadCloud as DownloadCloudIcon,
  UploadCloud as UploadCloudIcon,
  Cloud as CloudIcon,
  CloudOff as CloudOffIcon,
  Database as DatabaseIcon,
  HardDrive as HardDriveIcon,
  Cpu as CpuIcon,
  Thermometer as ThermometerIcon,
  Wind as WindIcon,
  Droplet as DropletIcon,
  Sunrise as SunriseIcon,
  Sunset as SunsetIcon,
  Coffee as CoffeeIcon,
  Pizza as PizzaIcon,
  Apple as AppleIcon,
  Bike as BikeIcon,
  Car as CarIcon,
  Bus as BusIcon,
  Train as TrainIcon,
  Plane as PlaneIcon,
  Ship as ShipIcon,
  Anchor as AnchorIcon,
  Compass as CompassIcon,
  Navigation as NavigationIcon,
  Flag as FlagIcon,
  Award as AwardIcon2,
  Medal as MedalIcon,
  Trophy as TrophyIcon,
  Gift as GiftIcon2,
  PartyPopper as PartyPopperIcon,
  Sparkles as SparklesIcon,
  Flame as FlameIcon,
  TrendingUp as TrendingUpIcon2,
  TrendingDown as TrendingDownIcon,
  Activity as ActivityIcon,
} from "lucide-react";
import { format, differenceInYears, isAfter } from "date-fns";
import LanguageCurrencySelector from "../components/LanguageCurrencySelector";
import LoyaltyPoints from "../components/LoyaltyPoints";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import ThemeSelector from "../components/ThemeSelector";
import NotificationPreferences from "../components/NotificationPreferences";
import { MdVerified } from "react-icons/md";

/* =========================
   CONFIG & SMALL UTILITIES
   ========================= */
const TIER = {
  Bronze: {
    g: "from-amber-500 via-orange-600 to-amber-700",
    i: "🥉",
    tip: "Basic membership with essential benefits.",
    color: "text-amber-800",
    bg: "bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50",
    border: "border-amber-300/60"
  },
  Silver: {
    g: "from-slate-500 via-zinc-600 to-gray-700",
    i: "🥈",
    tip: "Starter perks with early access included.",
    color: "text-slate-700",
    bg: "bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50",
    border: "border-slate-200/60"
  },
  Gold: {
    g: "from-amber-400 via-yellow-500 to-orange-500",
    i: "🥇",
    tip: "Priority support with premium perks.",
    color: "text-amber-700",
    bg: "bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50",
    border: "border-amber-200/60"
  },
  Platinum: {
    g: "from-slate-600 via-indigo-500 to-cyan-500",
    i: "🌌",
    tip: "All benefits unlocked with ultimate privileges.",
    color: "text-cyan-700",
    bg: "bg-gradient-to-br from-indigo-50 via-cyan-50 to-teal-50",
    border: "border-cyan-200/60"
  },
  Diamond: {
    g: "from-sky-500 via-cyan-500 to-indigo-600",
    i: "💎",
    tip: "Elite access with VIP perks & luxury benefits.",
    color: "text-indigo-600",
    bg: "bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-50",
    border: "border-indigo-200/60"
  }
};

const STATUS = {
  active: { text: "Active", color: "text-green-600", bg: "bg-green-100" },
  pending: { text: "Pending", color: "text-yellow-600", bg: "bg-yellow-100" },
  suspended: { text: "Suspended", color: "text-red-600", bg: "bg-red-100" },
};

const getEmailValid = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const normalizePhone = (p) => (p || "").replace(/[^\d+]/g, "");
const getPhoneValid = (pRaw) => {
  const p = normalizePhone(pRaw);
  return /^01\d{9}$/.test(p) || /^\+8801\d{9}$/.test(p);
};
const getNidValid = (nid) => !nid || /^\d{10,17}$/.test(nid);
const getDobValid = (d) => {
  if (!d) return true;
  const date = new Date(d);
  const today = new Date();
  if (isAfter(date, today)) return false;
  return differenceInYears(today, date) >= 13;
};

const fieldLabels = {
  name: "Full Name",
  email: "Email",
  address: "Address",
  phone: "Phone Number",
  nid: "National ID (optional)",
  dateOfBirth: "Date of Birth",
};

const fieldIcons = {
  name: User,
  email: Mail,
  address: MapPin,
  phone: Phone,
  nid: Hash,
  dateOfBirth: Calendar,
};

/* =========================
   INLINE TOAST COMPONENT
   ========================= */
const ToastContainer = ({ toasts, removeToast }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed z-50 w-full max-w-sm space-y-3 top-4 right-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`p-4 rounded-2xl shadow-lg border transform transition-all duration-300 ${toast.type === 'success'
            ? 'bg-green-50 border-green-200 text-green-800'
            : toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
        >
          <div className="flex items-start gap-3">
            <div className={`flex-shrink-0 mt-0.5 ${toast.type === 'success' ? 'text-green-500' :
              toast.type === 'error' ? 'text-red-500' : 'text-blue-500'
              }`}>
              {toast.type === 'success' ? (
                <CheckCircle size={20} />
              ) : toast.type === 'error' ? (
                <XCircle size={20} />
              ) : (
                <Bell size={20} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{toast.message}</p>
              {toast.action && (
                <div className="mt-2">
                  {toast.action}
                </div>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className={`flex-shrink-0 p-1 rounded-full transition-colors ${toast.type === 'success' ? 'hover:bg-green-100' :
                toast.type === 'error' ? 'hover:bg-red-100' : 'hover:bg-blue-100'
                }`}
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', options = {}) => {
    const id = Date.now().toString();
    const toast = {
      id,
      message,
      type,
      action: options.action,
      duration: options.duration || 5000
    };

    setToasts(prev => [...prev, toast]);

    if (toast.duration !== 0) {
      setTimeout(() => {
        removeToast(id);
      }, toast.duration);
    }

    return id;
  }, [removeToast]);

  const toast = useMemo(() => ({
    success: (message, options) => addToast(message, 'success', options),
    error: (message, options) => addToast(message, 'error', options),
    info: (message, options) => addToast(message, 'info', options),
  }), [addToast]);

  return { toasts, toast, removeToast };
};

/* =============
   TABS CONTROL - Daraz Style
   ============= */
const UserTabs = memo(function UserTabs({ value, onChange }) {
  const items = [
    { id: "profile", label: "Profile", icon: User },
    { id: "orders", label: "My Orders", icon: ShoppingBag },
    { id: "wishlist", label: "Wishlist", icon: Heart },
    { id: "security", label: "Security", icon: Shield },
    { id: "preferences", label: "Preferences", icon: Settings },
  ];

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-gray-200">
      <div className="px-4 mx-auto overflow-x-auto max-w-7xl">
        <nav className="flex gap-1 py-4" aria-label="Profile navigation">
          {items.map((it) => {
            const IconComponent = it.icon;
            const active = value === it.id;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => onChange(it.id)}
                className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${active
                  ? "bg-orange-50 text-orange-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                aria-current={active ? "page" : undefined}
              >
                <IconComponent size={18} />
                {it.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
});

const SellerTabs = memo(function SellerTabs({ value, onChange }) {
  const items = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-gray-200">
      <div className="px-4 mx-auto overflow-x-auto max-w-7xl">
        <nav className="flex gap-1 py-4" aria-label="Seller navigation">
          {items.map((it) => {
            const IconComponent = it.icon;
            const active = value === it.id;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => onChange(it.id)}
                className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${active
                  ? "bg-orange-50 text-orange-600"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                aria-current={active ? "page" : undefined}
              >
                <IconComponent size={18} />
                {it.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
});

/* ======================
   SELLER SPECIFIC COMPONENTS
   ====================== */
const SellerDashboard = memo(({ user, toast }) => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    averageRating: 0,
    pendingOrders: 0,
    monthlyEarnings: 0,
    sellerPerformanceScore: 0,
    onTimeShippingRate: 0,
    cancellationRate: 0,
    customerRating: 0
  });
  const [loading, setLoading] = useState(true);
  const { backendUrl, token } = useContext(ShopContext);

  useEffect(() => {
    const fetchSellerStats = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/seller/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data.stats);
      } catch (error) {
        console.error('Failed to fetch seller stats:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchSellerStats();
    }
  }, [token, backendUrl, toast]);

  if (loading) {
    return (
      <div className="p-12 text-center">
        <Loader2 size={32} className="mx-auto mb-4 text-orange-500 animate-spin" />
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="p-1.5 font-bold text-center text-white bg-orange-500 rounded">Want To Manage Your Store ? Go To Seller Dashboard..</p>
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 bg-white border border-gray-200 rounded-xl">

          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign size={20} className="text-green-600" />
            </div>
            <span className="text-xs text-gray-500">This month</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">৳{stats.monthlyEarnings.toLocaleString()}</div>
          <div className="text-sm text-gray-600">Monthly Earnings</div>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ShoppingBag size={20} className="text-blue-600" />
            </div>
            <span className="text-xs text-gray-500">Total</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.totalOrders}</div>
          <div className="text-sm text-gray-600">Orders</div>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Package size={20} className="text-purple-600" />
            </div>
            <span className="text-xs text-gray-500">Active</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.totalProducts}</div>
          <div className="text-sm text-gray-600">Products</div>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Star size={20} className="text-yellow-600" />
            </div>
            <span className="text-xs text-gray-500">Average</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.sellerPerformanceScore.toFixed(1)}%</div>
          <div className="text-sm text-gray-600">Seller Performance Score</div>
        </div>
      </div>

      {/* Seller Performance Metrics */}
      <div className="p-6 bg-white border border-gray-200 rounded-xl">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Seller Performance Metrics</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="p-4 border border-blue-100 rounded-lg bg-blue-50/60">
            <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">On-time shipping rate</p>
            <p className="mt-2 text-2xl font-bold text-blue-900">{stats.onTimeShippingRate.toFixed(1)}%</p>
          </div>
          <div className="p-4 border border-red-100 rounded-lg bg-red-50/60">
            <p className="text-xs font-semibold tracking-wide text-red-700 uppercase">Cancellation rate</p>
            <p className="mt-2 text-2xl font-bold text-red-900">{stats.cancellationRate.toFixed(1)}%</p>
          </div>
          <div className="p-4 border border-yellow-100 rounded-lg bg-yellow-50/60">
            <p className="text-xs font-semibold tracking-wide text-yellow-700 uppercase">Customer rating</p>
            <p className="mt-2 text-2xl font-bold text-yellow-900">{stats.customerRating.toFixed(2)} / 5</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-6 bg-white border border-gray-200 rounded-xl">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button className="px-4 py-2 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600">
            Add New Product
          </button>
          <button className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
            View All Orders
          </button>
          <button className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
            Manage Inventory
          </button>
        </div>
      </div>
    </div>
  );
});


/* ======================
   REFERRAL COMPONENTS
   ====================== */
const ReferralStats = memo(({ referralInfo }) => {
  if (!referralInfo) return null;

  return (
    <div className="grid grid-cols-3 gap-4 p-6 border border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl">
      <div className="text-center">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-orange-100 rounded-full">
          <Users className="text-orange-600" size={20} />
        </div>
        <div className="text-2xl font-bold text-gray-900">{referralInfo.referralCount || 0}</div>
        <div className="text-sm font-medium text-orange-600">Friends Joined</div>
      </div>
      <div className="text-center">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-green-100 rounded-full">
          <TrendingUp className="text-green-600" size={20} />
        </div>
        <div className="text-2xl font-bold text-gray-900">{referralInfo.successfulReferrals || 0}</div>
        <div className="text-sm font-medium text-green-600">Completed</div>
      </div>
      <div className="text-center">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 rounded-full bg-amber-100">
          <Award className="text-amber-600" size={20} />
        </div>
        <div className="text-2xl font-bold text-gray-900">{referralInfo.totalEarnings || 0}</div>
        <div className="text-sm font-medium text-amber-600">Points Earned</div>
      </div>
    </div>
  );
});

const ReferralCodeSection = memo(({ referralInfo, toast }) => {
  const referralLink = `${window.location.origin}/signup?ref=${referralInfo.referralCode}`;

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(referralInfo.referralCode);
      toast.success('Referral code copied!');
    } catch (err) {
      toast.error('Failed to copy code');
    }
  }, [referralInfo.referralCode, toast]);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      toast.success('Referral link copied!');
    } catch (err) {
      toast.error('Failed to copy link');
    }
  }, [referralLink, toast]);

  const handleShare = useCallback(async () => {
    const shareText = `Join me on this amazing platform! Use my referral code: ${referralInfo.referralCode} or sign up here: ${referralLink}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join me with my referral code!',
          text: shareText,
          url: referralLink,
        });
        return;
      } catch (err) {
        console.log('Share API failed, falling back to clipboard');
      }
    }

    // Fallback to clipboard
    try {
      await navigator.clipboard.writeText(shareText);
      toast.success('Referral message copied to clipboard!');
    } catch (err) {
      toast.error('Failed to share referral');
    }
  }, [referralInfo.referralCode, referralLink, toast]);

  return (
    <div className="space-y-4">
      {/* Referral Code */}
      <div className="p-6 bg-white border border-gray-200 shadow-sm rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-lg font-semibold text-gray-900">Your Referral Code</h4>
            <p className="text-sm text-gray-600">Share this code with friends</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 transition-all bg-gray-100 rounded-lg hover:bg-gray-200 active:scale-95"
            >
              <CopyIcon size={16} />
              Copy Code
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-all bg-orange-500 rounded-lg hover:bg-orange-600 active:scale-95"
            >
              <Share2 size={16} />
              Share
            </button>
          </div>
        </div>

        <div className="p-4 border border-orange-200 rounded-lg bg-gradient-to-r from-orange-50 to-amber-50">
          <div className="flex items-center justify-between">
            <code className="font-mono text-xl font-bold tracking-wider text-gray-900">
              {referralInfo.referralCode}
            </code>
            <div className="px-3 py-1 text-xs font-semibold text-green-700 bg-green-100 rounded-full">
              Active
            </div>
          </div>
        </div>
      </div>

      {/* Referral Link */}
      <div className="p-6 bg-white border border-gray-200 shadow-sm rounded-xl">
        <h4 className="mb-3 text-lg font-semibold text-gray-900">Your Referral Link</h4>
        <div className="flex gap-2">
          <div className="flex-1 p-3 text-sm text-gray-600 truncate bg-gray-100 border rounded-lg">
            {referralLink}
          </div>
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-2 px-4 py-3 text-sm font-semibold text-gray-700 transition-all bg-gray-100 rounded-lg hover:bg-gray-200 active:scale-95"
          >
            <CopyIcon size={16} />
          </button>
        </div>
      </div>
    </div>
  );
});

const ReferralCoupons = memo(({ referralInfo, onRemoveCoupon, toast }) => {
  if (!referralInfo?.referralCoupons || referralInfo.referralCoupons.length === 0) {
    return (
      <div className="py-8 text-center">
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full">
          <Gift size={24} className="text-gray-700" />
        </div>
        <h4 className="mb-2 text-lg font-semibold text-gray-900">No reward coupons yet</h4>
        <p className="max-w-sm mx-auto text-sm text-gray-600">
          Share your referral code with friends. When they make their first purchase, you'll earn reward coupons!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Gift size={20} className="text-gray-700" />
        <h4 className="text-lg font-semibold text-gray-900">Your Reward Coupons</h4>
        <span className="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full">
          {referralInfo.referralCoupons.length}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {referralInfo.referralCoupons.map((coupon) => (
          <div
            key={coupon._id}
            className="p-4 transition-all duration-200 bg-white border border-gray-200 rounded-xl hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600">
                  <Ticket size={16} className="text-white" />
                </div>
                <div>
                  <span className="font-mono font-semibold tracking-wide text-gray-900">
                    {coupon.code}
                  </span>
                  <p className="mt-1 text-xs text-gray-600">
                    {coupon.discountValue ? `${coupon.discountValue}% off` : 'Special reward'}
                  </p>
                  {coupon.expiresAt && (
                    <p className="text-xs text-gray-500">
                      Expires: {format(new Date(coupon.expiresAt), 'MMM d, yyyy')}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => onRemoveCoupon(coupon._id)}
                className="p-2 text-gray-400 transition-colors rounded-lg hover:text-red-500 hover:bg-red-50"
                title="Remove coupon"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

const ReferralProgram = memo(({ referralInfo, onRemoveCoupon, toast, expanded, onToggle }) => {
  const navigate = useNavigate();
  if (!referralInfo) return null;

  return (
    <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-xl">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full p-6 text-left transition-colors hover:bg-gray-50"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600">
            <Ticket className="text-white" size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-gray-900">Referral Program</h3>
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/my-account/affiliate');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    navigate('/my-account/affiliate');
                  }
                }}
                className="px-2 py-1 text-xs font-semibold text-white bg-black rounded cursor-pointer"
              >
                Affiliate Dashboard
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {referralInfo.referralCount > 0
                ? `${referralInfo.referralCount} friends joined • ${referralInfo.successfulReferrals || 0} completed`
                : 'Share your code and earn rewards'
              }
            </p>
          </div>
        </div>
        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {expanded && (
        <div className="px-6 pb-6 space-y-6">
          <ReferralStats referralInfo={referralInfo} />
          <ReferralCodeSection referralInfo={referralInfo} toast={toast} />
          <ReferralCoupons
            referralInfo={referralInfo}
            onRemoveCoupon={onRemoveCoupon}
            toast={toast}
          />

          {/* How It Works */}
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <h5 className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-900">
              <Info size={16} className="text-gray-700" />
              How it works
            </h5>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-6 h-6 text-xs font-semibold text-white bg-orange-500 rounded-full">1</div>
                <span>Share your unique referral code with friends</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-6 h-6 text-xs font-semibold text-white bg-orange-500 rounded-full">2</div>
                <span>Friends get 10% off their first order when they use your code</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-6 h-6 text-xs font-semibold text-white bg-orange-500 rounded-full">3</div>
                <span>You earn a reward coupon when they complete their first purchase</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-6 h-6 text-xs font-semibold text-white bg-orange-500 rounded-full">4</div>
                <span>Both you and your friend get loyalty points</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

/* ======================
   PERSONAL COUPONS SECTION
   ====================== */
const PersonalCouponsSection = memo(({ user, toast }) => {
  const [personalCoupons, setPersonalCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const { backendUrl, token } = useContext(ShopContext);

  const getUserId = () => {
    if (!user) {
      return null;
    }
    const userId = user._id || user.id || user.userId || user.user?._id || null;
    return userId;
  };

  const fetchPersonalCoupons = async () => {
    if (!token) {
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`${backendUrl}/api/coupon/personal`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.coupons && res.data.coupons.length > 0) {
        const filteredCoupons = res.data.coupons.filter(coupon => {
          const couponUserId = coupon.userId?.toString();
          const currentUserId = getUserId()?.toString();
          return couponUserId === currentUserId;
        });
        setPersonalCoupons(filteredCoupons);
      } else {
        setPersonalCoupons([]);
      }

    } catch (error) {
      console.error('Failed to fetch personal coupons:', error);
      toast.error('Failed to load your coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user) {
      fetchPersonalCoupons();
    }
  }, [token, user]);

  const copyCouponCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Coupon code ${code} copied!`);
    } catch (err) {
      toast.error('Failed to copy code');
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="flex items-center justify-center gap-2 text-gray-600">
          <Loader2 size={16} className="animate-spin" />
          Loading your coupons...
        </div>
      </div>
    );
  }

  if (personalCoupons.length === 0) {
    return (
      <div className="p-6 text-center border border-gray-200 rounded-lg bg-gray-50">
        <Gift size={32} className="mx-auto mb-3 text-gray-400" />
        <h4 className="mb-2 text-lg font-semibold text-gray-900">No Personal Coupons</h4>
        <p className="text-sm text-gray-600">
          Your personal coupons from loyalty rewards and referrals will appear here.
        </p>
        <button
          onClick={fetchPersonalCoupons}
          className="px-4 py-2 mt-4 text-sm text-orange-600 bg-orange-100 rounded-lg hover:bg-orange-200"
        >
          Retry Fetch
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold text-gray-900">Your Personal Coupons</h4>
        <span className="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full">
          {personalCoupons.length}
        </span>
      </div>

      <div className="grid gap-3">
        {personalCoupons.map((coupon) => (
          <div
            key={coupon._id}
            className="flex items-center justify-between p-4 transition-all bg-white border border-gray-200 rounded-lg hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600">
                <Ticket size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <code className="font-mono font-semibold text-gray-900">
                    {coupon.code.toUpperCase()}
                  </code>
                  <span className="px-2 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">
                    {coupon.discount}% OFF
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  {coupon.description || 'Personal reward coupon'}
                </p>
                {coupon.expirationDate && (
                  <p className="mt-1 text-xs text-gray-500">
                    Expires: {format(new Date(coupon.expirationDate), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => copyCouponCode(coupon.code)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-gray-700 transition-all bg-gray-100 rounded-lg hover:bg-gray-200 active:scale-95"
            >
              <CopyIcon size={14} />
              Copy
            </button>
          </div>
        ))}
      </div>
    </div>
  );
});

const ProfileIdSection = memo(({
  customerId,
  sellerId,
  isSeller,
  theme,
  onCopyCustomerId,
  onShareCustomerId,
  onCopySellerId,
  onShareSellerId
}) => {
  const idCards = isSeller
    ? [{
      key: "seller",
      title: "SELLER ID",
      value: sellerId,
      onCopy: onCopySellerId,
      onShare: onShareSellerId,
      accent: "text-blue-600"
    }]
    : [{
      key: "customer",
      title: "CUSTOMER ID",
      value: customerId,
      onCopy: onCopyCustomerId,
      onShare: onShareCustomerId,
      accent: "text-orange-600"
    }];

  return (
    <div className={`p-6 rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <h3 className={`mb-4 text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
        Account IDs
      </h3>
      <div className="grid grid-cols-1 gap-4">
        {idCards.map(({ key, title, value, onCopy, onShare, accent }) => (
          <div key={key} className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {title}
            </p>
            <p className={`mt-2 font-mono text-sm break-all ${value ? accent : theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              {value || "Not available"}
            </p>
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={onCopy}
                disabled={!value}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CopyIcon size={13} />
                Copy
              </button>
              <button
                type="button"
                onClick={onShare}
                disabled={!value}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-orange-500 rounded-md hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Share2 size={13} />
                Share
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

/* ======================
   ORDERS TAB - USER
   ====================== */
const UserOrdersTab = memo(({ user, toast }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { backendUrl, token } = useContext(ShopContext);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${backendUrl}/api/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrders(res.data.orders || []);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token, backendUrl, toast]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'shipped': return 'bg-blue-100 text-blue-700';
      case 'processing': return 'bg-yellow-100 text-yellow-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center">
        <Loader2 size={32} className="mx-auto mb-4 text-orange-500 animate-spin" />
        <p className="text-gray-600">Loading your orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="p-12 text-center bg-white border border-gray-200 rounded-xl">
        <ShoppingBag size={48} className="mx-auto mb-4 text-gray-400" />
        <h3 className="mb-2 text-xl font-semibold text-gray-900">No orders yet</h3>
        <p className="mb-6 text-gray-600">Start shopping to see your orders here</p>
        <button className="px-6 py-3 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600">
          Shop Now
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order._id} className="p-6 transition-all bg-white border border-gray-200 rounded-xl hover:shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-600">Order #{order.orderNumber}</p>
              <p className="text-xs text-gray-500">{format(new Date(order.createdAt), 'MMM d, yyyy')}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                {order.status}
              </span>
              <span className="text-lg font-bold text-gray-900">৳{order.total.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 overflow-x-auto">
            {order.items.map((item) => (
              <div key={item._id} className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-lg">
                <img src={item.image} alt={item.name} className="object-cover w-full h-full rounded-lg" />
              </div>
            ))}
          </div>

          <div className="flex justify-end mt-4">
            <button className="text-sm font-medium text-orange-600 hover:text-orange-700">
              View Details
            </button>
          </div>
        </div>
      ))}
    </div>
  );
});

/* ======================
   WISHLIST TAB - USER
   ====================== */
const UserWishlistTab = memo(({ user, toast }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { backendUrl, token } = useContext(ShopContext);

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${backendUrl}/api/wishlist`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setWishlistItems(res.data.items || []);
      } catch (error) {
        console.error('Failed to fetch wishlist:', error);
        toast.error('Failed to load wishlist');
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [token, backendUrl, toast]);

  const removeFromWishlist = async (productId) => {
    try {
      await axios.delete(`${backendUrl}/api/wishlist/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWishlistItems(prev => prev.filter(item => item._id !== productId));
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center">
        <Loader2 size={32} className="mx-auto mb-4 text-orange-500 animate-spin" />
        <p className="text-gray-600">Loading your wishlist...</p>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="p-12 text-center bg-white border border-gray-200 rounded-xl">
        <Heart size={48} className="mx-auto mb-4 text-gray-400" />
        <h3 className="mb-2 text-xl font-semibold text-gray-900">Your wishlist is empty</h3>
        <p className="mb-6 text-gray-600">Save items you love to your wishlist</p>
        <button className="px-6 py-3 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600">
          Explore Products
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {wishlistItems.map((item) => (
        <div key={item._id} className="flex gap-4 p-4 transition-all bg-white border border-gray-200 rounded-xl hover:shadow-md">
          <div className="flex-shrink-0 w-20 h-20 bg-gray-100 rounded-lg">
            <img src={item.image} alt={item.name} className="object-cover w-full h-full rounded-lg" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900">{item.name}</h4>
            <p className="text-sm text-gray-600">৳{item.price.toLocaleString()}</p>
            <div className="flex items-center gap-2 mt-2">
              <button className="px-3 py-1 text-xs font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600">
                Add to Cart
              </button>
              <button
                onClick={() => removeFromWishlist(item._id)}
                className="p-1 text-gray-400 hover:text-red-500"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
});

/* ======================
   MAIN PROFILE COMPONENT
   ====================== */
const initialEdit = {
  name: "",
  email: "",
  address: "",
  phone: "",
  nid: "",
  dateOfBirth: "",
  storeName: "",
  storeDescription: "",
  businessAddress: "",
  taxId: "",
  website: "",
};
function editReducer(state, action) {
  switch (action.type) {
    case "reset":
      return { ...initialEdit, ...action.payload };
    case "field":
      return { ...state, [action.name]: action.value };
    default:
      return state;
  }
}

const MyProfile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toasts, toast, removeToast } = useToast();

  const {
    user,
    token,
    backendUrl,
    fetchUserProfile,
    updateUserPartial,
    referralInfo,
    fetchReferralInfo,
    loginHistory,
    fetchLoginHistory,
    logoutOtherDevices,
    sendDeleteAccountOtp,
    verifyDeleteAccountOtp,
    deleteAccount,
    userLoading,
    theme,
  } = useContext(ShopContext);
  const { sellerStatus, sellerStatusLoaded } = useContext(SellerContext);
  const [tab, setTab] = useState("profile");

  const sellerTabIds = useMemo(() => new Set(["dashboard", "products", "orders", "earnings", "reviews", "settings"]), []);
  const userTabIds = useMemo(() => new Set(["profile", "orders", "wishlist", "security"]), []);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verificationRequested, setIsBadgeRequested] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    referral: true,
    loyalty: true,
    personalCoupons: true,
    loginHistory: false,
  });

  // Image upload & preview
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const previewRevokeRef = useRef(null);

  const [editedProfile, dispatchEdit] = useReducer(editReducer, initialEdit);
  const [errors, setErrors] = useState({});

  const tierKey = user?.membershipTier || "Silver";
  const tierCfg = TIER[tierKey] || TIER.Silver;
  const statusCfg = STATUS[user?.status || "active"] || STATUS.active;

  const nameId = useId();

  const hasSellerAccessStatus = sellerStatus === "approved" || sellerStatus === "active";
  // Prefer real-time seller status when loaded so Navbar/Profile react instantly to admin updates.
  const isSeller = sellerStatusLoaded
    ? hasSellerAccessStatus
    : (user?.role === "seller" || user?.isSeller === true);


  useEffect(() => {
    setTab((currentTab) => {
      if (isSeller) {
        return sellerTabIds.has(currentTab) ? currentTab : "dashboard";
      }
      return userTabIds.has(currentTab) ? currentTab : "profile";
    });
  }, [isSeller, sellerTabIds, userTabIds]);

  // Theme styles
  const themeStyles = {
    dark: {
      bg: 'bg-gray-900',
      card: 'bg-gray-800',
      border: 'border-gray-700',
      text: {
        primary: 'text-gray-100',
        secondary: 'text-gray-400',
        muted: 'text-gray-500'
      },
      input: 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400',
      button: {
        primary: 'bg-orange-600 hover:bg-orange-700 text-white',
        secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300'
      }
    },
    light: {
      bg: 'bg-white',
      card: 'bg-white',
      border: 'border-gray-200',
      text: {
        primary: 'text-gray-900',
        secondary: 'text-gray-600',
        muted: 'text-gray-500'
      },
      input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-400',
      button: {
        primary: 'bg-orange-500 hover:bg-orange-600 text-white',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      }
    }
  };

  const currentTheme = themeStyles[theme || 'light'];

  const getProfileSrc = useCallback(
    (img) => {
      if (!img) return null;
      if (img.startsWith("http")) return img;
      const base = backendUrl?.replace(/\/$/, "");
      const path = img.startsWith("/") ? img : `/${img}`;
      return `${base}${path}`;
    },
    [backendUrl]
  );

  /* -----------------
     FETCH & SETUP
     ----------------- */
  useEffect(() => {
    if (!token) return;
    if (!user && !userLoading) {
      fetchUserProfile?.();
    }
  }, [token, user, userLoading, fetchUserProfile]);

  useEffect(() => {
    if (!token || !user) return;
    fetchReferralInfo?.();
    fetchLoginHistory?.();
  }, [token, user, fetchReferralInfo, fetchLoginHistory]);

  // Redirect unauthenticated users after loading settles
  useEffect(() => {
    if (!userLoading && !token) {
      navigate('/auth/sign-in', { replace: true });
    }
  }, [userLoading, token, navigate]);

  useEffect(() => {
    if (user) setIsBadgeRequested(!!user.verificationRequested);
  }, [user]);

  // Clean up preview URLs
  useEffect(() => {
    return () => {
      if (previewRevokeRef.current) URL.revokeObjectURL(previewRevokeRef.current);
    };
  }, []);

  const authHeaders = useMemo(
    () => ({
      withCredentials: true,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }),
    [token]
  );

  /* -----------------
     VALIDATION
     ----------------- */
  const validateAll = useCallback(
    (draft = editedProfile) => {
      const next = {};
      if (!draft.name?.trim()) next.name = "Name is required.";
      if (!getEmailValid(draft.email || "")) next.email = "Enter a valid email.";
      if (draft.phone?.trim() && !getPhoneValid(draft.phone)) next.phone = "Enter a valid BD phone (01XXXXXXXXX or +8801XXXXXXXXX).";
      if (draft.nid?.trim() && !getNidValid(draft.nid)) next.nid = "NID must be 10–17 digits.";
      if (draft.dateOfBirth && !getDobValid(draft.dateOfBirth)) next.dateOfBirth = "Enter a valid past date (13+).";
      return next;
    },
    [editedProfile]
  );

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    dispatchEdit({ type: "field", name, value });
  }, []);

  const handleBlur = useCallback(
    (e) => {
      const { name } = e.target;
      const fieldOnly = validateAll({ ...editedProfile, [name]: editedProfile[name] });
      setErrors((prev) => ({ ...prev, [name]: fieldOnly[name] }));
    },
    [editedProfile, validateAll]
  );

  const startEditing = useCallback(() => {
    dispatchEdit({
      type: "reset",
      payload: {
        name: user?.name || "",
        email: user?.email || "",
        address: user?.address || "",
        phone: user?.phone || "",
        nid: user?.nid || "",
        dateOfBirth: user?.dateOfBirth ? format(new Date(user.dateOfBirth), "yyyy-MM-dd") : "",
        storeName: user?.sellerProfile?.storeName || user?.sellerProfile?.businessName || "",
        storeDescription: user?.sellerProfile?.storeDescription || "",
        businessAddress: user?.sellerProfile?.businessAddress || "",
        taxId: user?.sellerProfile?.taxId || "",
        website: user?.sellerProfile?.website || "",
      },
    });
    setErrors({});
    setIsEditing(true);
  }, [user]);

  /* -----------------
     API WRAPPER
     ----------------- */
  const api = useCallback(async (fn, {
    showSuccess,
    successMsg,
    finallyFn,
    errorMsg,
    debug = false
  } = {}) => {
    try {
      const res = await fn();
      const ok = res?.data?.success !== false;

      if (ok && showSuccess) {
        toast.success(successMsg || "Operation completed successfully");
        return res;
      }

      if (!ok) {
        const serverMsg = res?.data?.message || "Action failed";
        toast.error(errorMsg || serverMsg);
        throw new Error(serverMsg);
      }

      return res;
    } catch (err) {
      console.error("API Error:", err);

      if (err.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        setTimeout(() => navigate("/auth/sign-in"), 2000);
      } else if (err.code === 'ERR_NETWORK') {
        toast.error("Network error. Please check your connection.");
      } else {
        const msg = err.response?.data?.message || err.message || "Request failed";
        toast.error(errorMsg || msg);
      }

      throw err;
    } finally {
      finallyFn?.();
    }
  }, [toast, navigate]);

  /* -----------------
     SAVE PROFILE
     ----------------- */
  const handleSave = useCallback(async () => {
    const v = validateAll();
    setErrors(v);

    if (Object.keys(v).length) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);

    const profilePayload = {
      ...editedProfile,
      name: editedProfile.name.trim(),
      email: editedProfile.email.trim(),
      address: editedProfile.address.trim(),
      phone: editedProfile.phone.trim() ? normalizePhone(editedProfile.phone) : "",
      nid: editedProfile.nid.trim(),
    };

    try {
      await api(
        () => axios.put(`${backendUrl}/api/user/update-profile`, profilePayload, authHeaders),
        {
          showSuccess: true,
          successMsg: "Profile updated successfully!",
          errorMsg: "Failed to update profile. Please check your data and try again.",
          finallyFn: () => setSaving(false),
        }
      );

      setIsEditing(false);
      startTransition(() => fetchUserProfile?.());
    } catch (error) {
      console.error("Save profile error:", error);
    }
  }, [api, authHeaders, backendUrl, editedProfile, fetchUserProfile, validateAll]);

  /* -----------------
     REFERRAL FUNCTIONS
     ----------------- */
  const handleRemoveCoupon = useCallback(
    async (couponId) => {
      await api(() => axios.delete(`${backendUrl}/api/user/coupon/${couponId}`, authHeaders), {
        showSuccess: true,
        successMsg: "Coupon removed successfully",
      });
      fetchReferralInfo?.();
    },
    [api, authHeaders, backendUrl, fetchReferralInfo]
  );

  const refreshReferralData = useCallback(async () => {
    try {
      await fetchReferralInfo?.();
    } catch (error) {
      console.error('Failed to refresh referral data:', error);
    }
  }, [fetchReferralInfo]);

  // Refresh referral data periodically
  useEffect(() => {
    if (token && user && expandedSections.referral) {
      const interval = setInterval(() => {
        refreshReferralData();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [token, user, expandedSections.referral, refreshReferralData]);

  /* -----------------
     EMAIL VERIFY & BADGE
     ----------------- */
  const [verifyLoading, setVerifyLoading] = useState(false);

  const handleVerifyEmail = useCallback(async () => {
    setVerifyLoading(true);
    try {
      const res = await api(() => axios.post(`${backendUrl}/api/user/send-verify-otp`, {}, authHeaders));
      if (res?.data?.success) {
        toast.success("OTP sent! Check your inbox.");
        navigate("/auth/verify-email");
      }
    } finally {
      setVerifyLoading(false);
    }
  }, [api, authHeaders, backendUrl, navigate, toast]);

  /* -----------------
     IMAGE UPLOAD w/ PREVIEW
     ----------------- */
  const handleFileChange = useCallback((e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type?.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setImageFile(f);
    const url = URL.createObjectURL(f);
    if (previewRevokeRef.current) URL.revokeObjectURL(previewRevokeRef.current);
    previewRevokeRef.current = url;
    setImagePreview(url);
  }, [toast]);

  const [uploading, setUploading] = useState(false);
  const handleUploadPhoto = useCallback(async () => {
    if (!imageFile) {
      toast.error("No image selected");
      return;
    }

    const fd = new FormData();
    fd.append("profileImage", imageFile);
    setUploading(true);
    try {
      const res = await api(
        () =>
          axios.post(`${backendUrl}/api/user/upload-photo`, fd, {
            ...authHeaders,
            headers: { ...authHeaders.headers, "Content-Type": "multipart/form-data" },
          }),
        { showSuccess: true, successMsg: "Profile photo updated!" }
      );
      if (res?.data?.success) {
        fetchUserProfile?.();
        setImageFile(null);
        setImagePreview(null);
        if (previewRevokeRef.current) URL.revokeObjectURL(previewRevokeRef.current);
        previewRevokeRef.current = null;
      }
    } finally {
      setUploading(false);
    }
  }, [api, authHeaders, backendUrl, fetchUserProfile, imageFile, toast]);

  /* -----------------
     CUSTOMER ID
     ----------------- */
  const copyIdValue = useCallback(async (value, label) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Copy failed");
    }
  }, [toast]);

  const shareIdValue = useCallback(async (value, label) => {
    if (!value) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `My ${label}`,
          text: `My ${label.toLowerCase()} is: ${value}`,
        });
      } else {
        await navigator.clipboard.writeText(user.customerId);
        toast.success("Customer ID copied to clipboard");
      }
    } catch (err) {
      console.error('Error sharing:', err);
      toast.error("Failed to share");
    }
  }, [toast]);

  const copyCustomerId = useCallback(() => {
    copyIdValue(user?.customerId, "Customer ID");
  }, [copyIdValue, user?.customerId]);

  const shareCustomerId = useCallback(() => {
    shareIdValue(user?.customerId, "Customer ID");
  }, [shareIdValue, user?.customerId]);

  const sellerIdValue = isSeller ? (user?.sellerProfile?.sellerId || user?.sellerId || null) : null;

  const copySellerId = useCallback(() => {
    copyIdValue(sellerIdValue, "Seller ID");
  }, [copyIdValue, sellerIdValue]);

  const shareSellerId = useCallback(() => {
    shareIdValue(sellerIdValue, "Seller ID");
  }, [shareIdValue, sellerIdValue]);

  /* -----------------
     DELETE ACCOUNT
     ----------------- */
  const handleDeleteAccount = useCallback(async (payload) => {
    const password = typeof payload === "string" ? payload : payload?.password;
    const ok = await deleteAccount?.(password);
    if (!ok) {
      toast.error("Account deletion failed");
      console.error("Account deletion failed");
    }
    return ok;
  }, [deleteAccount, toast]);

  const toggleSection = useCallback((section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }, []);

  if (userLoading) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="text-orange-500 animate-spin" size={32} />
          <div className="text-sm font-medium text-gray-600">Loading your profile...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Toast Container */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* Header - Daraz Style */}
      <header className={`border-b ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="px-4 py-6 mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {isSeller ? 'Seller Center' : 'My Account'}
              </h1>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {isSeller
                  ? 'Manage your store, products, and earnings'
                  : 'Manage your profile, orders, and preferences'
                }
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isSeller && (
                <span className="px-3 py-1 text-xs font-semibold text-purple-700 bg-purple-100 rounded-full">
                  Seller
                </span>
              )}
              <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusCfg.bg} ${statusCfg.color}`}>
                {statusCfg.text}
              </span>
              {!isSeller && (
                <span className={`px-3 py-1 text-xs font-semibold rounded-full bg-gradient-to-r ${tierCfg.g} text-white`}>
                  {tierKey} Member
                </span>
              )}
            </div>
          </div>
        </div>
        {isSeller ? (
          <SellerTabs value={tab} onChange={setTab} />
        ) : (
          <UserTabs value={tab} onChange={setTab} />
        )}
      </header>

      {/* Main Content */}
      <div className="px-4 py-8 mx-auto max-w-7xl">
        {isSeller ? (
          // Seller Profile Content
          <>
            {tab === "dashboard" && <SellerDashboard user={user} toast={toast} />}
            {tab === "products" && <SellerProducts user={user} toast={toast} />}
            {tab === "orders" && <SellerOrders user={user} toast={toast} />}
            {tab === "earnings" && <SellerEarnings user={user} toast={toast} />}
            {tab === "reviews" && <SellerReviews user={user} toast={toast} />}
            {tab === "settings" && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
                {/* Seller Settings Sidebar */}
                <div className="lg:col-span-1">
                  <div className={`p-6 rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    {/* Profile Image */}
                    <div className="flex flex-col items-center text-center">
                      <div className="relative mb-4">
                        <div className="w-24 h-24 overflow-hidden border-2 border-orange-500 rounded-full">
                          {imagePreview ? (
                            <img
                              src={imagePreview}
                              alt="Preview"
                              className="object-cover w-full h-full"
                            />
                          ) : user?.profileImage ? (
                            <img
                              src={getProfileSrc(user.profileImage)}
                              alt={user?.name}
                              className="object-cover w-full h-full"
                            />
                          ) : (
                            <div className="flex items-center justify-center w-full h-full text-3xl font-bold text-orange-600 bg-orange-100">
                              {user?.name?.charAt(0)?.toUpperCase() || "S"}
                            </div>
                          )}
                        </div>
                        {isEditing && (
                          <label className="absolute bottom-0 right-0 p-1.5 bg-orange-500 rounded-full cursor-pointer hover:bg-orange-600">
                            <Camera size={14} className="text-white" />
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>

                          {user?.name}
                        </h2>
                        <MdVerified className='text-blue-600' size={16} />
                      </div>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {user?.email}
                      </p>



                      {!isEditing && (
                        <button
                          onClick={startEditing}
                          className="w-full px-4 py-2 mt-4 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600"
                        >
                          Edit Profile
                        </button>
                      )}

                      {isEditing && (
                        <div className="w-full mt-4 space-y-2">
                          {imageFile && (
                            <button
                              onClick={handleUploadPhoto}
                              disabled={uploading}
                              className="w-full px-4 py-2 text-sm font-semibold text-white bg-green-500 rounded-lg hover:bg-green-600 disabled:opacity-50"
                            >
                              {uploading ? 'Uploading...' : 'Upload Photo'}
                            </button>
                          )}
                          <button
                            onClick={() => setIsEditing(false)}
                            className="w-full px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Seller Quick Stats */}
                    <div className="grid grid-cols-2 gap-2 pt-4 mt-6 border-t border-gray-200">
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-500">{user?.productsCount || 0}</div>
                        <div className="text-xs text-gray-600">Products</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-500">{user?.sellerRating || 0}</div>
                        <div className="text-xs text-gray-600">Rating</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Seller Settings Main Content */}
                <div className="space-y-6 lg:col-span-3">
                  {/* Personal Information */}
                  <div className={`p-6 rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      Store Information
                    </h3>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {["name", "email", "address", "phone"].map((field) => {
                        const IconComponent = fieldIcons[field];
                        return (
                          <div key={field} className={field === "address" ? "md:col-span-2" : ""}>
                            <label className={`block mb-1 text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                              {field === 'name' ? 'Store Name' : fieldLabels[field]}
                            </label>
                            {isEditing ? (
                              <div className="relative">
                                <IconComponent className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                                  }`} />
                                <input
                                  type={field === "email" ? "email" : "text"}
                                  name={field}
                                  value={editedProfile[field]}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  disabled={field === "email" && user?.isAccountVerified}
                                  className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${field === "email" && user?.isAccountVerified
                                    ? theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-400'
                                    : currentTheme.input
                                    } ${errors[field] ? 'border-red-500' : ''}`}
                                  placeholder={field === 'name' ? 'Store Name' : fieldLabels[field]}
                                />
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <IconComponent className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
                                <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
                                  {user?.[field] || "Not set"}
                                </p>
                                {field === "email" && user?.isAccountVerified && (
                                  <span className="px-2 py-0.5 text-xs font-medium text-green-700 bg-green-100 rounded-full">
                                    Verified
                                  </span>
                                )}
                              </div>
                            )}
                            {errors[field] && (
                              <p className="mt-1 text-xs text-red-600">{errors[field]}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {isEditing && (
                      <div className="flex justify-end gap-3 mt-4">
                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="px-6 py-2.5 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600 disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    )}
                  </div>

                  <ProfileIdSection
                    customerId={user?.customerId}
                    sellerId={sellerIdValue}
                    isSeller={isSeller}
                    theme={theme}
                    onCopyCustomerId={copyCustomerId}
                    onShareCustomerId={shareCustomerId}
                    onCopySellerId={copySellerId}
                    onShareSellerId={shareSellerId}
                  />

                  {/* Store Settings */}
                  <div className={`p-6 rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      Store Settings
                    </h3>

                    <div className="space-y-4">
                      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <label className={`block mb-2 text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          Store Name
                        </label>
                        <input
                          type="text"
                          name="storeName"
                          disabled={!isEditing}
                          value={editedProfile.storeName}
                          onChange={handleChange}
                          className={`w-full px-4 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input} ${!isEditing ? 'opacity-70 cursor-not-allowed' : ''}`}
                          placeholder="Enter your store name"
                        />
                      </div>
                      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <label className={`block mb-2 text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          Store Description
                        </label>
                        <textarea
                          rows="4"
                          name="storeDescription"
                          disabled={!isEditing}
                          value={editedProfile.storeDescription}
                          onChange={handleChange}
                          className={`w-full px-4 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input} ${!isEditing ? 'opacity-70 cursor-not-allowed' : ''}`}
                          placeholder="Tell customers about your store..."

                        />
                      </div>

                      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <label className={`block mb-2 text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          Business Address
                        </label>
                        <input
                          type="text"
                          name="businessAddress"
                          disabled={!isEditing}
                          value={editedProfile.businessAddress}
                          onChange={handleChange}
                          className={`w-full px-4 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input} ${!isEditing ? 'opacity-70 cursor-not-allowed' : ''}`}
                          placeholder="Enter your business address"

                        />
                      </div>

                      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <label className={`block mb-2 text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          Tax Information
                        </label>
                        <input
                          type="text"
                          name="taxId"
                          disabled={!isEditing}
                          value={editedProfile.taxId}
                          onChange={handleChange}
                          className={`w-full px-4 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input} ${!isEditing ? 'opacity-70 cursor-not-allowed' : ''}`}
                          placeholder="Enter your tax ID / VAT number"

                        />
                      </div>

                      <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <label className={`block mb-2 text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          Website
                        </label>
                        <input
                          type="text"
                          name="website"
                          disabled={!isEditing}
                          value={editedProfile.website}
                          onChange={handleChange}
                          className={`w-full px-4 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input} ${!isEditing ? 'opacity-70 cursor-not-allowed' : ''}`}
                          placeholder="https://yourstore.com"
                        />
                      </div>

                      <button
                        onClick={handleSave}
                        disabled={!isEditing || saving}
                        className="w-full px-4 py-2.5 mt-2 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {saving ? "Saving..." : "Save Store Settings"}
                      </button>
                    </div>
                  </div>

                  {/* Danger Zone - Only for sellers */}
                  <div className="p-6 border border-red-200 bg-red-50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-red-900">Close Store</h3>
                        <p className="text-sm text-red-700">Permanently close your store and remove all listings</p>
                      </div>
                      <ConfirmDeleteModal
                        onConfirm={handleDeleteAccount}
                        onSendVerification={sendDeleteAccountOtp}
                        onVerifyCode={verifyDeleteAccountOtp}
                      >
                        <button className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">
                          Close Store
                        </button>
                      </ConfirmDeleteModal>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          // User Profile Content
          <>
            {tab === "profile" ? (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
                {/* Sidebar */}
                <div className="lg:col-span-1">
                  <div className={`p-6 rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    {/* Profile Image */}
                    <div className="flex flex-col items-center text-center">
                      <div className="relative mb-4">
                        <div className="w-24 h-24 overflow-hidden border-2 border-orange-500 rounded-full">
                          {imagePreview ? (
                            <img
                              src={imagePreview}
                              alt="Preview"
                              className="object-cover w-full h-full"
                            />
                          ) : user?.profileImage ? (
                            <img
                              src={getProfileSrc(user.profileImage)}
                              alt={user?.name}
                              className="object-cover w-full h-full"
                            />
                          ) : (
                            <div className="flex items-center justify-center w-full h-full text-3xl font-bold text-orange-600 bg-orange-100">
                              {user?.name?.charAt(0)?.toUpperCase() || "U"}
                            </div>
                          )}
                        </div>
                        {isEditing && (
                          <label className="absolute bottom-0 right-0 p-1.5 bg-orange-500 rounded-full cursor-pointer hover:bg-orange-600">
                            <Camera size={14} className="text-white" />
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {user?.name}
                      </h2>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {user?.email}
                      </p>

                      <UserBadges badges={user?.badges || []} className="mt-2" />

                      {!isEditing && (
                        <button
                          onClick={startEditing}
                          className="w-full px-4 py-2 mt-4 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600"
                        >
                          Edit Profile
                        </button>
                      )}

                      {isEditing && (
                        <div className="w-full mt-4 space-y-2">
                          {imageFile && (
                            <button
                              onClick={handleUploadPhoto}
                              disabled={uploading}
                              className="w-full px-4 py-2 text-sm font-semibold text-white bg-green-500 rounded-lg hover:bg-green-600 disabled:opacity-50"
                            >
                              {uploading ? 'Uploading...' : 'Upload Photo'}
                            </button>
                          )}
                          <button
                            onClick={() => setIsEditing(false)}
                            className="w-full px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-2 pt-4 mt-6 border-t border-gray-200">
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-500">{user?.ordersCount || 0}</div>
                        <div className="text-xs text-gray-600">Orders</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-500">{user?.reviewsCount || 0}</div>
                        <div className="text-xs text-gray-600">Reviews</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Content */}
                <div className="space-y-6 lg:col-span-3">
                  {/* Personal Information */}
                  <div className={`p-6 rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      Personal Information
                    </h3>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {["name", "email", "address", "phone", "dateOfBirth"].map((field) => {
                        const IconComponent = fieldIcons[field];
                        return (
                          <div key={field} className={field === "address" ? "md:col-span-2" : ""}>
                            <label className={`block mb-1 text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                              {fieldLabels[field]}
                            </label>
                            {isEditing ? (
                              <div className="relative">
                                <IconComponent className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                                  }`} />
                                <input
                                  type={field === "dateOfBirth" ? "date" : field === "email" ? "email" : "text"}
                                  name={field}
                                  value={editedProfile[field]}
                                  onChange={handleChange}
                                  onBlur={handleBlur}
                                  disabled={field === "email" && user?.isAccountVerified}
                                  className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${field === "email" && user?.isAccountVerified
                                    ? theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-400'
                                    : currentTheme.input
                                    } ${errors[field] ? 'border-red-500' : ''}`}
                                  placeholder={fieldLabels[field]}
                                />
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <IconComponent className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
                                <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
                                  {field === "dateOfBirth"
                                    ? user?.dateOfBirth
                                      ? format(new Date(user.dateOfBirth), "yyyy-MM-dd")
                                      : "Not set"
                                    : user?.[field] || "Not set"}
                                </p>
                                {field === "email" && user?.isAccountVerified && (
                                  <span className="px-2 py-0.5 text-xs font-medium text-green-700 bg-green-100 rounded-full">
                                    Verified
                                  </span>
                                )}
                              </div>
                            )}
                            {errors[field] && (
                              <p className="mt-1 text-xs text-red-600">{errors[field]}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {isEditing && (
                      <div className="flex justify-end gap-3 mt-4">
                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="px-6 py-2.5 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600 disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    )}
                  </div>

                  <ProfileIdSection
                    customerId={user?.customerId}
                    sellerId={sellerIdValue}
                    isSeller={isSeller}
                    theme={theme}
                    onCopyCustomerId={copyCustomerId}
                    onShareCustomerId={shareCustomerId}
                    onCopySellerId={copySellerId}
                    onShareSellerId={shareSellerId}
                  />

                  {/* Referral Program */}
                  <ReferralProgram
                    referralInfo={referralInfo}
                    onRemoveCoupon={handleRemoveCoupon}
                    toast={toast}
                    expanded={expandedSections.referral}
                    onToggle={() => toggleSection('referral')}
                  />

                  {/* Loyalty Points */}
                  <div className={`overflow-hidden rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}>
                    <button
                      onClick={() => toggleSection('loyalty')}
                      className="flex items-center justify-between w-full p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-amber-100">
                          <Star className="text-amber-600" size={20} />
                        </div>
                        <div>
                          <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            Loyalty Points
                          </h3>
                          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            Track your rewards and benefits
                          </p>
                        </div>
                      </div>
                      {expandedSections.loyalty ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>

                    {expandedSections.loyalty && (
                      <div className="px-6 pb-6">
                        <Suspense fallback={<div className="text-sm text-gray-500">Loading points...</div>}>
                          <LoyaltyPoints />
                        </Suspense>
                      </div>
                    )}
                  </div>

                  {/* Personal Coupons */}
                  <div className={`overflow-hidden rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}>
                    <button
                      onClick={() => toggleSection('personalCoupons')}
                      className="flex items-center justify-between w-full p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                          <Gift className="text-green-600" size={20} />
                        </div>
                        <div>
                          <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            My Coupons
                          </h3>
                          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            Your personal reward coupons
                          </p>
                        </div>
                      </div>
                      {expandedSections.personalCoupons ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>

                    {expandedSections.personalCoupons && (
                      <div className="px-6 pb-6">
                        <PersonalCouponsSection user={user} toast={toast} />
                      </div>
                    )}
                  </div>

                  {/* Login History */}
                  {loginHistory?.length > 0 && (
                    <div className={`overflow-hidden rounded-xl border shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                      }`}>
                      <button
                        onClick={() => toggleSection('loginHistory')}
                        className="flex items-center justify-between w-full p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-blue-100 rounded-lg">
                            <Shield className="text-blue-600" size={20} />
                          </div>
                          <div>
                            <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                              Recent Logins
                            </h3>
                            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                              Monitor your account activity
                            </p>
                          </div>
                        </div>
                        {expandedSections.loginHistory ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>

                      {expandedSections.loginHistory && (
                        <div className="px-6 pb-6">
                          <div className="flex items-center justify-between mb-4">
                            <p className="text-sm text-gray-600">{loginHistory.length} active sessions</p>
                            <button
                              onClick={logoutOtherDevices}
                              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-700 transition-colors bg-red-100 rounded-lg hover:bg-red-200"
                            >
                              <LogOut size={16} />
                              Logout Other Devices
                            </button>
                          </div>
                          <div className="space-y-3">
                            {loginHistory.map((it, i) => (
                              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                                <div>
                                  <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>
                                    {it.device || 'Unknown Device'}
                                  </p>
                                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                    {it.ip || 'IP not available'}
                                  </p>
                                </div>
                                <time className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                                  {it.loginAt ? format(new Date(it.loginAt), "MMM d, p") : 'Unknown'}
                                </time>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Danger Zone */}
                  <div className="p-6 border border-red-200 bg-red-50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-red-900">Delete Account</h3>
                        <p className="text-sm text-red-700">Permanently delete your account and all data</p>
                      </div>
                      <ConfirmDeleteModal
                        onConfirm={handleDeleteAccount}
                        onSendVerification={sendDeleteAccountOtp}
                        onVerifyCode={verifyDeleteAccountOtp}
                      >
                        <button className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">
                          Delete
                        </button>
                      </ConfirmDeleteModal>
                    </div>
                  </div>
                </div>
              </div>
            ) : tab === "orders" ? (
              <UserOrdersTab user={user} toast={toast} />
            ) : tab === "wishlist" ? (
              <UserWishlistTab user={user} toast={toast} />
            ) : tab === "security" ? (
              <SecurityTab
                backendUrl={backendUrl}
                authHeaders={authHeaders}
                logoutOtherDevices={logoutOtherDevices}
                fetchUserProfile={fetchUserProfile}
                user={user}
                toast={toast}
                theme={theme}
              />
            ) : (
              <PreferencesTab
                backendUrl={backendUrl}
                authHeaders={authHeaders}
                user={user}
                toast={toast}
                theme={theme}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Security Tab Component (updated with theme support)
const SecurityTab = ({ backendUrl, authHeaders, logoutOtherDevices, fetchUserProfile, user, toast, theme }) => {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [toggling2FA, setToggling2FA] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const themeStyles = {
    dark: {
      bg: 'bg-gray-800',
      text: 'text-gray-100',
      secondary: 'text-gray-400',
      border: 'border-gray-700',
      input: 'bg-gray-700 border-gray-600 text-gray-100'
    },
    light: {
      bg: 'bg-white',
      text: 'text-gray-900',
      secondary: 'text-gray-600',
      border: 'border-gray-200',
      input: 'bg-white border-gray-300 text-gray-900'
    }
  };

  const currentTheme = themeStyles[theme || 'light'];

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const validatePassword = () => {
    const errors = {};

    if (!passwordData.currentPassword) {
      errors.currentPassword = "Current password is required";
    }

    if (!passwordData.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters";
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    return errors;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    const errors = validatePassword();
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    setChangingPassword(true);
    try {
      const response = await axios.post(
        `${backendUrl}/api/user/change-password`,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        },
        authHeaders
      );

      if (response.data.success) {
        toast.success("Password changed successfully");
        setShowChangePassword(false);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setPasswordErrors({});
      } else {
        toast.error(response.data.message || "Failed to change password");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setChangingPassword(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleToggle2FA = async () => {
    try {
      setToggling2FA(true);
      const enable = !user?.twoFactorEnabled;
      const res = await axios.post(`${backendUrl}/api/user/2fa/toggle`, { enable }, authHeaders);
      if (res?.data?.success) {
        toast.success(`Two-Factor ${enable ? 'enabled' : 'disabled'}`);
        await fetchUserProfile?.();
      } else {
        toast.error(res?.data?.message || 'Failed to update 2FA');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update 2FA');
    } finally {
      setToggling2FA(false);
    }
  };

  return (
    <div className={`max-w-4xl mx-auto space-y-6`}>
      <div className={`p-6 rounded-xl border shadow-sm ${currentTheme.bg} ${currentTheme.border}`}>
        <h2 className={`text-xl font-semibold mb-6 ${currentTheme.text}`}>Security Settings</h2>

        <div className="space-y-4">
          {/* 2FA Setting */}
          <div className={`flex items-center justify-between p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <div>
              <h3 className={`font-semibold ${currentTheme.text}`}>Two-Factor Authentication</h3>
              <p className={`text-sm ${currentTheme.secondary}`}>Add an extra layer of security</p>
            </div>
            <button
              onClick={handleToggle2FA}
              disabled={toggling2FA}
              className={`px-4 py-2 text-sm font-semibold rounded-lg ${user?.twoFactorEnabled
                ? 'text-red-700 bg-red-100 hover:bg-red-200'
                : 'text-orange-600 bg-orange-100 hover:bg-orange-200'
                }`}
            >
              {toggling2FA ? 'Updating...' : user?.twoFactorEnabled ? 'Disable' : 'Enable'}
            </button>
          </div>

          {/* Active Sessions */}
          <div className={`flex items-center justify-between p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <div>
              <h3 className={`font-semibold ${currentTheme.text}`}>Active Sessions</h3>
              <p className={`text-sm ${currentTheme.secondary}`}>Manage your logged-in devices</p>
            </div>
            <button
              onClick={logoutOtherDevices}
              className="px-4 py-2 text-sm font-semibold text-red-700 bg-red-100 rounded-lg hover:bg-red-200"
            >
              Logout Others
            </button>
          </div>

          {/* Change Password */}
          <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className={`font-semibold ${currentTheme.text}`}>Change Password</h3>
                <p className={`text-sm ${currentTheme.secondary}`}>Update your account password</p>
              </div>
              <button
                onClick={() => setShowChangePassword(!showChangePassword)}
                className="px-4 py-2 text-sm font-semibold text-orange-600 bg-orange-100 rounded-lg hover:bg-orange-200"
              >
                {showChangePassword ? 'Cancel' : 'Change'}
              </button>
            </div>

            {showChangePassword && (
              <form onSubmit={handlePasswordSubmit} className={`p-4 mt-4 border rounded-lg ${currentTheme.border}`}>
                {['currentPassword', 'newPassword', 'confirmPassword'].map((field) => (
                  <div key={field} className="mb-4">
                    <label className={`block mb-2 text-sm font-medium ${currentTheme.text}`}>
                      {field === 'currentPassword' ? 'Current Password' :
                        field === 'newPassword' ? 'New Password' : 'Confirm New Password'}
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswords[field] ? "text" : "password"}
                        name={field}
                        value={passwordData[field]}
                        onChange={handlePasswordChange}
                        className={`w-full rounded-lg border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 ${currentTheme.input}`}
                        placeholder="Enter password"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility(field)}
                        className="absolute text-gray-500 -translate-y-1/2 right-3 top-1/2 hover:text-gray-700"
                      >
                        {showPasswords[field] ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {passwordErrors[field] && (
                      <p className="mt-1 text-xs text-red-600">{passwordErrors[field]}</p>
                    )}
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full py-2.5 px-4 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 disabled:opacity-50"
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Preferences Tab Component (updated with theme support)
const PreferencesTab = ({ backendUrl, authHeaders, user, toast, theme }) => {
  const [activeSubTab, setActiveSubTab] = useState('notifications');

  const themeStyles = {
    dark: {
      bg: 'bg-gray-800',
      text: 'text-gray-100',
      secondary: 'text-gray-400',
      border: 'border-gray-700'
    },
    light: {
      bg: 'bg-white',
      text: 'text-gray-900',
      secondary: 'text-gray-600',
      border: 'border-gray-200'
    }
  };

  const currentTheme = themeStyles[theme || 'light'];

  return (
    <div className={`max-w-4xl mx-auto`}>
      <div className={`flex gap-2 p-2 mb-8 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
        {[
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'appearance', label: 'Appearance', icon: Palette },
          { id: 'language', label: 'Language & Currency', icon: Globe }
        ].map((tab) => {
          const IconComponent = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${active
                ? theme === 'dark' ? 'bg-gray-700 text-white' : 'bg-white text-gray-900 shadow-sm'
                : theme === 'dark' ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              <IconComponent size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeSubTab === 'notifications' && (
        <div className={`p-6 rounded-xl border shadow-sm ${currentTheme.bg} ${currentTheme.border}`}>
          <h2 className={`text-xl font-semibold mb-6 ${currentTheme.text}`}>Notification Preferences</h2>
          <NotificationPreferences toast={toast} />
        </div>
      )}

      {activeSubTab === 'appearance' && (
        <div className={`p-6 rounded-xl border shadow-sm ${currentTheme.bg} ${currentTheme.border}`}>
          <h2 className={`text-xl font-semibold mb-6 ${currentTheme.text}`}>Appearance Settings</h2>
          <ThemeSelector toast={toast} />
        </div>
      )}

      {activeSubTab === 'language' && (
        <div className={`p-6 rounded-xl border shadow-sm ${currentTheme.bg} ${currentTheme.border}`}>
          <h2 className={`text-xl font-semibold mb-6 ${currentTheme.text}`}>Language & Currency</h2>
          <LanguageCurrencySelector />
        </div>
      )}
    </div>
  );
};

export default MyProfile;