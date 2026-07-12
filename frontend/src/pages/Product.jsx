import React, { useContext, useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Loading from "../components/Loading";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Share2,
  ShieldCheck,
  Truck,
  RefreshCw,
  Sparkles,
  Star,
  ChevronRight,
  Info,
  ZoomIn,
  Minus,
  Plus,
  Check,
  ShoppingCart,
  Eye,
  ArrowLeft,
  Clock,
  Award,
  ThumbsUp,
  MessageCircle,
  Package,
  Shield,
  CreditCard,
  Gift,
  Tag,
  Percent,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Linkedin,
  Globe,
  Download,
  Printer,
  Copy,
  ExternalLink,
  AlertCircle,
  CheckCircle,
  XCircle,
  HelpCircle,
  Settings,
  User,
  Lock,
  Unlock,
  EyeOff,
  Edit,
  Trash2,
  MoreVertical,
  Filter,
  Search,
  Menu,
  Home,
  ShoppingBag,
  Users,
  BarChart,
  TrendingUp,
  Calendar,
  Camera,
  Video,
  Image,
  FileText,
  BookOpen,
  Headphones,
  MessageSquare,
  Send,
  Upload,
  DownloadCloud,
  UploadCloud,
  Cloud,
  CloudOff,
  Wifi,
  WifiOff,
  Bluetooth,
  BluetoothConnected,
  BluetoothOff,
  Battery,
  BatteryCharging,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BatteryWarning,
  Cpu,
  HardDrive,
  Database,
  Server,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Watch,
  Camera as CameraIcon,
  Headphones as HeadphonesIcon,
  Speaker,
  Mic,
  MicOff,
  Volume1,
  Volume2,
  VolumeX,
  Music,
  Radio,
  Podcast,
  PlayCircle,
  PauseCircle,
  StopCircle,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Heart as HeartIcon,
  HeartOff,
  Bookmark,
  BookmarkMinus,
  BookmarkPlus,
  BookmarkX,
  Star as StarIcon,
  StarHalf,
  StarOff,
  ThumbsUp as ThumbsUpIcon,
  ThumbsDown,
  Smile,
  Frown,
  Meh,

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
  Navigation,
  Map,
  MapPin as MapPinIcon,
  Flag,
  Award as AwardIcon,
  Medal,
  Trophy,
  Gift as GiftIcon,
  PartyPopper,
  Sparkles as SparklesIcon,
  Flame,
  TrendingUp as TrendingUpIcon,
  TrendingDown,
  Activity,
  Heart as HeartIcon2,
  ShoppingCart as ShoppingCartIcon,
  Store,
  Truck as TruckIcon,
  Package as PackageIcon,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  CreditCard as CreditCardIcon,
  DollarSign,
  Percent as PercentIcon,
  Tag as TagIcon,
  Bookmark as BookmarkIcon,
  Grid,
  List,
  LayoutGrid,
  Layers,
  Moon,
  Sun,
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
  Thermometer,
  Wind,
  Droplet,
  Sunrise,
  Sunset,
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
  Sparkles as SparklesIcon2,
  Flame as FlameIcon,
  TrendingUp as TrendingUpIcon2,
  TrendingDown as TrendingDownIcon,
  Activity as ActivityIcon,
} from "lucide-react";

import {
} from "react-icons/md";
import { ShopContext } from "../context/ShopContext";
import RelatedProducts from "../components/RelatedProducts";
import StarRating from "../components/StarRating";
import UserBadges from "../components/UserBadges";
import LimitedEditionCountdown from "../components/LimitedEditionCountdown";

// Enhanced Star Input Component
const StarInput = ({ rating, onChange, size = "md", theme = 'light' }) => {
  const [hover, setHover] = useState(0);
  const sizeClasses = {
    sm: "text-xl gap-0.5",
    md: "text-2xl gap-1",
    lg: "text-3xl gap-2"
  };

  return (
    <div className={`flex ${sizeClasses[size]} mb-2`}>
      {[...Array(5)].map((_, i) => {
        const index = i + 1;
        const filled = hover ? index <= hover : index <= rating;
        return (
          <button
            type="button"
            key={index}
            onClick={() => onChange(index)}
            onMouseEnter={() => setHover(index)}
            onMouseLeave={() => setHover(0)}
            aria-label={`Rate ${index} stars`}
            className={`transition-all duration-200 ${filled
              ? "text-yellow-400 scale-110"
              : theme === 'dark' ? "text-gray-600 hover:text-yellow-300" : "text-gray-300 hover:text-yellow-200"
              } hover:scale-125 active:scale-95`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
};

// Image Zoom Modal
const ImageZoomModal = ({ image, isOpen, onClose, theme = 'light' }) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative max-w-4xl max-h-[90vh] p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute z-10 p-2 text-white transition-colors rounded-full top-2 right-2 bg-black/50 hover:bg-black/70"
        >
          <X className="w-5 h-5" />
        </button>
        <img
          src={image}
          alt="Zoomed product"
          className="object-contain w-full h-full max-h-[80vh] rounded-2xl"
        />
      </motion.div>
    </motion.div>
  );
};

// Size Guide Modal
const SizeGuideModal = ({ isOpen, onClose, category, theme = 'light' }) => {
  const sizeGuides = {
    clothing: {
      title: "Clothing Size Guide",
      units: "inches",
      table: [
        { size: "XS", chest: "32-34", waist: "26-28", hip: "34-36" },
        { size: "S", chest: "34-36", waist: "28-30", hip: "36-38" },
        { size: "M", chest: "36-38", waist: "30-32", hip: "38-40" },
        { size: "L", chest: "38-40", waist: "32-34", hip: "40-42" },
        { size: "XL", chest: "40-42", waist: "34-36", hip: "42-44" },
      ]
    },
    shoes: {
      title: "Shoe Size Guide",
      units: "US",
      table: [
        { size: "6", length: "9.25" },
        { size: "7", length: "9.625" },
        { size: "8", length: "10" },
        { size: "9", length: "10.375" },
        { size: "10", length: "10.75" },
        { size: "11", length: "11.125" },
        { size: "12", length: "11.5" },
      ]
    }
  };

  const guide = sizeGuides[category] || sizeGuides.clothing;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className={`rounded-3xl p-4 sm:p-6 w-full mx-2 max-h-[85vh] overflow-y-auto ${theme === 'dark' ? 'bg-gray-800 text-gray-100' : 'bg-white'
              }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-bold sm:text-xl ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
                }`}>
                {guide.title}
              </h3>
              <button
                onClick={onClose}
                className={`p-2 transition-colors rounded-full ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100'
                  }`}
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className={`border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                    }`}>
                    <th className={`py-2 font-semibold text-left sm:py-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                      }`}>
                      Size
                    </th>
                    {guide.table[0].chest && <th className={`py-2 font-semibold text-left sm:py-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                      }`}>Chest</th>}
                    {guide.table[0].waist && <th className={`py-2 font-semibold text-left sm:py-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                      }`}>Waist</th>}
                    {guide.table[0].hip && <th className={`py-2 font-semibold text-left sm:py-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                      }`}>Hip</th>}
                    {guide.table[0].length && <th className={`py-2 font-semibold text-left sm:py-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                      }`}>Length ({guide.units})</th>}
                  </tr>
                </thead>
                <tbody>
                  {guide.table.map((row, index) => (
                    <tr key={index} className={`border-b ${theme === 'dark'
                      ? 'border-gray-700 hover:bg-gray-700'
                      : 'border-gray-100 hover:bg-gray-50'
                      }`}>
                      <td className={`py-2 font-medium sm:py-3 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                        }`}>
                        {row.size}
                      </td>
                      {row.chest && <td className={`py-2 sm:py-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'
                        }`}>{row.chest}</td>}
                      {row.waist && <td className={`py-2 sm:py-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'
                        }`}>{row.waist}</td>}
                      {row.hip && <td className={`py-2 sm:py-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'
                        }`}>{row.hip}</td>}
                      {row.length && <td className={`py-2 sm:py-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'
                        }`}>{row.length}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={`p-3 mt-4 sm:p-4 rounded-xl ${theme === 'dark' ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-50 text-blue-700'
              }`}>
              <p className="text-xs sm:text-sm">
                <strong>Tip:</strong> Measure your body and compare with the chart above for the best fit.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Quantity Selector Component
const QuantitySelector = ({ quantity, onQuantityChange, maxStock, theme = 'light' }) => {
  return (
    <div className={`flex items-center justify-between p-3 sm:p-4 rounded-2xl transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
      }`}>
      <span className={`text-sm font-medium transition-colors duration-300 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
        }`}>
        Quantity
      </span>
      <div className="flex items-center gap-3">
        <button
          onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
          disabled={quantity <= 1}
          className={`p-2 transition-colors border rounded-full disabled:opacity-50 disabled:cursor-not-allowed ${theme === 'dark'
            ? 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
            : 'bg-white border-gray-300 hover:bg-gray-50'
            }`}
        >
          <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>
        <span className={`w-6 text-sm font-semibold text-center sm:w-8 sm:text-base transition-colors duration-300 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
          }`}>
          {quantity}
        </span>
        <button
          onClick={() => onQuantityChange(Math.min(maxStock, quantity + 1))}
          disabled={quantity >= maxStock}
          className={`p-2 transition-colors border rounded-full disabled:opacity-50 disabled:cursor-not-allowed ${theme === 'dark'
            ? 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
            : 'bg-white border-gray-300 hover:bg-gray-50'
            }`}
        >
          <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>
      </div>
      {maxStock < 10 && (
        <span className={`hidden text-xs sm:inline ${theme === 'dark' ? 'text-amber-300' : 'text-amber-600'
          }`}>
          Only {maxStock} left
        </span>
      )}
    </div>
  );
};

// Mobile Navigation Header
const MobileHeader = ({ productName, onBack, onWishlist, onShare, isWishlisted, theme = 'light' }) => {
  return (
    <div className={`sticky top-0 z-30 flex items-center justify-between p-4 border-b backdrop-blur-sm lg:hidden transition-all duration-300 ${theme === 'dark'
      ? 'bg-gray-800/95 border-gray-700'
      : 'bg-white/95 border-gray-200'
      }`}>
      <button
        onClick={onBack}
        className={`p-2 transition-colors rounded-full ${theme === 'dark'
          ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      <h1 className={`flex-1 mx-4 text-sm font-semibold text-center truncate transition-colors duration-300 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
        }`}>
        {productName}
      </h1>

      <div className="flex items-center gap-1">
        <button
          onClick={onWishlist}
          className={`p-2 rounded-full transition-colors ${isWishlisted
            ? "text-red-500"
            : theme === 'dark'
              ? "text-gray-400 hover:text-gray-300"
              : "text-gray-600 hover:text-gray-700"
            }`}
        >
          <Heart className={`w-5 h-5 ${isWishlisted ? "fill-current" : ""}`} />
        </button>
        <button
          onClick={onShare}
          className={`p-2 transition-colors rounded-full ${theme === 'dark'
            ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
            : 'text-gray-600 hover:text-gray-700 hover:bg-gray-100'
            }`}
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// Skeleton Loader
const Skeleton = ({ theme = 'light' }) => (
  <div className={`max-w-6xl px-4 py-4 mx-auto sm:py-16 transition-all duration-300 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className={`flex items-center justify-center rounded-3xl h-[300px] sm:h-[460px] transition-all duration-300 ${theme === 'dark'
        ? 'bg-gradient-to-br from-gray-800 to-gray-700'
        : 'bg-gradient-to-br from-gray-100 to-gray-200'
        }`}>
        <Loading />
      </div>
      <div className="space-y-4">
        <div className={`flex items-center justify-center w-full h-32 rounded-2xl transition-all duration-300 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
          <Loading />
        </div>
      </div>
    </div>
  </div>
);

const Product = () => {
  const { productId } = useParams();
  const { backendUrl, currency, user, addToCart, token, recommendedSize, theme = 'light' } = useContext(ShopContext);

  const [productData, setProductData] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [size, setSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [reviews, setReviews] = useState([]);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewMediaFiles, setReviewMediaFiles] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [limitedInfo, setLimitedInfo] = useState(null);
  const [isExpired, setIsExpired] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [alsoBoughtProducts, setAlsoBoughtProducts] = useState([]);

  const navigate = useNavigate();

  // Theme styles - Daraz Orange Theme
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
      button: {
        primary: 'bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white',
        secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300',
        accent: 'bg-orange-600 hover:bg-orange-500 text-white'
      },
      input: 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400',
      hover: 'hover:bg-gray-700'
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
      button: {
        primary: 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
        accent: 'bg-orange-500 hover:bg-orange-600 text-white'
      },
      input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-500',
      hover: 'hover:bg-gray-50'
    }
  };

  const currentTheme = themeStyles[theme];

  // Get full image URL
  const getFullImageUrl = (imgPath) => {
    if (!imgPath || typeof imgPath !== "string") return null;

    const trimmedPath = imgPath.trim();
    if (!trimmedPath) return null;
    if (/^(https?:)?\/\//i.test(trimmedPath) || trimmedPath.startsWith("data:")) return trimmedPath;

    return `${backendUrl}/${trimmedPath.replace(/^\/+/, "")}`;
  };

  // Fetch product data
  const fetchProduct = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/product/${productId}`, {
        withCredentials: true
      });
      if (res.data.success) {
        const product = res.data.product;
        const productImages = [product?.images, product?.image]
          .flatMap((value) => (Array.isArray(value) ? value : [value]))
          .map(getFullImageUrl)
          .filter(Boolean);
        const normalizedProduct = {
          ...product,
          images: productImages,
          image: productImages,
        };
        setProductData(normalizedProduct);
        if (product.colors?.length) setSelectedColor(product.colors[0]);
        if (res.data.userRating) setUserRating(res.data.userRating);
        if (productImages.length > 0) {
          setSelectedImage(productImages[0]);
        }

        // Check wishlist status
        if (user && token) {
          checkWishlistStatus(product._id);
        }

        // Add to recently viewed
        addToRecentlyViewed(normalizedProduct);
      } else {
        toast.error("Product not found");
      }
    } catch {
      toast.error("Failed to fetch product");
    }
  };

  // Add to recently viewed
  const addToRecentlyViewed = (product) => {
    const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
    const filtered = viewed.filter(item => item._id !== product._id);
    const updated = [product, ...filtered].slice(0, 10);
    localStorage.setItem('recentlyViewed', JSON.stringify(updated));
    setRecentlyViewed(updated);
  };

  // Check wishlist status
  const checkWishlistStatus = async (productId) => {
    try {
      const res = await axios.get(`${backendUrl}/api/wishlist/check/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setIsWishlisted(res.data.isInWishlist);
    } catch (error) {
      console.error("Failed to check wishlist status:", error);
    }
  };

  // Toggle wishlist
  const toggleWishlist = async () => {
    if (!user) {
      toast.warn("Please log in to manage your wishlist");
      navigate("/auth/sign-in");
      return;
    }

    try {
      if (isWishlisted) {
        await axios.delete(`${backendUrl}/api/wishlist/${productData._id}`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        });
        setIsWishlisted(false);
        toast.success("Removed from wishlist");
      } else {
        await axios.post(`${backendUrl}/api/wishlist`,
          { productId: productData._id },
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true
          }
        );
        setIsWishlisted(true);
        toast.success("Added to wishlist!");
      }
    } catch (error) {
      toast.error("Failed to update wishlist");
    }
  };

  // Share product
  const shareProduct = async () => {
    const shareData = {
      title: productData.name,
      text: productData.description,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      setShowShareOptions(true);
    }
  };

  // Copy link
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
    setShowShareOptions(false);
  };

  const fetchAlsoBoughtProducts = async () => {
    if (!productId) return;
    try {
      const res = await axios.get(`${backendUrl}/api/product/recommendations`, {
        params: { type: 'also-bought', productId, limit: 8 },
        withCredentials: true
      });
      if (res.data?.success) {
        setAlsoBoughtProducts((res.data.recommendations || []).filter((item) => String(item._id) !== String(productId)));
      }
    } catch (error) {
      console.error('Failed to fetch also-bought recommendations', error);
    }
  };

  // Fetch limited edition info
  const fetchLimitedInfo = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/product/${productId}/limited`, {
        withCredentials: true
      });
      if (res.data.success) {
        setLimitedInfo(res.data);
        setIsExpired(!!res.data.expired);
      }
    } catch (err) {
      console.error("Failed to fetch limited edition info", err);
    }
  };

  // Fetch reviews
  const fetchReviews = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/review/${productId}`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data.success) {
        setReviews(res.data.reviews || []);
        const userReview = res.data.reviews.find((r) => r.userId?._id === user?._id);
        if (userReview) {
          setReviewText(userReview.comment || "");
          setReviewRating(userReview.rating || 0);
          setUserRating(userReview.rating || 0);
          setIsEditing(true);
        } else {
          setReviewText("");
          setReviewRating(0);
          setIsEditing(false);
        }
      }
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    }
  };

  // Submit review
  const handleReviewSubmit = async () => {
    if (!reviewRating) return toast.warn("Please select a rating");
    try {
      const formData = new FormData();
      formData.append("productId", productId);
      formData.append("rating", String(reviewRating));
      formData.append("comment", reviewText);
      reviewMediaFiles.forEach((file) => formData.append("media", file));

      const res = await axios.post(`${backendUrl}/api/review`, formData, {
        withCredentials: true,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "multipart/form-data",
        },
      });
      if (res.data.success) {
        toast.success("Review submitted and sent for moderation");
        setReviewMediaFiles([]);
        fetchReviews();
        fetchProduct();
      } else {
        toast.error(res.data.message || "Failed to submit review");
      }
    } catch {
      toast.error("Error submitting review");
    }
  };


  const handleHelpfulVote = async (reviewId) => {
    if (!token) return toast.warn("Please log in to vote reviews");
    try {
      const res = await axios.post(
        `${backendUrl}/api/review/${reviewId}/helpful`,
        {},
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.data.success) fetchReviews();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to vote review");
    }
  };

  // Report product
  const handleReport = async () => {
    if (!reportReason) {
      toast.warn("Please select a reason");
      return;
    }

    try {
      await axios.post(
        `${backendUrl}/api/report/product`,
        {
          productId,
          reason: reportReason
        },
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );
      toast.success("Report submitted. Thank you for helping us improve!");
      setShowReportModal(false);
      setReportReason("");
    } catch (error) {
      toast.error("Failed to submit report");
    }
  };

  // Add to cart with enhanced functionality
  const handleAddToCart = () => {
    if (!user) {
      toast.warn("Please log in to add items to your cart");
      navigate("/auth/sign-in");
      return;
    }

    const needSize = productData?.sizes?.length > 0;
    const needColor = productData?.colors?.length > 0;

    if (needSize && !size) {
      return toast.warn("Please select a size!");
    }

    if (needColor && !selectedColor) {
      return toast.warn("Please select a color!");
    }

    if (outOfStock) return toast.warn("This item is out of stock");

    // Add multiple quantities to cart
    for (let i = 0; i < quantity; i++) {
      addToCart(
        productData._id,
        needSize ? size : null,
        needColor ? selectedColor : null
      );
    }

    toast.success(`Added ${quantity} item${quantity > 1 ? 's' : ''} to cart!`);
  };

  // Buy Now functionality
  const handleBuyNow = () => {
    handleAddToCart();
    setTimeout(() => navigate("/cart"), 500);
  };

  // Add to compare
  const handleAddToCompare = () => {
    const compareList = JSON.parse(localStorage.getItem('compareList') || '[]');
    if (compareList.length >= 4) {
      toast.warn("You can compare up to 4 items at a time");
      return;
    }
    if (compareList.some(item => item._id === productData._id)) {
      toast.info("Product already in comparison list");
      return;
    }
    compareList.push(productData);
    localStorage.setItem('compareList', JSON.stringify(compareList));
    toast.success("Added to compare list");
  };

  useEffect(() => {
    if (productId) {
      fetchProduct();
      fetchReviews();
      fetchLimitedInfo();
      fetchAlsoBoughtProducts();

      // Load recently viewed
      const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      setRecentlyViewed(viewed);
    }
  }, [productId]);

  if (!productData) return <Skeleton theme={theme} />;

  const sizesToShow = productData.sizes?.length > 0 ? productData.sizes : ["XS", "S", "M", "L", "XL"];
  const currentStock = limitedInfo?.isLimitedEdition ? limitedInfo.remainingStock : (productData.stock ?? 0);
  const outOfStock = !currentStock || currentStock <= 0;
  const averageRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}>
      {/* Mobile Header */}
      <MobileHeader
        productName={productData.name}
        onBack={() => navigate(-1)}
        onWishlist={toggleWishlist}
        onShare={shareProduct}
        isWishlisted={isWishlisted}
        theme={theme}
      />

      {/* Breadcrumb - Hidden on mobile */}
      <div className="relative hidden px-4 pt-4 pb-2 mx-auto max-w-7xl sm:block">
        <nav className={`flex items-center gap-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
          <Link to="/" className={`hover:text-orange-500 transition-colors`}>Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link
            to={`/products?category=${encodeURIComponent(productData.category || "")}`}
            className={`hover:text-orange-500 transition-colors`}
          >
            {productData.category || "Products"}
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className={`font-medium truncate max-w-[50vw] ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
            }`}>
            {productData.name}
          </span>
        </nav>
      </div>

      {/* Main Content */}
      <div className="relative px-4 pb-32 mx-auto max-w-7xl sm:pb-16">
        <div className="grid gap-6 lg:grid-cols-2 xl:gap-12">
          {/* Image Gallery */}
          <div className="relative">
            <div className="sticky top-4">
              {/* Main Image */}
              <div className={`relative overflow-hidden rounded-xl border ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                {selectedImage ? (
                  <>
                    <img
                      src={selectedImage}
                      alt={productData.name}
                      className="object-cover w-full h-[300px] sm:h-[500px] cursor-zoom-in"
                      onClick={() => setZoomImage(selectedImage)}
                    />
                    <button
                      onClick={() => setZoomImage(selectedImage)}
                      className={`absolute p-2 rounded-full shadow-lg top-2 right-2 ${theme === 'dark'
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                      <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </>
                ) : (
                  <div className={`flex items-center justify-center w-full h-[300px] sm:h-[500px] ${theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-400'
                    }`}>
                    No Image Available
                  </div>
                )}

                {/* Badges */}
                <div className="absolute flex flex-col gap-1 top-2 left-2 sm:top-4 sm:left-4">
                  {limitedInfo?.isLimitedEdition && !isExpired && currentStock > 0 && (
                    <span className="px-2 py-1 text-xs font-bold text-white rounded-full bg-gradient-to-r from-orange-500 to-red-500">
                      LIMITED
                    </span>
                  )}
                  {productData.discount > 0 && (
                    <span className="px-2 py-1 text-xs font-bold text-white bg-green-500 rounded-full">
                      -{productData.discount}%
                    </span>
                  )}
                  {productData.isNew && (
                    <span className="px-2 py-1 text-xs font-bold text-white bg-blue-500 rounded-full">
                      NEW
                    </span>
                  )}
                </div>
              </div>

              {/* Image Thumbnails */}
              <div className="flex gap-2 pb-2 mt-3 overflow-x-auto">
                {productData.images?.map((img, idx) => {
                  const fullUrl = getFullImageUrl(img);
                  const active = selectedImage === fullUrl;

                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(fullUrl)}
                      className={`flex-shrink-0 overflow-hidden rounded-lg transition-all ${active
                        ? "ring-2 ring-orange-500 scale-105"
                        : theme === 'dark'
                          ? "ring-1 ring-gray-700 hover:ring-gray-600"
                          : "ring-1 ring-gray-200 hover:ring-gray-300"
                        }`}
                    >
                      <img
                        src={fullUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="object-cover w-12 h-12 sm:w-20 sm:h-20"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Product Information */}
          <div className="space-y-4 sm:space-y-6">
            {/* Product Header */}
            <div className={`p-4 rounded-xl border sm:p-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              }`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h1 className={`mb-2 text-xl font-bold sm:text-3xl ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
                    }`}>
                    {productData.name}
                  </h1>

                  <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:gap-4">
                    <div className="flex items-center gap-2">
                      <StarRating rating={parseFloat(averageRating)} />
                      <span className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                        ({reviews.length} reviews)
                      </span>
                    </div>
                    {userRating > 0 && (
                      <>
                        <span className={`hidden w-1 h-1 rounded-full sm:block ${theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
                          }`} />
                        <span className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                          }`}>
                          Your rating: {userRating}★
                        </span>
                      </>
                    )}
                  </div>

                  {/* Price Section */}
                  <div className="flex items-center gap-3 mb-4">
                    <span className={`text-2xl font-bold sm:text-3xl ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
                      }`}>
                      {currency}{productData.price}
                    </span>
                    {productData.originalPrice > productData.price && (
                      <>
                        <span className={`text-lg line-through sm:text-xl ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                          }`}>
                          {currency}{productData.originalPrice}
                        </span>
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${theme === 'dark'
                          ? 'text-green-300 bg-green-900/30'
                          : 'text-green-600 bg-green-50'
                          }`}>
                          Save {currency}{(productData.originalPrice - productData.price).toFixed(2)}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Stock Status */}
                  <div className="flex items-center gap-3 mb-4">
                    {currentStock > 0 ? (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-green-300' : 'text-green-700'
                          }`}>
                          In stock ({currentStock} available)
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        <span className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-red-300' : 'text-red-700'
                          }`}>
                          Out of stock
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons - Desktop */}
                <div className="items-center hidden gap-2 sm:flex">
                  <button
                    onClick={toggleWishlist}
                    className={`p-3 rounded-lg transition-all ${isWishlisted
                      ? theme === 'dark'
                        ? "bg-red-900/30 text-red-400"
                        : "bg-red-50 text-red-500"
                      : theme === 'dark'
                        ? "bg-gray-700 text-gray-400 hover:bg-gray-600"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                  >
                    <Heart className={`w-5 h-5 ${isWishlisted ? "fill-current" : ""}`} />
                  </button>
                  <button
                    onClick={shareProduct}
                    className={`p-3 rounded-lg transition-colors ${theme === 'dark'
                      ? 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Limited Edition Countdown */}
              {limitedInfo?.isLimitedEdition && !isExpired && currentStock > 0 && (
                <div className={`p-3 mt-4 border rounded-lg ${theme === 'dark'
                  ? 'border-orange-800 bg-orange-900/20'
                  : 'border-orange-200 bg-orange-50'
                  }`}>
                  <LimitedEditionCountdown
                    saleEndTime={limitedInfo.saleEndTime}
                    onExpire={() => setIsExpired(true)}
                  />
                </div>
              )}
            </div>

            {/* Product Options */}
            <div className={`p-4 rounded-xl border sm:p-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              }`}>
              {/* Size Selection */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <label className={`text-base font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                    }`}>
                    Select Size
                  </label>
                  <button
                    onClick={() => setShowSizeGuide(true)}
                    className={`flex items-center gap-1 text-xs font-medium ${theme === 'dark'
                      ? 'text-blue-400 hover:text-blue-300'
                      : 'text-blue-600 hover:text-blue-700'
                      }`}
                  >
                    <Info className="w-3 h-3 sm:w-4 sm:h-4" />
                    Size Guide
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {sizesToShow.map((s) => {
                    const active = size === s;

                    return (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`relative p-3 rounded-lg border-2 text-xs sm:text-sm font-semibold transition-all ${active
                          ? "border-orange-500 bg-orange-50 text-orange-700"
                          : theme === 'dark'
                            ? "border-gray-700 bg-gray-700 text-gray-300 hover:border-gray-600"
                            : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                          }`}
                      >
                        {s}
                        {active && (
                          <div className="absolute flex items-center justify-center w-3 h-3 bg-orange-500 rounded-full -top-1 -right-1 sm:w-4 sm:h-4">
                            <Check className="w-2 h-2 text-white sm:w-3 sm:h-3" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Selection */}
              {productData.colors?.length > 0 && (
                <div className="mb-6">
                  <label className={`block mb-4 text-base font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                    }`}>
                    Select Color
                  </label>
                  <div className="flex flex-wrap gap-2 sm:gap-3">
                    {productData.colors.map((color, index) => {
                      const active = selectedColor === color;
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedColor(color)}
                          className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-lg border-2 transition-all ${active
                            ? "border-orange-500 ring-2 ring-orange-200"
                            : theme === 'dark'
                              ? "border-gray-700 hover:border-gray-600"
                              : "border-gray-200 hover:border-gray-300"
                            }`}
                          style={{ backgroundColor: color }}
                          title={color}
                        >
                          {active && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Check className="w-4 h-4 text-white drop-shadow-md sm:w-5 sm:h-5" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {selectedColor && (
                    <p className={`mt-2 text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                      Selected: <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                        }`}>{selectedColor}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Quantity Selector */}
              <QuantitySelector
                quantity={quantity}
                onQuantityChange={setQuantity}
                maxStock={currentStock}
                theme={theme}
              />

              {/* Action Buttons */}
              <div className="grid grid-cols-1 gap-3 mt-6 sm:grid-cols-2">
                <button
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  className={`inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-bold text-white transition-all text-sm sm:text-base ${outOfStock
                    ? theme === 'dark'
                      ? "bg-gray-700 cursor-not-allowed"
                      : "bg-gray-400 cursor-not-allowed"
                    : theme === 'dark'
                      ? "bg-orange-600 hover:bg-orange-500"
                      : "bg-orange-500 hover:bg-orange-600"
                    }`}
                >
                  <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                  Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={outOfStock}
                  className={`inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-bold text-white transition-all text-sm sm:text-base ${outOfStock
                    ? theme === 'dark'
                      ? "bg-gray-700 cursor-not-allowed"
                      : "bg-gray-400 cursor-not-allowed"
                    : theme === 'dark'
                      ? "bg-gray-700 hover:bg-gray-600"
                      : "bg-gray-900 hover:bg-black"
                    }`}
                >
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                  Buy Now
                </button>
              </div>

              {/* Additional Actions */}
              <div className="flex items-center justify-center gap-4 mt-4">
                <button
                  onClick={handleAddToCompare}
                  className={`flex items-center gap-1 text-xs ${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  <Copy className="w-3 h-3" />
                  Compare
                </button>
                <span className={`w-px h-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'}`} />
                <button
                  onClick={() => setShowReportModal(true)}
                  className={`flex items-center gap-1 text-xs ${theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  <AlertCircle className="w-3 h-3" />
                  Report
                </button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {[
                { icon: Truck, text: "Free Shipping", subtext: "On orders over $50", color: "text-orange-500" },
                { icon: RefreshCw, text: "30-Day Returns", subtext: "Easy returns", color: "text-blue-500" },
                { icon: ShieldCheck, text: "100% Authentic", subtext: "Guaranteed", color: "text-green-500" }
              ].map((item, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${theme === 'dark'
                    ? 'bg-gray-800 border-gray-700'
                    : 'bg-white border-gray-200'
                    }`}
                >
                  <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                    }`}>
                    <item.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${item.color}`} />
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                      }`}>
                      {item.text}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                      {item.subtext}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Product Tabs */}
        <div className="mt-8 sm:mt-16">
          <div className={`flex gap-4 overflow-x-auto border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
            }`}>
            {[
              { id: "description", label: "Description" },
              { id: "specifications", label: "Specifications" },
              { id: "reviews", label: `Reviews (${reviews.length})` },
              { id: "shipping", label: "Shipping & Returns" }
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-1 pb-3 text-sm font-semibold whitespace-nowrap sm:text-base ${active
                    ? theme === 'dark' ? "text-orange-400" : "text-orange-600"
                    : theme === 'dark' ? "text-gray-400 hover:text-gray-300" : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                  {tab.label}
                  {active && (
                    <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-orange-500 rounded-full`} />
                  )}
                </button>
              );
            })}
          </div>

          <div className="py-6 sm:py-8">
            {activeTab === "description" && (
              <div className={`p-4 rounded-lg border sm:p-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                  }`}>
                  Product Details
                </h3>
                <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                  {productData.description || "No description available."}
                </p>
              </div>
            )}

            {activeTab === "specifications" && (
              <div className={`p-4 rounded-lg border sm:p-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                  }`}>
                  Specifications
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                      }`}>
                      Basic Information
                    </h4>
                    <dl className="space-y-2">
                      <div className="flex justify-between">
                        <dt className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>Brand</dt>
                        <dd className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                          }`}>{productData.brand || "Generic"}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>Category</dt>
                        <dd className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                          }`}>{productData.category}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>SKU</dt>
                        <dd className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                          }`}>{productData.sku || "N/A"}</dd>
                      </div>
                    </dl>
                  </div>
                  <div>
                    <h4 className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                      }`}>
                      Additional Details
                    </h4>
                    <dl className="space-y-2">
                      <div className="flex justify-between">
                        <dt className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>Weight</dt>
                        <dd className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                          }`}>{productData.weight ? `${productData.weight} kg` : "N/A"}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>Dimensions</dt>
                        <dd className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                          }`}>{productData.dimensions || "N/A"}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>Warranty</dt>
                        <dd className={`text-xs font-medium sm:text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                          }`}>{productData.warranty || "1 year"}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-4 sm:space-y-6">
                {/* Review Summary */}
                <div className={`p-4 rounded-lg border sm:p-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="text-center">
                      <div className={`mb-2 text-4xl font-bold sm:text-5xl ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
                        }`}>
                        {averageRating}
                      </div>
                      <StarRating rating={parseFloat(averageRating)} size="lg" />
                      <p className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                        Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="space-y-2 sm:space-y-3">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = reviews.filter(r => r.rating === star).length;
                        const percentage = reviews.length ? (count / reviews.length) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-2 sm:gap-3">
                            <span className={`w-6 text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                              {star}★
                            </span>
                            <div className={`flex-1 h-2 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                              }`}>
                              <div
                                className="h-2 bg-yellow-400 rounded-full"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className={`w-8 text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                              {count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Review Form */}
                {user ? (
                  <div className={`p-4 rounded-lg border sm:p-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}>
                    <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                      }`}>
                      {isEditing ? "Update Your Review" : "Write a Review"}
                    </h3>
                    <StarInput
                      rating={reviewRating}
                      onChange={setReviewRating}
                      size="lg"
                      theme={theme}
                    />
                    <textarea
                      rows={4}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      className={`w-full p-3 mt-3 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400'
                        : 'border-gray-300 text-gray-700'
                        }`}
                      placeholder="Share your experience with this product..."
                    />
                    <label className={`block mt-3 text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      Add photos/videos (optional)
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={(e) => setReviewMediaFiles(Array.from(e.target.files || []).slice(0, 4))}
                      className={`w-full mt-1 text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}
                    />
                    {reviewMediaFiles.length > 0 && (
                      <p className={`mt-1 text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {reviewMediaFiles.length} file(s) selected
                      </p>
                    )}
                    <button
                      onClick={handleReviewSubmit}
                      disabled={!reviewRating}
                      className="w-full py-3 mt-4 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {isEditing ? "Update Review" : "Submit Review"}
                    </button>
                  </div>
                ) : (
                  <div className={`p-4 text-center rounded-lg border ${theme === 'dark'
                    ? 'bg-gray-800 text-gray-300 border-gray-700'
                    : 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}>
                    <p className="text-sm font-semibold">
                      Please <Link to="/auth/sign-in" className="text-orange-500 hover:underline">log in</Link> to leave a review.
                    </p>
                  </div>
                )}

                {/* Reviews List */}
                {reviews.length === 0 ? (
                  <div className={`p-6 text-center rounded-lg border ${theme === 'dark'
                    ? 'bg-gray-800 text-gray-400 border-gray-700'
                    : 'bg-white text-gray-500 border-gray-200'
                    }`}>
                    <p className="text-sm">No reviews yet. Be the first to share your thoughts!</p>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {reviews.map((review) => review?.userId && (
                      <div
                        key={review._id}
                        className={`p-4 rounded-lg border ${theme === 'dark'
                          ? 'bg-gray-800 border-gray-700'
                          : 'bg-white border-gray-200'
                          }`}
                      >
                        <div className="flex items-start gap-3 sm:gap-4">
                          <img
                            src={review.userId.profileImage || `https://ui-avatars.com/api/?name=${review.userId.name}&background=random`}
                            alt={review.userId.name}
                            className="object-cover w-8 h-8 rounded-full sm:w-10 sm:h-10"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col gap-1 mb-2 sm:flex-row sm:items-center sm:gap-2">
                              <h4 className={`text-sm font-semibold truncate ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                                }`}>
                                {review.userId.name}
                              </h4>
                              {review.isVerifiedPurchase && (
                                <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold text-green-700 bg-green-100 rounded-full">
                                  <CheckCircle className="w-3 h-3 mr-1" /> Verified purchase
                                </span>
                              )}
                              <UserBadges badges={review.userId.badges || []} />
                              <div className="flex items-center gap-1 text-yellow-500">
                                {[...Array(5)].map((_, i) => (
                                  <span key={i} className="text-xs sm:text-sm">
                                    {i < review.rating ? "★" : "☆"}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <p className={`mb-2 text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                              }`}>
                              {new Date(review.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                            {review.moderationStatus !== 'approved' && review.userId?._id === user?._id && (
                              <p className={`mb-2 text-xs ${review.moderationStatus === 'rejected' ? 'text-red-500' : 'text-amber-500'}`}>
                                Moderation: {review.moderationStatus}
                              </p>
                            )}
                            <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                              }`}>
                              {review.comment || "No comment provided."}
                            </p>
                            {Array.isArray(review.media) && review.media.length > 0 && (
                              <div className="grid grid-cols-2 gap-2 mt-3 sm:grid-cols-4">
                                {review.media.map((mediaItem, idx) => (
                                  mediaItem.type === 'video' ? (
                                    <video key={idx} controls className="object-cover w-full h-24 rounded-lg">
                                      <source src={`${backendUrl}${mediaItem.url}`} />
                                    </video>
                                  ) : (
                                    <img key={idx} src={`${backendUrl}${mediaItem.url}`} alt="Review media" className="object-cover w-full h-24 rounded-lg" />
                                  )
                                ))}
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => handleHelpfulVote(review._id)}
                              className={`mt-3 inline-flex items-center gap-1 text-xs font-medium ${review.isHelpfulByCurrentUser ? 'text-orange-500' : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
                            >
                              <ThumbsUp className="w-3 h-3" /> Helpful ({review.helpfulCount || 0})
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "shipping" && (
              <div className={`p-4 rounded-lg border sm:p-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
                <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                  }`}>
                  Shipping & Returns
                </h3>
                <div className="space-y-6 sm:grid sm:grid-cols-2 sm:gap-8 sm:space-y-0">
                  <div>
                    <h4 className={`text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                      }`}>
                      Shipping Information
                    </h4>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-2">
                        <Truck className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                            }`}>Free Standard Shipping</p>
                          <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                            }`}>On orders over $50. Delivery in 3-5 business days.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                            }`}>Express Shipping</p>
                          <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                            }`}>$9.99 - Delivery in 1-2 business days.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <Globe className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                            }`}>International Shipping</p>
                          <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                            }`}>Available to 50+ countries. Rates calculated at checkout.</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className={`text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
                      }`}>
                      Return Policy
                    </h4>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-2">
                        <RefreshCw className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                            }`}>30-Day Returns</p>
                          <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                            }`}>Easy returns within 30 days of delivery.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                            }`}>Free Returns</p>
                          <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                            }`}>Free return shipping for all US orders.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <Info className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
                            }`}>Condition</p>
                          <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                            }`}>Items must be unworn and in original packaging.</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>


        {alsoBoughtProducts.length > 0 && (
          <div className="mt-8 sm:mt-14">
            <h3 className={`mb-4 text-xl font-bold sm:text-2xl sm:mb-6 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>
              People Also Bought
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4 sm:gap-4">
              {alsoBoughtProducts.slice(0, 8).map((item) => (
                <button
                  type="button"
                  key={item._id}
                  onClick={() => navigate(`/products/${item._id}`)}
                  className={`text-left block p-2 transition-all rounded-lg border hover:shadow-md ${theme === 'dark'
                    ? 'bg-gray-800 border-gray-700 hover:bg-gray-700'
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                >
                  <div className={`relative overflow-hidden rounded-lg mb-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <img
                      src={getFullImageUrl(item.image?.[0] || item.images?.[0])}
                      alt={item.name}
                      className="object-cover w-full h-28 sm:h-32"
                    />
                  </div>
                  <p className={`text-xs font-medium line-clamp-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
                    {item.name}
                  </p>
                  <p className={`text-sm font-bold ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`}>
                    {currency}{item.price}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Related Products */}
        {productData?.category && (
          <div className="mt-8 sm:mt-16">
            <RelatedProducts
              category={productData.category}
              subCategory={productData.subCategory}
              currentProductId={productData._id}
              theme={theme}
            />
          </div>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <div className="mt-8 sm:mt-16">
            <h3 className={`mb-4 text-xl font-bold sm:text-2xl sm:mb-6 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'
              }`}>
              Recently Viewed
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5 sm:gap-4">
              {recentlyViewed.slice(0, 5).map((product, index) => (
                <Link
                  key={product._id}
                  to={`/product/${product._id}`}
                  className={`block p-2 transition-all rounded-lg border hover:shadow-md ${theme === 'dark'
                    ? 'bg-gray-800 border-gray-700 hover:bg-gray-700'
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                >
                  <div className={`relative overflow-hidden rounded-lg mb-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                    }`}>
                    <img
                      src={getFullImageUrl(product.image?.[0])}
                      alt={product.name}
                      className="object-cover w-full h-20 sm:h-24"
                    />
                  </div>
                  <p className={`text-xs font-medium truncate ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                    }`}>
                    {product.name}
                  </p>
                  <p className={`text-xs font-bold ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
                    }`}>
                    {currency}{product.price}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Mobile CTA */}
      <div className={`fixed inset-x-0 bottom-0 z-40 p-3 border-t sm:hidden ${theme === 'dark'
        ? 'bg-gray-800 border-gray-700'
        : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className={`text-base font-bold truncate ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'
              }`}>
              {currency}{productData.price}
            </div>
            {productData.originalPrice > productData.price && (
              <div className={`text-xs line-through ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                }`}>
                {currency}{productData.originalPrice}
              </div>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-bold text-white transition-all text-sm flex-shrink-0 ${outOfStock
              ? theme === 'dark'
                ? "bg-gray-700 cursor-not-allowed"
                : "bg-gray-400 cursor-not-allowed"
              : theme === 'dark'
                ? "bg-orange-600 hover:bg-orange-500"
                : "bg-orange-500 hover:bg-orange-600"
              }`}
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </button>
        </div>
      </div>

      {/* Share Options Modal */}
      <AnimatePresence>
        {showShareOptions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setShowShareOptions(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className={`w-80 rounded-xl p-4 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                Share Product
              </h3>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { icon: Facebook, label: 'Facebook', color: 'bg-blue-600' },
                  { icon: Twitter, label: 'Twitter', color: 'bg-sky-500' },
                  { icon: WhatsApp, label: 'WhatsApp', color: 'bg-green-500' },
                  { icon: Telegram, label: 'Telegram', color: 'bg-blue-500' },
                ].map((social, index) => (
                  <button
                    key={index}
                    className="flex flex-col items-center gap-1"
                  >
                    <div className={`p-2 ${social.color} rounded-full text-white`}>
                      <social.icon size={20} />
                    </div>
                    <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>{social.label}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <button
                  onClick={copyLink}
                  className={`w-full py-2 text-sm font-semibold rounded-lg ${theme === 'dark'
                    ? 'bg-gray-700 text-white hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                >
                  Copy Link
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {showReportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setShowReportModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className={`w-80 rounded-xl p-4 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                }`}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                Report Product
              </h3>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className={`w-full p-2 mb-4 rounded-lg border ${theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
                  }`}
              >
                <option value="">Select a reason</option>
                <option value="fake">Fake/Counterfeit</option>
                <option value="wrong">Wrong description</option>
                <option value="price">Price issue</option>
                <option value="other">Other</option>
              </select>
              <button
                onClick={handleReport}
                className="w-full py-2 text-sm font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600"
              >
                Submit Report
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <ImageZoomModal
        image={zoomImage}
        isOpen={!!zoomImage}
        onClose={() => setZoomImage(null)}
        theme={theme}
      />

      <SizeGuideModal
        isOpen={showSizeGuide}
        onClose={() => setShowSizeGuide(false)}
        category={productData.category?.toLowerCase().includes('shoe') ? 'shoes' : 'clothing'}
        theme={theme}
      />
    </div>
  );
};

export default Product;