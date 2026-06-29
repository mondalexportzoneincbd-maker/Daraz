import { createContext, useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { getSocket } from "../hooks/useSocket";

export const ShopContext = createContext();

const TRANSLATIONS = {
  en: {
    language: "Language",
    currency: "Currency",
    cart: "Cart",
    totals: "Totals",
    subtotal: "Subtotal",
    shippingFee: "Shipping Fee",
    total: "Total",
  },
  bn: {
    language: "ভাষা",
    currency: "মুদ্রা",
    cart: "কার্ট",
    totals: "মোট",
    subtotal: "সাবটোটাল",
    shippingFee: "ডেলিভারি ফি",
    total: "সর্বমোট",
  },
};

const CURRENCY_CONFIG = {
  "৳": { code: "BDT", rate: 1 },
  "$": { code: "USD", rate: 1 / 120 },
};

const DELIVERY_LOCATION_KEY = "selectedDeliveryLocation";

const getDefaultLocation = () => ({ country: "Bangladesh", city: "" });

const getStoredLocation = () => {
  try {
    const saved = localStorage.getItem(DELIVERY_LOCATION_KEY);
    return saved ? JSON.parse(saved) : getDefaultLocation();
  } catch {
    return getDefaultLocation();
  }
};

const ShopContextProvider = ({ children }) => {
  const navigate = useNavigate();
  const backendUrl = import.meta.env.DEV
    ? "http://localhost:4000"
    : "https://daraz-backend-16pn.onrender.com";

  const [language, setLanguage] = useState(() => localStorage.getItem("language") || "en");
  const [currency, setCurrency] = useState(() => localStorage.getItem("currency") || "৳");
  const [selectedLocation, setSelectedLocation] = useState(getStoredLocation);
  const delivery_fee = 120;

  // ✅ MODIFIED: Dark Mode State - FORCE LIGHT MODE BY DEFAULT
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("theme");

    // If user has previously selected a theme, respect their choice
    if (savedTheme) return savedTheme;

    // Otherwise, force light mode regardless of system preference
    return "light"; // 👈 CHANGED: Always return "light" by default
  });

  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem("token");
    return savedToken || null;
  });
  const [accounts, setAccounts] = useState(() => {
    try { return JSON.parse(localStorage.getItem("accounts") || "[]"); } catch { return []; }
  });
  const [activeAccount, setActiveAccount] = useState(() => localStorage.getItem("activeAccount") || null);
  const [refreshingToken, setRefreshingToken] = useState(false);
  const activeToken = useMemo(() => {
    if (!activeAccount) return token;
    const active = accounts.find((acc) => acc.userId === activeAccount);
    return active?.token || token;
  }, [accounts, activeAccount, token]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationPreferences, setNotificationPreferences] = useState({
    inApp: true,
    orderUpdates: true,
    promotions: true,
    security: true,
    system: true,
  });

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem("wishlist");
    return saved ? JSON.parse(saved) : [];
  });

  const [recommendedSize, setRecommendedSize] = useState(() =>
    localStorage.getItem("recommendedSize") || ""
  );

  // Coupon and Free Shipping States
  const [personalCoupons, setPersonalCoupons] = useState([]);
  const [publicCoupons, setPublicCoupons] = useState([]);
  const [freeShippingData, setFreeShippingData] = useState({
    active: null,
    coupons: { active: [], used: [], expired: [] },
    loading: false
  });

  // Rate limiting state
  const [lastFreeShippingFetch, setLastFreeShippingFetch] = useState(0);
  const isFetchingRef = useRef(false);
  const csrfTokenRef = useRef("");
  const refreshPromiseRef = useRef(null);
  const isFetchingLoginHistoryRef = useRef(false);
  const loginHistoryCooldownUntilRef = useRef(0);

  // ✅ MODIFIED: Listen for system theme changes but don't auto-apply
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (e) => {
      // Only apply system theme if user hasn't manually selected a theme
      if (!localStorage.getItem("theme")) {
        // Still force light mode - ignore system preference
        // setTheme("light"); // Uncomment if you want to ignore system completely
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // ✅ MODIFIED: Apply theme to document - ensure light theme is applied correctly
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    // Force light theme classes
    if (theme === "dark") {
      root.classList.add("dark");
      body.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      body.classList.remove("dark");
      root.style.colorScheme = "light";

      // ✅ ADDED: Explicitly set light theme styles
      root.style.backgroundColor = "#ffffff";
      root.style.color = "#111827";
      body.style.backgroundColor = "#ffffff";
      body.style.color = "#111827";
    }

    localStorage.setItem("theme", theme);
    root.setAttribute("data-theme", theme);

  }, [theme]);

  // ✅ MODIFIED: Toggle theme function
  const toggleTheme = () => {
    setTheme(prevTheme => {
      const newTheme = prevTheme === "light" ? "dark" : "light";

      document.documentElement.classList.add("theme-transition");
      setTimeout(() => {
        document.documentElement.classList.remove("theme-transition");
      }, 300);

      return newTheme;
    });
  };

  // ✅ MODIFIED: Add CSS for smooth transitions and ensure light theme styles
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .theme-transition * {
        transition: background-color 0.3s ease, 
                   border-color 0.3s ease, 
                   color 0.3s ease,
                   fill 0.3s ease,
                   stroke 0.3s ease !important;
      }
      
      /* Light theme specific styles */
      :root, .light {
        --bg-primary: #ffffff;
        --bg-secondary: #f9fafb;
        --text-primary: #111827;
        --text-secondary: #4b5563;
        --text-muted: #6b7280;
        --border-color: #e5e7eb;
        --card-bg: #ffffff;
        --card-border: #f3f4f6;
      }
      
      body, html, #root {
        background-color: #ffffff !important;
        color: #111827 !important;
      }
      
      /* Override any dark mode styles */
      .dark ::-webkit-scrollbar {
        width: 12px;
        background-color: #1f2937;
      }
      
      .dark ::-webkit-scrollbar-thumb {
        background-color: #4b5563;
        border-radius: 6px;
        border: 3px solid #1f2937;
      }
      
      .dark ::-webkit-scrollbar-thumb:hover {
        background-color: #6b7280;
      }
      
      .dark {
        scrollbar-color: #4b5563 #1f2937;
        scrollbar-width: thin;
      }
      
      .dark img {
        filter: brightness(0.9) contrast(1.1);
      }
      
      .dark img.dark-mode-invert {
        filter: invert(1) hue-rotate(180deg) brightness(0.9) contrast(1.1);
      }
      
      .dark ::selection {
        background-color: rgba(245, 158, 11, 0.4);
        color: white;
      }
      
      .dark :focus-visible {
        outline-color: #f59e0b;
        outline-offset: 2px;
      }
      
      /* Ensure images don't get inverted in light mode */
      img:not(.dark-mode-invert) {
        filter: none;
      }
      
      /* Ensure proper contrast in light mode */
      .bg-dark-bg, [class*="bg-dark"] {
        background-color: #ffffff !important;
      }
      
      .text-dark-text-primary, [class*="text-dark"] {
        color: #111827 !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("recommendedSize", recommendedSize);
  }, [recommendedSize]);

  const [referralInfo, setReferralInfo] = useState(null);
  const [loginHistory, setLoginHistory] = useState([]);


  const ensureCsrfToken = async () => {
    if (csrfTokenRef.current) return csrfTokenRef.current;
    const res = await axios.get(`${backendUrl}/api/security/csrf-token`, { withCredentials: true });
    csrfTokenRef.current = res.data?.csrfToken || "";
    return csrfTokenRef.current;
  };

  // ✅ Enhanced axios interceptors
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      async (config) => {
        config.withCredentials = true;
        const headers = { ...(config.headers || {}) };
        if (activeToken) {
          headers.Authorization = `Bearer ${activeToken}`;
        }

        const method = String(config.method || "get").toUpperCase();
        const isStateChanging = ["POST", "PUT", "PATCH", "DELETE"].includes(method);
        if (isStateChanging && !(config.url || "").includes("/api/security/csrf-token")) {
          const csrf = await ensureCsrfToken();
          if (csrf) headers["x-csrf-token"] = csrf;
        }
        if (selectedLocation?.country) {
          const locationParts = [selectedLocation.country, selectedLocation.city].filter(Boolean);
          const locationParam = locationParts.join(",");
          const requestUrl = String(config.url || "");
          const shouldAttachLocation =
            requestUrl.includes("/api/products") ||
            requestUrl.includes("/api/shipping-info");

          if (shouldAttachLocation) {
            config.params = { ...(config.params || {}), location: locationParam };
          }

          headers["x-delivery-location"] = locationParam;
        }

        config.headers = headers;
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config || {};
        const requestUrl = String(originalRequest.url || "");
        const isAuthEntryRequest =
          requestUrl.includes("/api/user/login") ||
          requestUrl.includes("/api/user/register") ||
          requestUrl.includes("/api/user/auth/");

        if (error.response?.status === 401 && !originalRequest._retry && activeToken && !isAuthEntryRequest) {
          originalRequest._retry = true;
          try {
            setRefreshingToken(true);
            if (!refreshPromiseRef.current) {
              refreshPromiseRef.current = axios
                .post(`${backendUrl}/api/user/auth/refresh`, {}, { withCredentials: true })
                .finally(() => {
                  refreshPromiseRef.current = null;
                });
            }
            const refreshRes = await refreshPromiseRef.current;
            if (refreshRes.data.success) {
              if (refreshRes.data.token) {
                setToken(refreshRes.data.token);
                localStorage.setItem("token", refreshRes.data.token);
                originalRequest.headers = {
                  ...(originalRequest.headers || {}),
                  Authorization: `Bearer ${refreshRes.data.token}`,
                };
              }
              return axios(originalRequest);
            }
          } catch (refreshErr) {
            const refreshStatus = refreshErr?.response?.status;
            console.error("Token refresh failed", refreshErr);

            if (refreshStatus === 429) {
              toast.error("Too many auth requests. Please wait a moment and try again.");
              return Promise.reject(refreshErr);
            }

            logoutCleanup();
            navigate("/auth/sign-in");
            toast.error("Session expired. Please log in again.");
            return Promise.reject(refreshErr);
          } finally {
            setRefreshingToken(false);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [backendUrl, activeToken, navigate, selectedLocation]);

  useEffect(() => {
    localStorage.setItem("accounts", JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    if (activeAccount) localStorage.setItem("activeAccount", activeAccount);
    else localStorage.removeItem("activeAccount");
  }, [activeAccount]);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      fetchUserProfile();
    } else {
      localStorage.removeItem("token");
      setUser(null);
      setUserLoading(false);
    }
  }, [token]);

  const addOrUpdateAccount = useCallback((account) => {
    if (!account?.userId || !account?.token) return;
    setAccounts((prev) => [account, ...prev.filter((item) => item.userId !== account.userId)]);
    setActiveAccount(account.userId);
    setToken(account.token);
  }, []);

  const switchAccount = useCallback((userId) => {
    const account = accounts.find((item) => item.userId === userId);
    if (!account) return false;
    setActiveAccount(userId);
    setToken(account.token);
    return true;
  }, [accounts]);

  const removeRecentAccount = useCallback((userId) => {
    if (!userId) return;
    setAccounts((prev) => prev.filter((item) => item.userId !== userId));
    setActiveAccount((prev) => (prev === userId ? null : prev));
  }, []);

  // ✅ Enhanced logoutCleanup
  const logoutCleanup = () => {
    setUser(null);
    setCartItems({});
    setWishlist([]);
    setPersonalCoupons([]);
    setFreeShippingData({
      active: null,
      coupons: { active: [], used: [], expired: [] },
      loading: false
    });
    localStorage.removeItem("cartItems");
    localStorage.removeItem("wishlist");
    localStorage.removeItem("token");
    setToken(null);
  };

  const refreshToken = async () => {
    try {
      setRefreshingToken(true);
      if (!refreshPromiseRef.current) {
        refreshPromiseRef.current = axios
          .post(`${backendUrl}/api/user/auth/refresh`, {}, { withCredentials: true })
          .finally(() => {
            refreshPromiseRef.current = null;
          });
      }
      const res = await refreshPromiseRef.current;
      if (res.data.success) {
        if (res.data.token) {
          setToken(res.data.token);
          localStorage.setItem("token", res.data.token);
          return res.data.token;
        }
        return token;
      }
      throw new Error("Token refresh failed");
    } catch (err) {
      logoutCleanup();
      navigate("/auth/sign-in");
      toast.error("Session expired. Please log in again.");
      throw err;
    } finally {
      setRefreshingToken(false);
    }
  };

  const autoDetectSettings = () => {
    try {
      const lang = navigator.languages?.[0] || navigator.language || "en-US";
      const region = lang.split("-")[1]?.toUpperCase() || "US";
      const map = {
        BD: { symbol: "৳", language: "bn" },
        IN: { symbol: "₹", language: "en" },
        GB: { symbol: "£", language: "en" },
        US: { symbol: "$", language: "en" },
        default: { symbol: "$", language: "en" },
      };
      const cfg = map[region] || map.default;
      setCurrency(cfg.symbol);
      setLanguage(cfg.language);
    } catch (err) {
      console.error("Auto-detect settings failed", err);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("language") || !localStorage.getItem("currency")) {
      autoDetectSettings();
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("currency", currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem(DELIVERY_LOCATION_KEY, JSON.stringify(selectedLocation));
  }, [selectedLocation]);

  const t = (key) => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  };

  const formatCurrency = (amount) => {
    const numericAmount = Number(amount || 0);
    const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG["৳"];
    const converted = numericAmount * cfg.rate;
    return new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en-US", {
      style: "currency",
      currency: cfg.code,
      maximumFractionDigits: 2,
    }).format(converted);
  };

  const toggleWishlist = (id) =>
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const isInWishlist = (id) => wishlist.includes(id);

  const referralFetchStateRef = useRef({ inFlight: null, lastFetchedAt: 0 });

  // Enhanced fetchReferralInfo
  const fetchReferralInfo = useCallback(async ({ force = false } = {}) => {
    if (!token) return null;

    const now = Date.now();
    const cooldownMs = 30_000;
    const { inFlight, lastFetchedAt } = referralFetchStateRef.current;

    if (!force && inFlight) return inFlight;
    if (!force && now - lastFetchedAt < cooldownMs) return null;

    const request = axios
      .get(`${backendUrl}/api/user/referral`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setReferralInfo(res.data);
        referralFetchStateRef.current.lastFetchedAt = Date.now();
        return res.data;
      })
      .catch((err) => {
        console.error("Failed fetching referral info:", err);
        throw err;
      })
      .finally(() => {
        referralFetchStateRef.current.inFlight = null;
      });

    referralFetchStateRef.current.inFlight = request;
    return request;
  }, [backendUrl, token]);

  useEffect(() => {
    if (token) fetchReferralInfo();
  }, [token, fetchReferralInfo]);

  // 🛒 Guest cart
  useEffect(() => {
    if (!user) {
      const saved = localStorage.getItem("cartItems");
      setCartItems(saved ? JSON.parse(saved) : {});
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem("cartItems", JSON.stringify(cartItems));
    }
  }, [cartItems, user]);

  // 🛍️ Products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/product/list`);
      if (res.status === 200 && Array.isArray(res.data.products)) {
        const productsWithStock = res.data.products.map((p) => ({
          ...p,
          stock: p.stock ?? 0,
        }));
        setProducts(productsWithStock);
      }
    } catch (err) {
      console.error("Failed to fetch products", err);
      toast.error("Failed to load products. Please try again later.");
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const refreshProducts = () => fetchProducts();

  const fetchLocationBasedProducts = async () => {
    const location = [selectedLocation.country, selectedLocation.city].filter(Boolean).join(",");
    const res = await axios.get(`${backendUrl}/api/products`, { params: { location } });
    return res.data.products || [];
  };

  const fetchShippingInfo = async () => {
    const location = [selectedLocation.country, selectedLocation.city].filter(Boolean).join(",");
    const res = await axios.get(`${backendUrl}/api/shipping-info`, { params: { location } });
    return res.data;
  };


  const fetchCategories = async () => {
    try {
      const categoryEndpoints = ["/api/categories", "/api/category"];
      for (const endpoint of categoryEndpoints) {
        try {
          const res = await axios.get(`${backendUrl}${endpoint}`);
          if (res.status === 200 && Array.isArray(res.data.categories)) {
            setCategories(res.data.categories);
            return;
          }
        } catch (endpointError) {
          if (endpointError?.response?.status !== 404) {
            throw endpointError;
          }
        }
      }

      throw new Error("Category endpoint not found");
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  // 👤 Enhanced User Profile fetching
  const fetchUserProfile = async () => {
    setUserLoading(true);

    try {
      const token = localStorage.getItem("token") || "";

      if (!token) {
        setUserLoading(false);
        return;
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      };

      const endpoints = [

        '/api/user/my-account/profile',
        '/api/user/profile',
        '/api/user/me',
        '/api/user/data'
      ];

      let lastError = null;
      let successfulResponse = null;

      for (const endpoint of endpoints) {
        try {
          const res = await axios.get(`${backendUrl}${endpoint}`, config);

          if (res.data && res.status === 200) {
            successfulResponse = res;
            break;
          }
        } catch (err) {
          lastError = err;
          console.log(`❌ Failed with endpoint ${endpoint}:`, {
            status: err.response?.status,
            data: err.response?.data,
            message: err.message
          });

          if (err.response?.status === 429) {
            console.warn("⏳ Rate limited during profile fetch, stopping endpoint retries.");
            break;
          }

          // Avoid masking auth/verification failures with fallback-route errors.
          if (err.response?.status === 401) {
            throw err;
          }

          if (err.response?.status === 403) {
            const errorData = err.response?.data || {};
            const errorMessage = errorData.message || '';
            const errorMessageLower = errorMessage.toLowerCase();

            if (errorData.emailVerified === false) {
              throw err;
            }

            if (errorMessageLower.includes('banned') ||
              errorMessageLower.includes('suspended') ||
              errorData.isBanned === true ||
              errorData.banned === true) {

              console.log('🔴 User is banned during profile fetch');

              const banDetails = {
                reason: errorData.reason || errorData.banReason || errorData.message || "Account suspended by administrator",
                expiresAt: errorData.banExpiresAt || errorData.expiresAt || null,
                timestamp: new Date().toISOString(),
                caseId: `BAN-${Date.now().toString().slice(-6)}`,
                verifiedBy: 'fetchUserProfile_403',
                originalError: errorData
              };

              localStorage.setItem('account_status', 'banned');
              localStorage.setItem('ban_details', JSON.stringify(banDetails));
              localStorage.setItem('force_ban_check', 'true');

              setUser({ isBanned: true });
              setToken(null);
              localStorage.removeItem("token");

              setTimeout(() => {
                window.location.href = '/banned';
              }, 100);
              return;
            }
          }
        }
      }

      if (!successfulResponse) {
        throw lastError || new Error("All profile endpoints failed");
      }

      const data = successfulResponse.data;
      let userData = null;

      if (data.user) {
        userData = data.user;
      } else if (data) {
        userData = data;
      } else {
        console.warn("Unexpected response structure:", data);
        setUser(null);
        setUserLoading(false);
        return;
      }

      const isBanned =
        userData.isBanned === true ||
        userData.banned === true ||
        userData.accountStatus === 'banned' ||
        userData.status === 'suspended' ||
        userData.ban_status === true ||
        (userData.message && userData.message.toLowerCase().includes('banned'));

      if (isBanned) {
        console.log('🔴 User is banned from user data');

        const banDetails = {
          reason: userData.banReason ||
            userData.suspensionReason ||
            userData.message ||
            "Account suspended by administrator",
          timestamp: new Date().toISOString(),
          caseId: `BAN-${Date.now().toString().slice(-6)}`,
          verifiedBy: 'fetchUserProfile_userData',
          userData: {
            id: userData._id || userData.id,
            email: userData.email
          }
        };

        localStorage.setItem('account_status', 'banned');
        localStorage.setItem('ban_details', JSON.stringify(banDetails));
        localStorage.setItem('force_ban_check', 'true');

        setUser({ ...userData, isBanned: true });
        setToken(null);
        localStorage.removeItem("token");

        window.location.href = '/banned';
        return;
      }
      setUser(userData);

    } catch (err) {
      console.error("❌ Error in fetchUserProfile:", {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });

      if (err?.response?.status === 401) {
        setUser(null);
        setToken(null);
        localStorage.removeItem("token");
        toast.error("Session expired. Please log in again.");
        navigate("/auth/sign-in");
      } else if (err?.response?.status === 403) {
        const errorMessage = err?.response?.data?.message || '';
        const errorMessageLower = errorMessage.toLowerCase();

        if (err?.response?.data?.emailVerified === false) {
          setUser(null);
          toast.info("Please verify your email to continue.");
          navigate("/auth/verify-email");
        } else if (
          errorMessageLower.includes('banned') ||
          errorMessageLower.includes('suspended') ||
          err?.response?.data?.isBanned === true
        ) {
          console.log('🔴 User is banned (403 catch block)');

          const errorData = err.response?.data || {};
          const banDetails = {
            reason: errorData.reason || errorData.banReason || errorData.message || "Account suspended by administrator",
            expiresAt: errorData.banExpiresAt || errorData.expiresAt || null,
            timestamp: new Date().toISOString(),
            caseId: `BAN-${Date.now().toString().slice(-6)}`,
            verifiedBy: 'fetchUserProfile_403_catch',
            originalError: errorData
          };

          localStorage.setItem('account_status', 'banned');
          localStorage.setItem('ban_details', JSON.stringify(banDetails));
          localStorage.setItem('force_ban_check', 'true');

          setUser({ isBanned: true });
          setToken(null);
          localStorage.removeItem("token");

          setTimeout(() => {
            window.location.href = '/banned';
          }, 100);
        } else {
          setUser(null);
          toast.error("Access forbidden");
        }
      } else if (err?.response?.status === 404) {
        setUser(null);
      } else if (err?.code === 'ERR_NETWORK' || err?.message?.includes('Network Error')) {
        setUser(null);
        toast.error("Network error. Please check your connection.");
      } else {
        setUser(null);
        toast.error("An error occurred while fetching user profile. Please try again.");
      }
    } finally {
      setUserLoading(false);
    }
  };

  // ✅ Fixed SSE implementation
  useEffect(() => {
    if (!token || !user) return;
    const evtSource = new EventSource(
      `${backendUrl}/api/user/events?token=${encodeURIComponent(token)}`
    );

    const handleReward = () => {
      fetchReferralInfo({ force: true });
      toast.info("You earned a referral reward!");
    };

    evtSource.addEventListener("referralReward", handleReward);

    evtSource.onerror = (err) => {
      console.error("SSE connection error", err);
      evtSource.close();
    };

    evtSource.onopen = () => {

    };

    return () => {
      evtSource.close();

    };
  }, [token, user, backendUrl]);

  // 📋 NEW: Fetch Personal Coupons
  const fetchPersonalCoupons = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${backendUrl}/api/coupon/personal`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setPersonalCoupons(res.data.coupons || []);
      }
    } catch (error) {
      console.error("Error fetching personal coupons:", error);
      toast.error("Failed to load personal coupons");
    }
  };

  // 📋 NEW: Fetch Public Coupons
  const fetchPublicCoupons = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/coupon/public`, {
        withCredentials: true
      });
      if (res.data.success) {
        setPublicCoupons(res.data.coupons || []);
      }
    } catch (error) {
      console.error("Error fetching public coupons:", error);
    }
  };

  // 🚚 NEW: Fetch Free Shipping Data - OPTIMIZED VERSION
  const fetchFreeShippingData = async (force = false) => {
    if (!token) {
      console.log('No token available for free shipping fetch');
      return {
        success: false,
        active: null,
        coupons: { active: [], used: [], expired: [] }
      };
    }

    // Check if we're already fetching
    if (freeShippingData.loading && !force) {
      console.log('Already fetching free shipping data, skipping...');
      return {
        success: false,
        active: freeShippingData.active,
        coupons: freeShippingData.coupons
      };
    }

    // Add rate limiting - don't fetch more than once per 30 seconds
    const now = Date.now();
    const MIN_FETCH_INTERVAL = 30000; // 30 seconds

    if (!force && lastFreeShippingFetch && (now - lastFreeShippingFetch) < MIN_FETCH_INTERVAL) {
      console.log('Rate limiting free shipping fetch - too recent');
      return {
        success: true,
        active: freeShippingData.active,
        coupons: freeShippingData.coupons,
        cached: true
      };
    }

    try {
      setFreeShippingData(prev => ({ ...prev, loading: true }));
      setLastFreeShippingFetch(now);

      // Fetch ONLY active free shipping
      const response = await axios.get(`${backendUrl}/api/coupon/free-shipping/active`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000 // 10 second timeout
      });

      let activeShipping = null;
      if (response.data.success) {
        if (response.data.activeCoupons && response.data.activeCoupons.length > 0) {
          const firstActive = response.data.activeCoupons[0];
          activeShipping = {
            couponCode: firstActive.code,
            expiresAt: firstActive.expirationDate,
            description: firstActive.description || 'Free Shipping Reward',
            type: firstActive.type || 'coupon'
          };
        } else if (response.data.hasLegacyFreeShipping) {
          activeShipping = {
            couponCode: 'LEGACY_FREE_SHIPPING',
            expiresAt: null,
            description: 'Legacy Free Shipping',
            type: 'legacy'
          };
        }
      }

      const result = {
        success: true,
        active: activeShipping,
        hasLegacyFreeShipping: response.data.hasLegacyFreeShipping || false,
        activeCoupons: response.data.activeCoupons || []
      };

      setFreeShippingData({
        active: activeShipping,
        coupons: freeShippingData.coupons, // Keep existing coupons
        loading: false
      });

      // Cache the result
      try {
        localStorage.setItem('cachedFreeShipping', JSON.stringify({
          data: result,
          timestamp: now
        }));
      } catch (cacheError) {
        console.warn('Could not cache free shipping data:', cacheError);
      }

      return result;

    } catch (error) {
      console.error("Error fetching free shipping data:", error);

      // Try to return cached data
      try {
        const cached = localStorage.getItem('cachedFreeShipping');
        if (cached) {
          const { data: cachedData, timestamp } = JSON.parse(cached);
          // Use cache if it's less than 5 minutes old
          if (now - timestamp < 300000) {
            console.log('Using cached free shipping data');
            setFreeShippingData({
              active: cachedData.active,
              coupons: cachedData.coupons || freeShippingData.coupons,
              loading: false
            });
            return { ...cachedData, cached: true };
          }
        }
      } catch (cacheError) {
        console.warn('Could not load cached free shipping data:', cacheError);
      }

      setFreeShippingData(prev => ({ ...prev, loading: false }));

      // Don't toast for network errors - avoid spam
      if (error.code !== 'ERR_NETWORK' && !error.message.includes('Network Error')) {
        toast.error("Failed to load free shipping information");
      }

      return {
        success: false,
        active: freeShippingData.active,
        coupons: freeShippingData.coupons,
        error: true
      };
    }
  };

  // 🚚 NEW: Fetch Free Shipping Coupons separately (only when needed)
  const fetchFreeShippingCoupons = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${backendUrl}/api/coupon/free-shipping/my-coupons`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000
      });

      if (response.data.success) {
        setFreeShippingData(prev => ({
          ...prev,
          coupons: response.data.coupons || { active: [], used: [], expired: [] }
        }));
      }
    } catch (error) {
      console.error("Error fetching free shipping coupons:", error);
    }
  };

  // 📋 NEW: Validate Coupon
  const validateCoupon = async (code) => {
    if (!token) return { success: false, message: "Not authenticated" };
    try {
      const res = await axios.post(`${backendUrl}/api/coupon/validate`,
        { code },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return res.data;
    } catch (error) {
      console.error("Error validating coupon:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Failed to validate coupon"
      };
    }
  };

  // 🚚 NEW: Apply Free Shipping to Cart
  const applyFreeShippingToCart = async (couponCode) => {
    if (!token) return { success: false, message: "Not authenticated" };
    try {
      const res = await axios.post(`${backendUrl}/api/coupon/free-shipping/apply`,
        { couponCode },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (res.data.success) {
        await fetchCart();
        await fetchFreeShippingData();
      }
      return res.data;
    } catch (error) {
      console.error("Error applying free shipping:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Failed to apply free shipping"
      };
    }
  };

  // 🛒 NEW: Enhanced fetch cart function
  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await axios.post(
        `${backendUrl}/api/cart/get`,
        {},
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );
      if (res.data.success) {
        setCartItems(res.data.cartData || {});
        localStorage.removeItem("cartItems");
      }
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    }
  };

  // 📋 NEW: Create loyalty coupon
  const createLoyaltyCoupon = async (couponData) => {
    if (!token) return { success: false, message: "Not authenticated" };
    try {
      const res = await axios.post(`${backendUrl}/api/coupon/loyalty`,
        couponData,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (res.data.success) {
        await fetchPersonalCoupons();
      }
      return res.data;
    } catch (error) {
      console.error("Error creating loyalty coupon:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Failed to create coupon"
      };
    }
  };

  const sendDeleteAccountOtp = async () => {
    if (!token) return { success: false, message: "Not authenticated" };
    try {
      const res = await axios.post(
        `${backendUrl}/api/user/delete-account/send-otp`,
        {},
        { withCredentials: true }
      );
      return res.data;
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Failed to send verification code",
        retryAfterSeconds: err.response?.data?.retryAfterSeconds || 0,
      };
    }
  };

  const verifyDeleteAccountOtp = async (otp) => {
    if (!token) return { success: false, message: "Not authenticated" };
    try {
      const res = await axios.post(
        `${backendUrl}/api/user/delete-account/verify-otp`,
        { otp },
        { withCredentials: true }
      );
      return res.data;
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Invalid verification code",
      };
    }
  };

  const deleteAccount = async (password) => {
    if (!token) return false;
    try {
      const deletingUserId = user?._id;
      const res = await axios.delete(`${backendUrl}/api/user/delete-account`, {
        data: { password },
        withCredentials: true,
      });

      if (res.data.success) {
        if (deletingUserId) {
          setAccounts((prev) => prev.filter((account) => account.userId !== deletingUserId));
          setActiveAccount((prev) => (prev === deletingUserId ? null : prev));
        }
        toast.success("Account deleted");
        logoutCleanup();
        navigate("/auth/sign-in");
        return true;
      }

      toast.error(res.data.message || "Failed to delete account");
      return false;
    } catch (err) {
      console.error("Delete account error:", err);
      toast.error(err.response?.data?.message || "Failed to delete account");
      return false;
    }
  };

  const logout = async (options = {}) => {
    const { showRecentAccounts = true } = options;
    try {
      await axios.post(
        `${backendUrl}/api/user/logout`,
        {},
        {
          withCredentials: true,
        }
      );
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      logoutCleanup();
      navigate(showRecentAccounts ? "/auth/recent-logins" : "/auth/sign-in");
    }
  };

  const logoutOtherDevices = async () => {
    if (!token) return;
    try {
      const res = await axios.post(
        `${backendUrl}/api/user/logout-other-devices`,
        {},
        {
          withCredentials: true,
        }
      );
      if (res.data.token) {
        setToken(res.data.token);
        localStorage.setItem("token", res.data.token);
      }
      toast.success("Logged out from other devices");
    } catch (err) {
      console.error("Logout other devices error:", err);
      toast.error("Failed to logout from other devices");
    }
  };

  const fetchLoginHistory = useCallback(async () => {
    if (!token || isFetchingLoginHistoryRef.current) return;

    const now = Date.now();
    if (now < loginHistoryCooldownUntilRef.current) return;

    isFetchingLoginHistoryRef.current = true;
    try {
      const res = await axios.get(`${backendUrl}/api/user/login-history`, {
        withCredentials: true,
      });
      setLoginHistory(res.data.loginHistory || []);
      loginHistoryCooldownUntilRef.current = 0;
    } catch (err) {
      if (err?.response?.status === 429) {
        loginHistoryCooldownUntilRef.current = Date.now() + 30_000;
      }
      console.error("Failed to fetch login history", err);
    } finally {
      isFetchingLoginHistoryRef.current = false;
    }
  }, [backendUrl, token]);

  useEffect(() => {
    if (user) fetchCart();
  }, [user]);

  // 📋 Fetch coupons when user is authenticated
  useEffect(() => {
    if (token && user) {
      fetchPersonalCoupons();
      fetchPublicCoupons();
      // Fetch free shipping data with a delay to avoid overwhelming server
      const timer = setTimeout(() => {
        fetchFreeShippingData();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [token, user]);

  const addToCart = async (itemId, size, color) => {
    try {
      const product = products.find((p) => p._id === itemId);
      if (!product) {
        toast.error("Product not found");
        return;
      }

      const needSize = Array.isArray(product.sizes) && product.sizes.length > 0;
      const needColor = Array.isArray(product.colors) && product.colors.length > 0;

      if (needSize && !size) {
        toast.error("Please select a size");
        return;
      }
      if (needColor && !color) {
        toast.error("Please select a color");
        return;
      }

      const sizeKey = needSize ? String(size).trim() : "_";
      const colorKey = needColor ? String(color).trim() : "Default";

      // Guest cart
      if (!user) {
        setCartItems((prev) => {
          const next = { ...prev };
          next[itemId] ??= {};
          next[itemId][sizeKey] ??= {};
          const currentQty = next[itemId][sizeKey][colorKey] || 0;

          const stock = Number(product.stock ?? 0);
          if (Number.isFinite(stock) && stock > 0 && currentQty + 1 > stock) {
            toast.warn("Product out of stock");
            return prev;
          }

          next[itemId][sizeKey][colorKey] = currentQty + 1;
          return next;
        });
        toast.success("Added to cart");
        return;
      }

      // Authenticated cart
      await axios.post(
        `${backendUrl}/api/cart/add`,
        { itemId, size, color },
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );
      await fetchCart();
      toast.success("Added to cart");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to add to cart";
      toast.error(msg);
      if (err?.response?.status === 401) {
        console.error("Auth error on addToCart", err);
      }
    }
  };

  const updateQuantity = async (itemId, size, color, quantity) => {
    try {
      const product = products.find((p) => p._id === itemId);
      const needSize = Array.isArray(product?.sizes) && product.sizes.length > 0;
      const needColor = Array.isArray(product?.colors) && product.colors.length > 0;

      const sizeKey = needSize ? String(size).trim() : "_";
      const colorKey = needColor ? String(color).trim() : "Default";

      // Guest cart
      if (!user) {
        setCartItems((prev) => {
          const next = { ...prev };
          next[itemId] ??= {};
          next[itemId][sizeKey] ??= {};

          if (quantity <= 0) {
            if (next[itemId][sizeKey]) {
              delete next[itemId][sizeKey][colorKey];
              if (Object.keys(next[itemId][sizeKey]).length === 0) {
                delete next[itemId][sizeKey];
                if (Object.keys(next[itemId]).length === 0) delete next[itemId];
              }
            }
          } else {
            const stock = Number(product?.stock ?? 0);
            if (Number.isFinite(stock) && stock > 0 && quantity > stock) {
              toast.warn(`Product out of stock (max ${stock})`);
              return prev;
            }
            next[itemId][sizeKey][colorKey] = quantity;
          }
          return next;
        });
        return;
      }

      // Authenticated cart
      await axios.post(
        `${backendUrl}/api/cart/update`,
        { itemId, size, color, quantity },
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );
      await fetchCart();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to update cart";
      toast.error(msg);
      if (err?.response?.status === 401) {
        console.error("Auth error on updateQuantity", err);
      }
    }
  };

  const getCartCount = () => {
    let count = 0;
    for (const itemId in cartItems) {
      for (const size in cartItems[itemId]) {
        for (const color in cartItems[itemId][size]) {
          count += cartItems[itemId][size][color];
        }
      }
    }
    return count;
  };

  const getCartAmount = () => {
    let total = 0;
    for (const itemId in cartItems) {
      const product = products.find((p) => p._id === itemId);
      if (!product) continue;
      for (const size in cartItems[itemId]) {
        for (const color in cartItems[itemId][size]) {
          total += product.price * cartItems[itemId][size][color];
        }
      }
    }
    return total;
  };

  const cartCount = useMemo(() => getCartCount(), [cartItems]);
  const cartAmount = useMemo(() => getCartAmount(), [cartItems, products]);

  const updateUserPartial = (partialUser) => {
    setUser((prevUser) => ({ ...prevUser, ...partialUser }));
  };

  const fetchNotifications = async (page = 1, limit = 20) => {
    if (!token) return;
    try {
      const res = await axios.get(`${backendUrl}/api/user/notifications?page=${page}&limit=${limit}`);
      if (res.data?.success) {
        const newItems = res.data.notifications || [];
        setNotifications((prev) => {
          if (page <= 1) return newItems;
          const existingIds = new Set(prev.map((item) => item._id));
          const appendItems = newItems.filter((item) => !existingIds.has(item._id));
          return [...prev, ...appendItems];
        });
        setUnreadNotifications(res.data.unreadCount || 0);
        const pagination = res.data.pagination || {};
        return {
          hasMore: page < (pagination.totalPages || 1),
          page: pagination.page || page,
          totalPages: pagination.totalPages || 1,
        };
      }
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
    return { hasMore: false, page, totalPages: page };
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      const res = await axios.patch(`${backendUrl}/api/user/notifications/${notificationId}/read`);
      if (res.data?.success) {
        let changed = false;
        setNotifications((prev) => prev.map((n) => {
          if (n._id !== notificationId) return n;
          if (n.isRead) return n;
          changed = true;
          return { ...n, isRead: true, readAt: new Date().toISOString() };
        }));
        if (changed) {
          setUnreadNotifications((prev) => Math.max(0, prev - 1));
        }
      }
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const res = await axios.patch(`${backendUrl}/api/user/notifications/read-all`);
      if (res.data?.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt || new Date().toISOString() })));
        setUnreadNotifications(0);
      }
    } catch (err) {
      console.error('Failed to mark all notifications as read', err);
    }
  };

  const fetchNotificationPreferences = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${backendUrl}/api/user/notification-preferences`);
      if (res.data?.success && res.data.notificationPreferences) {
        setNotificationPreferences(res.data.notificationPreferences);
      }
    } catch (err) {
      console.error('Failed to fetch notification preferences', err);
    }
  };

  const updateNotificationPreferences = async (payload) => {
    const res = await axios.put(`${backendUrl}/api/user/notification-preferences`, payload);
    if (res.data?.success && res.data.notificationPreferences) {
      setNotificationPreferences(res.data.notificationPreferences);
    }
    return res.data;
  };

  useEffect(() => {
    if (!token || !user?._id) return;

    fetchNotifications();
    fetchNotificationPreferences();

    const socket = getSocket(token, backendUrl);
    if (!socket) return;

    socket.emit('notification:join', { userId: user._id });

    const onNewNotification = (notification) => {
      setNotifications((prev) => {
        if (prev.some((item) => item._id === notification?._id)) return prev;
        return [notification, ...prev];
      });
      if (!notification?.isRead) {
        setUnreadNotifications((prev) => prev + 1);
      }
      toast.info(notification?.title || 'New notification');
    };

    socket.on('notification:new', onNewNotification);

    return () => {
      socket.off('notification:new', onNewNotification);
    };
  }, [token, user?._id, backendUrl]);

  return (
    <ShopContext.Provider
      value={{
        // Theme related
        theme,
        setTheme,
        toggleTheme,

        // Original values
        products,
        categories,
        fetchCategories,
        currency,
        setCurrency,
        language,
        setLanguage,
        selectedLocation,
        setSelectedLocation,
        t,
        formatCurrency,
        delivery_fee,
        cartItems,
        cartCount,
        navigate,
        getCartCount,
        setCartItems,
        getCartAmount,
        cartAmount,
        addToCart,
        updateQuantity,
        backendUrl,
        search,
        setSearch,
        showSearch,
        setShowSearch,
        user,
        setUser,
        token,
        setToken,
        accounts,
        activeAccount,
        switchAccount,
        removeRecentAccount,
        addOrUpdateAccount,
        logout,
        wishlist,
        toggleWishlist,
        isInWishlist,
        referralInfo,
        fetchReferralInfo,
        fetchUserProfile,
        updateUserPartial,
        userLoading,
        loginHistory,
        fetchLoginHistory,
        logoutOtherDevices,
        sendDeleteAccountOtp,
        verifyDeleteAccountOtp,
        deleteAccount,
        logoutCleanup,
        recommendedSize,
        setRecommendedSize,
        refreshProducts,
        fetchLocationBasedProducts,
        fetchShippingInfo,
        refreshingToken,
        refreshToken,

        // 🆕 NEW: Coupon and Free Shipping Functions
        personalCoupons,
        publicCoupons,
        freeShippingData,
        fetchPersonalCoupons,
        fetchPublicCoupons,
        fetchFreeShippingData,
        fetchFreeShippingCoupons,
        fetchCart,
        validateCoupon,
        applyFreeShippingToCart,
        createLoyaltyCoupon,
        notifications,
        unreadNotifications,
        fetchNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        notificationPreferences,
        fetchNotificationPreferences,
        updateNotificationPreferences
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;