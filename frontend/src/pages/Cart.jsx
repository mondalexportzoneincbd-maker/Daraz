import React, { useContext, useEffect, useMemo, useState, useRef, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RefreshCw,
  Clock,
  Package,
  Heart,
  Sparkles,
  ArrowRight,
  X,
  Check,
  ChevronRight,
  Gift,
  Zap,
  Shield,
  RotateCcw,
  Star,
  Share2,
  Eye,
  Tag,
  Calendar,
  MapPin,
  CreditCard,
  Lock,
  BadgeCheck,
  TrendingUp,
  Crown,
  Gem,
  Rocket,
  ChevronLeft,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";

const SHIPPING_FIXED = 120;
const FREE_SHIPPING_THRESHOLD = 5000;
const FETCH_DEBOUNCE_MS = 2000;
const CACHE_DURATION = 5 * 60 * 1000;

const fmtCurrency = (value, currency = "৳", locale = "en-BD") => {
  try {
    if (/^[A-Z]{3}$/.test(currency)) {
      return new Intl.NumberFormat(locale, { style: "currency", currency }).format(Number(value || 0));
    }
  } catch { }
  const n = Number(value || 0).toLocaleString(locale);
  return `${currency}${n}`;
};

const getFullImageUrl = (imgPath, backendUrl) => {
  if (!imgPath) return "";
  if (imgPath.startsWith("http")) return imgPath;
  return `${backendUrl || ""}/uploads/${imgPath}`;
};

class CartErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Cart Error Boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white">
          <div className="max-w-6xl px-4 py-12 mx-auto sm:px-6 lg:px-8">
            <div className="p-8 bg-white border border-red-200 shadow-sm rounded-2xl">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4 text-red-600 bg-red-100 rounded-full">
                  <AlertCircle size={24} />
                </div>
                <h2 className="mb-2 text-2xl font-bold text-gray-900">Oops! Something went wrong</h2>
                <p className="mb-6 text-gray-600">
                  We're having trouble loading your cart information. Please try refreshing the page.
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const Cart = () => {
  const {
    products,
    user,
    currency,
    cartItems,
    updateQuantity,
    navigate,
    backendUrl,
    addToWishlist,
    wishlistItems,
    theme = 'light',
    fetchCart,
    fetchFreeShippingData,
    freeShippingData,
    token
  } = useContext(ShopContext);

  const [warned, setWarned] = useState(false);
  const [cartData, setCartData] = useState([]);
  const [selected, setSelected] = useState({});
  const [confirmRemove, setConfirmRemove] = useState(null);
  const [savingForLater, setSavingForLater] = useState({});
  const [isAnimating, setIsAnimating] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [activeTab, setActiveTab] = useState("cart");
  const [deliveryDate, setDeliveryDate] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  const [freeShippingInfo, setFreeShippingInfo] = useState({
    hasFreeShipping: false,
    type: null,
    couponCode: null,
    expiresAt: null,
    method: "Standard Shipping",
    error: false
  });
  const [shippingCost, setShippingCost] = useState(SHIPPING_FIXED);
  const [lastFreeShippingFetch, setLastFreeShippingFetch] = useState(0);
  const [isFetchingFreeShipping, setIsFetchingFreeShipping] = useState(false);

  const cartDrawerRef = useRef(null);
  const prevCartHashRef = useRef('');
  const fetchTimeoutRef = useRef(null);

  // Light theme styles only
  const themeStyles = {
    bg: 'bg-white',
    gradient: {
      from: 'from-white',
      via: 'via-gray-50/30',
      to: 'to-white'
    },
    card: 'bg-white',
    border: 'border-gray-200',
    text: {
      primary: 'text-gray-900',
      secondary: 'text-gray-600',
      muted: 'text-gray-500'
    },
    button: {
      primary: 'bg-gray-900 hover:bg-gray-800 text-white',
      secondary: 'border-gray-300 hover:bg-gray-50 text-gray-700',
      accent: 'bg-indigo-600 hover:bg-indigo-700 text-white'
    },
    input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-500',
    hover: 'hover:bg-gray-50'
  };

  const currentTheme = themeStyles;

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (cartDrawerRef.current && !cartDrawerRef.current.contains(event.target)) {
        setShowCartDrawer(false);
      }
    };
    if (showCartDrawer) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCartDrawer]);

  useEffect(() => {
    if (!user && !warned) {
      toast.warning("Please log in to view your cart.");
      setWarned(true);
    }
  }, [user, warned]);

  useEffect(() => {
    const date = new Date();
    date.setDate(date.getDate() + 3);
    setDeliveryDate(date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    }));
  }, []);

  useEffect(() => {
    if (!products || products.length === 0) return;
    const temp = [];
    for (const productId in cartItems) {
      for (const size in cartItems[productId]) {
        for (const color in cartItems[productId][size]) {
          const qty = cartItems[productId][size][color];
          if (qty > 0) {
            const product = products.find((p) => String(p._id) === String(productId));
            if (!product) {
              updateQuantity(productId, size, color, 0);
              continue;
            }
            temp.push({ 
              product, 
              size, 
              color, 
              quantity: qty,
              img: getFullImageUrl(product.image?.[0] || product.images?.[0], backendUrl)
            });
          }
        }
      }
    }
    setCartData(temp);
  }, [cartItems, products, updateQuantity, backendUrl]);

  const calculateFreeShippingLocally = useCallback((subtotal, userData, cachedFreeShippingData) => {
    if (subtotal >= FREE_SHIPPING_THRESHOLD) {
      return {
        hasFreeShipping: true,
        type: 'threshold',
        method: 'Free Shipping',
        shippingCost: 0
      };
    }
    if (cachedFreeShippingData?.active) {
      return {
        hasFreeShipping: true,
        type: 'coupon',
        couponCode: cachedFreeShippingData.active.couponCode,
        expiresAt: cachedFreeShippingData.active.expiresAt,
        method: `Free Shipping (${cachedFreeShippingData.active.couponCode || 'Reward'})`,
        shippingCost: 0
      };
    }
    if (cachedFreeShippingData?.hasLegacyFreeShipping) {
      return {
        hasFreeShipping: true,
        type: 'legacy',
        method: 'Free Shipping',
        shippingCost: 0
      };
    }
    return {
      hasFreeShipping: false,
      type: null,
      method: 'Standard Shipping',
      shippingCost: SHIPPING_FIXED
    };
  }, []);

  const loadCachedShippingData = useCallback(() => {
    try {
      const cached = localStorage.getItem('freeShippingCache');
      if (cached) {
        const { data: cachedData, timestamp } = JSON.parse(cached);
        const now = Date.now();
        if (now - timestamp < CACHE_DURATION) {
          const localFreeShipping = calculateFreeShippingLocally(0, user, cachedData);
          setFreeShippingInfo(localFreeShipping);
          setShippingCost(localFreeShipping.shippingCost);
          return cachedData;
        }
      }
    } catch (e) {
      console.warn('Could not load cached shipping data:', e);
    }
    return null;
  }, [user, calculateFreeShippingLocally]);

  const fetchFreeShipping = useCallback(async (force = false) => {
    if (!user || !fetchFreeShippingData) return null;
    const now = Date.now();
    const timeSinceLastFetch = now - lastFreeShippingFetch;
    if (!force && timeSinceLastFetch < 60000) return null;
    if (isFetchingFreeShipping) return null;

    setIsFetchingFreeShipping(true);
    setLastFreeShippingFetch(now);

    try {
      const data = await fetchFreeShippingData();
      if (data?.success) {
        try {
          localStorage.setItem('freeShippingCache', JSON.stringify({ data, timestamp: now }));
        } catch (e) {}
        const localFreeShipping = calculateFreeShippingLocally(0, user, data);
        setFreeShippingInfo({ ...localFreeShipping, error: false });
        setShippingCost(localFreeShipping.shippingCost);
        return data;
      }
      return null;
    } catch (error) {
      setFreeShippingInfo(prev => ({ ...prev, error: true }));
      loadCachedShippingData();
      if (error.code !== 'ERR_NETWORK') {
        toast.error('Failed to load shipping information');
      }
      return null;
    } finally {
      setIsFetchingFreeShipping(false);
    }
  }, [user, fetchFreeShippingData, lastFreeShippingFetch, isFetchingFreeShipping, calculateFreeShippingLocally, loadCachedShippingData]);

  useEffect(() => {
    if (!user) return;
    const cartHash = JSON.stringify(cartItems);
    if (prevCartHashRef.current !== cartHash) {
      prevCartHashRef.current = cartHash;
      if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
      fetchTimeoutRef.current = setTimeout(() => {
        const currentSubtotal = cartData.reduce((total, item) => {
          return total + (item.product.price || 0) * item.quantity;
        }, 0);
        if (currentSubtotal >= FREE_SHIPPING_THRESHOLD && !freeShippingInfo.hasFreeShipping) {
          const localFreeShipping = calculateFreeShippingLocally(currentSubtotal, user, freeShippingData);
          setFreeShippingInfo({ ...localFreeShipping, error: false });
          setShippingCost(localFreeShipping.shippingCost);
          return;
        }
        fetchFreeShipping();
      }, FETCH_DEBOUNCE_MS);
    }
    return () => {
      if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
    };
  }, [cartItems, user, fetchFreeShipping, cartData, freeShippingData, freeShippingInfo.hasFreeShipping, calculateFreeShippingLocally]);

  useEffect(() => {
    if (user) {
      const cachedData = loadCachedShippingData();
      if (!cachedData) {
        const timer = setTimeout(() => fetchFreeShipping(true), 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [user, fetchFreeShipping, loadCachedShippingData]);

  const cartTotals = useMemo(() => {
    const subtotal = cartData.reduce((total, item) => {
      return total + (item.product.price || 0) * item.quantity;
    }, 0);
    const localFreeShipping = calculateFreeShippingLocally(subtotal, user, freeShippingData);
    const shipping = localFreeShipping.shippingCost;
    const method = localFreeShipping.method;
    const hasFreeShipping = localFreeShipping.hasFreeShipping;
    const couponDiscount = appliedCoupon ? subtotal * (appliedCoupon.discount || 0) : 0;
    const total = Math.max(0, subtotal + shipping - couponDiscount);
    return {
      subtotal,
      shipping,
      method,
      hasFreeShipping,
      couponDiscount,
      total,
      itemCount: cartData.reduce((count, item) => count + item.quantity, 0),
    };
  }, [cartData, user, freeShippingData, appliedCoupon, calculateFreeShippingLocally]);

  useEffect(() => {
    setShippingCost(cartTotals.shipping);
    setFreeShippingInfo(prev => ({
      ...prev,
      hasFreeShipping: cartTotals.hasFreeShipping,
      method: cartTotals.method,
      shippingCost: cartTotals.shipping
    }));
  }, [cartTotals]);

  const items = useMemo(() =>
    cartData.map((it) => ({
      key: `${it.product._id}-${it.size}-${it.color}`,
      id: it.product._id,
      name: it.product.name,
      price: Number(it.product.price || 0),
      originalPrice: Number(it.product.originalPrice || it.product.price || 0),
      img: it.img,
      size: it.size,
      color: it.color,
      qty: it.quantity,
      lowStock: it.product.stock <= 5,
      isNew: it.product.isNew,
      rating: it.product.rating || 4.5,
      reviewCount: it.product.reviewCount || 128,
      etaDays: 3,
      isInWishlist: wishlistItems?.some(item => item._id === it.product._id) || false,
      discount: it.product.discount || 0,
      category: it.product.category || "General",
      brand: it.product.brand || "Brand"
    })),
    [cartData, wishlistItems]
  );

  const subtotal = cartTotals.subtotal;
  const totalDiscount = useMemo(() =>
    items.reduce((s, i) => s + (i.originalPrice - i.price) * i.qty, 0),
    [items]
  );
  const couponDiscount = cartTotals.couponDiscount;
  const shippingForTotal = cartTotals.shipping;
  const grandTotal = cartTotals.total;
  const totalSelected = Object.keys(selected).filter(key => selected[key]).length;

  const loading = !products || products.length === 0;

  const toggleSelectAll = (checked) => {
    if (checked) {
      const next = {};
      items.forEach((i) => (next[i.key] = true));
      setSelected(next);
    } else {
      setSelected({});
    }
  };

  const removeSelected = () => {
    const any = Object.keys(selected).some((k) => selected[k]);
    if (!any) return;
    setConfirmRemove({ bulk: true });
  };

  const confirmRemoveAction = () => {
    if (confirmRemove?.bulk) {
      items.forEach((i) => selected[i.key] && updateQuantity(i.id, i.size, i.color, 0));
      setSelected({});
      setConfirmRemove(null);
      toast.success(`${totalSelected} items removed from cart`);
      return;
    }
    const it = confirmRemove?.item;
    if (it) updateQuantity(it.id, it.size, it.color, 0);
    setConfirmRemove(null);
    toast.success("Item removed from cart");
  };

  const saveForLater = (item) => {
    setIsAnimating(true);
    setSavingForLater(prev => ({ ...prev, [item.key]: true }));
    if (addToWishlist) addToWishlist(item.id);
    setTimeout(() => {
      updateQuantity(item.id, item.size, item.color, 0);
      setSavingForLater(prev => ({ ...prev, [item.key]: false }));
      setIsAnimating(false);
      toast.success("Item saved for later");
    }, 800);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    toast.info("Coupon removed");
  };

  const handleRefreshShipping = async () => {
    toast.info('Refreshing shipping information...');
    try {
      const result = await fetchFreeShipping(true);
      if (result) {
        toast.success('Shipping information updated');
      } else {
        toast.warning('Using cached shipping information');
      }
    } catch (error) {
      toast.error('Failed to refresh shipping information');
    }
  };

  const [recommendedProducts, setRecommendedProducts] = useState([]);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const endpoint = user ? `${backendUrl}/api/product/recommendations/for-you` : `${backendUrl}/api/product/recommendations`;
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(endpoint, {
          params: { type: 'for-you', limit: 12 },
          withCredentials: true,
          headers,
        });
        if (res.data?.success) {
          const cartIds = new Set(items.map((i) => String(i.id)));
          const mapped = (res.data.recommendations || [])
            .filter((p) => !cartIds.has(String(p._id)))
            .slice(0, 4)
            .map((p) => ({
              id: p._id,
              name: p.name,
              price: p.price,
              originalPrice: p.originalPrice,
              image: getFullImageUrl(p.image?.[0] || p.images?.[0], backendUrl),
              rating: p.rating || p.averageRating || 4.2,
              isNew: p.isNew,
              category: p.category
            }));
          setRecommendedProducts(mapped);
        }
      } catch (error) {
        const fallback = products
          ?.filter(p => !items.some(i => i.id === p._id))
          ?.slice(0, 4)
          ?.map(p => ({
            id: p._id,
            name: p.name,
            price: p.price,
            originalPrice: p.originalPrice,
            image: getFullImageUrl(p.image?.[0] || p.images?.[0], backendUrl),
            rating: p.rating || 4.2,
            isNew: p.isNew,
            category: p.category
          })) || [];
        setRecommendedProducts(fallback);
      }
    };
    fetchRecommendations();
  }, [backendUrl, user, token, items, products]);

  const formatDate = (dateString) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      return null;
    }
  };

  const isCouponExpiringSoon = () => {
    if (!freeShippingInfo.expiresAt) return false;
    try {
      const expireDate = new Date(freeShippingInfo.expiresAt);
      const today = new Date();
      const diffTime = expireDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 && diffDays <= 7;
    } catch (error) {
      return false;
    }
  };

  const FreeShippingBanner = () => {
    if (freeShippingInfo.error) {
      return (
        <div className="p-4 mb-6 border rounded-xl bg-amber-50 border-amber-200">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-800">Shipping information temporarily unavailable</p>
              <p className="mt-1 text-xs text-amber-700/80">You can continue with checkout</p>
            </div>
            <button onClick={handleRefreshShipping} className="px-3 py-1 text-xs font-medium rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200">
              Retry
            </button>
          </div>
        </div>
      );
    }

    if (!cartTotals.hasFreeShipping && subtotal < FREE_SHIPPING_THRESHOLD) {
      const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
      return (
        <div className="p-4 mb-6 border rounded-xl bg-gradient-to-r from-amber-50 to-amber-100 border-amber-200">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-800">Add {fmtCurrency(remaining, currency)} more for free shipping!</p>
              <div className="w-full h-2 mt-2 rounded-full bg-amber-200">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500" style={{ width: `${Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100)}%` }} />
              </div>
              <p className="mt-1 text-xs opacity-75">{Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)}% to free shipping</p>
            </div>
          </div>
        </div>
      );
    }

    if (freeShippingInfo.hasFreeShipping) {
      return (
        <div className="p-4 mb-6 border rounded-xl bg-gradient-to-r from-green-50 to-emerald-100 border-emerald-200">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-medium text-green-800">🎉 Free shipping applied! {cartTotals.method}</p>
                {freeShippingInfo.couponCode && freeShippingInfo.couponCode !== 'LEGACY_FREE_SHIPPING' && (
                  <div className="px-2 py-1 text-xs font-medium rounded bg-emerald-100 text-emerald-800">
                    Code: {freeShippingInfo.couponCode}
                  </div>
                )}
              </div>
              {freeShippingInfo.expiresAt && (
                <p className={`mt-1 text-xs ${isCouponExpiringSoon() ? 'text-amber-700' : 'text-green-700/80'}`}>
                  {isCouponExpiringSoon() ? '⚠️ Expires soon: ' : 'Expires: '}
                  {formatDate(freeShippingInfo.expiresAt)}
                </p>
              )}
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  if (!user) return <Navigate to="/auth/sign-in" />;

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="h-8 mb-4 bg-gray-200 rounded w-36 animate-pulse"></div>
            <div className="w-48 h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="p-6 bg-white rounded-lg shadow-sm animate-pulse">
                <div className="h-40 mb-4 bg-gray-200 rounded"></div>
                <div className="h-4 mb-2 bg-gray-200 rounded"></div>
                <div className="w-3/4 h-4 mb-2 bg-gray-200 rounded"></div>
                <div className="w-1/2 h-4 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <div className="px-4 py-12 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
            <Title text1="YOUR" text2="CART" />
          </motion.div>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-md p-8 mx-auto bg-white border border-gray-200 shadow-sm rounded-2xl">
            <div className="flex flex-col items-center">
              <div className="p-4 mb-6 text-white bg-indigo-600 rounded-2xl">
                <ShoppingBag className="w-12 h-12" />
              </div>
              <h2 className="mb-2 text-2xl font-bold text-gray-900">Your cart is empty</h2>
              <p className="mb-8 text-center text-gray-600">Looks like you haven't added any items to your cart yet.</p>
              <div className="flex flex-col w-full gap-3">
                <button onClick={() => navigate("/boutique")} className="w-full px-6 py-3 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">Continue Shopping</button>
                <button onClick={() => navigate("/my-account/wishlist")} className="w-full px-6 py-3 font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">View Wishlist</button>
              </div>
            </div>
          </motion.div>
          {recommendedProducts.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-12">
              <h3 className="mb-6 text-xl font-bold text-gray-900">Recommended for You</h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {recommendedProducts.map((product, index) => (
                  <motion.div key={product.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }} className="overflow-hidden bg-white rounded-lg shadow-sm cursor-pointer group hover:shadow-md" onClick={() => navigate(`/products/${product.id}`)}>
                    <div className="relative overflow-hidden bg-gray-100 aspect-square">
                      <img src={product.image} alt={product.name} className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105" />
                    </div>
                    <div className="p-3">
                      <h4 className="mb-1 text-sm font-medium text-gray-900 line-clamp-2">{product.name}</h4>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900">{fmtCurrency(product.price, currency)}</span>
                        {product.isNew && <span className="px-2 py-1 text-xs font-medium text-white bg-green-600 rounded">New</span>}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // Desktop View
  return (
    <CartErrorBoundary>
      <div className="min-h-screen bg-white">
        <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-12">
          <div className="mb-8">
            <Title text1="SHOPPING" text2="CART" />
            <p className="mt-2 text-gray-600">Review your items and proceed to checkout</p>
          </div>

          <FreeShippingBanner />

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column - Cart Items */}
            <div className="space-y-6 lg:col-span-2">
              <div className="p-6 bg-white shadow-sm rounded-xl">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Your Cart ({items.length} {items.length === 1 ? 'item' : 'items'})</h2>
                    <p className="text-gray-600">Select items to proceed</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-3 text-sm font-medium text-gray-900">
                      <input type="checkbox" className="w-5 h-5 text-indigo-600 border-2 border-gray-300 rounded" checked={Object.keys(selected).length === items.length} onChange={(e) => toggleSelectAll(e.target.checked)} />
                      Select all ({totalSelected} selected)
                    </label>
                    {totalSelected > 0 && (
                      <button onClick={removeSelected} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 rounded-lg bg-red-50 hover:bg-red-100">
                        <Trash2 className="w-4 h-4" />
                        Remove Selected
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <AnimatePresence initial={false}>
                <div className="space-y-4">
                  {items.map((it, index) => (
                    <motion.div key={it.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                      <div className="p-6 transition-all duration-300 bg-white border border-gray-100 shadow-sm rounded-2xl hover:border-gray-200">
                        <div className="flex gap-4">
                          <input type="checkbox" className="w-5 h-5 mt-1 text-indigo-600 border-2 border-gray-300 rounded" checked={!!selected[it.key]} onChange={(e) => setSelected((s) => ({ ...s, [it.key]: e.target.checked }))} />
                          <img src={it.img} alt={it.name} className="object-cover w-24 h-24 rounded-lg" />
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold text-gray-900">{it.name}</h3>
                                <p className="text-sm text-gray-600">{it.brand}</p>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-gray-900">{fmtCurrency(it.price, currency)}</div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between mt-4">
                              <div className="inline-flex items-center gap-2">
                                <button onClick={() => updateQuantity(it.id, it.size, it.color, Math.max(1, it.qty - 1))} className="p-2 transition-all bg-gray-100 shadow-sm rounded-xl hover:bg-gray-200">
                                  <Minus className="w-4 h-4" />
                                </button>
                                <input type="number" min={1} value={it.qty} onChange={(e) => { const v = parseInt(e.target.value, 10); if (!isNaN(v) && v > 0) updateQuantity(it.id, it.size, it.color, v); }} className="w-16 h-10 text-center text-gray-900 transition-all bg-white border border-gray-200 shadow-sm rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500" />
                                <button onClick={() => updateQuantity(it.id, it.size, it.color, it.qty + 1)} className="p-2 transition-all bg-gray-100 shadow-sm rounded-xl hover:bg-gray-200">
                                  <Plus className="w-4 h-4" />
                                </button>
                                <button onClick={() => setConfirmRemove({ item: it })} className="inline-flex items-center justify-center gap-1 px-3 py-2 ml-2 text-sm transition-all shadow-sm rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100">
                                  <Trash2 className="w-3 h-3" />
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </AnimatePresence>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { icon: Truck, text: "Free Shipping", desc: freeShippingInfo.hasFreeShipping ? "Applied to your order" : "On orders over ₫5000", color: "text-green-500", bg: "bg-green-50" },
                  { icon: RefreshCw, text: "Easy Returns", desc: "30-day return policy", color: "text-blue-500", bg: "bg-blue-50" },
                  { icon: ShieldCheck, text: "Secure Checkout", desc: "SSL encrypted payment", color: "text-purple-500", bg: "bg-purple-50" }
                ].map((feature, idx) => (
                  <div key={idx} className="p-4 transition-all bg-white shadow-sm rounded-xl hover:shadow-md">
                    <div className={`inline-flex p-3 mb-3 rounded-lg transition-colors duration-300 ${feature.bg}`}>
                      <feature.icon className={`w-6 h-6 ${feature.color}`} />
                    </div>
                    <h4 className="font-semibold text-gray-900">{feature.text}</h4>
                    <p className="text-sm text-gray-600">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:pl-4">
              <div className="sticky space-y-6 top-8">
                <div className="p-6 bg-white shadow-lg rounded-xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 text-white bg-indigo-600 rounded-lg">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Order Summary</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal ({cartTotals.itemCount} items)</span>
                      <span className="font-semibold text-gray-900">{fmtCurrency(subtotal, currency)}</span>
                    </div>
                    {totalDiscount > 0 && (
                      <div className="flex justify-between text-green-500">
                        <span>Items discount</span>
                        <span className="font-semibold">-{fmtCurrency(totalDiscount, currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Shipping</span>
                      <span className={shippingCost === 0 ? 'text-green-500 font-medium' : 'text-gray-900'}>
                        {shippingCost === 0 ? 'FREE' : fmtCurrency(shippingCost, currency)}
                      </span>
                    </div>
                    {appliedCoupon && (
                      <div className="flex items-center justify-between p-3 rounded-lg bg-green-50">
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4 text-green-500" />
                          <span className="text-sm font-medium text-green-800">Coupon applied</span>
                          <span className="px-2 py-1 text-xs font-bold text-green-800 bg-green-200 rounded">{appliedCoupon.code}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-green-800">-{fmtCurrency(couponDiscount, currency)}</span>
                          <button onClick={handleRemoveCoupon} className="p-1 text-green-600 hover:text-green-800"><X className="w-3 h-3" /></button>
                        </div>
                      </div>
                    )}
                    <div className="h-px my-4 bg-gray-200"></div>
                    <div className="flex items-center justify-between text-lg font-bold">
                      <span className="text-gray-900">Total</span>
                      <span className="text-gray-900">{fmtCurrency(grandTotal, currency)}</span>
                    </div>
                    <button onClick={() => navigate("/checkout/place-order")} className="w-full py-3 mt-6 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">Proceed to Checkout</button>
                    <div className="p-4 mt-4 text-center rounded-lg bg-gray-50">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Shield className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-medium text-gray-900">Secure Checkout</span>
                      </div>
                      <p className="text-xs text-gray-600">Your payment information is encrypted and secure</p>
                    </div>
                    <button onClick={() => navigate("/boutique")} className="flex items-center justify-center w-full gap-2 py-3 mt-4 text-sm font-medium text-gray-600 hover:text-gray-900">
                      <ChevronRight className="w-4 h-4 rotate-180" />
                      Continue Shopping
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 p-6 bg-white shadow-sm rounded-xl">
                  {[
                    { icon: Zap, text: "Fast Delivery", color: "text-amber-500" },
                    { icon: Gift, text: "Gift Wrapping", color: "text-rose-500" },
                    { icon: Shield, text: "100% Secure", color: "text-green-500" },
                    { icon: Crown, text: "Premium Quality", color: "text-purple-500" }
                  ].map((badge, idx) => (
                    <div key={idx} className="text-center">
                      <badge.icon className={`w-6 h-6 mx-auto ${badge.color} mb-2`} />
                      <p className="text-xs font-medium text-gray-900">{badge.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Remove Confirmation Modal */}
        <AnimatePresence>
          {confirmRemove && (
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div className="absolute inset-0 bg-black/40" onClick={() => setConfirmRemove(null)} />
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 w-full max-w-sm p-6 bg-white shadow-xl rounded-2xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 text-white bg-red-500 rounded-xl">
                    <Trash2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Remove Items</h3>
                    <p className="text-gray-600">
                      {confirmRemove.bulk ? `Are you sure you want to remove ${totalSelected} selected items?` : `Remove "${confirmRemove.item?.name}" from your cart?`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setConfirmRemove(null)} className="flex-1 px-4 py-3 font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                  <button onClick={confirmRemoveAction} className="flex-1 px-4 py-3 font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">Remove</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </CartErrorBoundary>
  );
};

export default Cart;