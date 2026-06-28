// components/Footer.jsx
import React, { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from '../context/ShopContext';
import PrivacyPolicyModal from "../components/PrivacyPolicyModal";
import {
  faFacebook,
  faInstagram,
  faTwitter,
  faLinkedin,
  faTiktok,
  faYoutube,
  faPinterest,
  faCcAmazonPay,
  faCcVisa,
  faCcMastercard,
  faCcPaypal,
  faCcApplePay,
  faGooglePay,
} from "@fortawesome/free-brands-svg-icons";
import {
  faChevronDown,
  faXmark,
  faPhone,
  faEnvelope,
  faShieldAlt,
  faTruck,
  faMagnifyingGlass,
  faCircleQuestion,
  faArrowRotateLeft,
  faCircleInfo,
  faCreditCard,
  faRuler,
  faBriefcase,
  faChartLine,
  faCheckCircle,
  faFileContract,
  faStore,
  faMapMarkerAlt,
  faClock,
  faGift,
  faAward,
  faUserShield,
  faLeaf,
  faHeart,
  faCode,
  faArrowUp,
  faDownload,
  faQrcode,
  faMobileAlt,
  faHeadset,
  faTag,
  faPercent,
  faStar,
  faCertificate,
  faShield,
  faRepeat,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { motion, AnimatePresence } from "framer-motion";

/* =========================
   Enhanced FAQ data
========================= */
const faqs = [
  {
    q: "What is Mondal Export Zone?",
    a: "Mondal Export Zone is a premium apparel retailer in Bangladesh, specializing in 99.99% export-quality products at fair prices.",
    category: "General"
  },
  {
    q: "Do you offer delivery outside Bangladesh?",
    a: "Yes. We ship locally and internationally. Shipping fees are shown at checkout based on your location.",
    category: "Shipping"
  },
  {
    q: "What payment methods do you accept?",
    a: "Visa, Mastercard, PayPal, Amazon Pay, Apple Pay, Google Pay, and local bank transfers. COD is available in select locations.",
    category: "Payments"
  },
  {
    q: "Can I return or exchange my order?",
    a: "Yes—within 7 days of delivery if unused and in original packaging. See Returns Policy for details.",
    category: "Returns"
  },
  {
    q: "How long does delivery take?",
    a: "Local: 2–4 business days. International: 7–15 business days (customs may vary).",
    category: "Shipping"
  },
  {
    q: "Do you have physical stores?",
    a: "Yes! Visit our flagship store at Gulshan Avenue, Dhaka. Open 10AM-8PM daily.",
    category: "Stores"
  },
  {
    q: "How do I track my order?",
    a: "Once shipped, you'll receive a tracking number via email/SMS. You can also check order status in your account.",
    category: "Shipping"
  },
  {
    q: "Do you offer custom sizing?",
    a: "Yes, we offer custom tailoring for select items. Please contact us at least 7 days before needed date.",
    category: "Products"
  },
];

/* =========================
   Enhanced ModalSheet with modern features - UPDATED FOR DARK THEME
========================= */
const ModalSheet = ({ open, onClose, title, icon, subtitle, children, withSearch, onSearch, size = "md" }) => {
  const { theme } = useContext(ShopContext);
  const dialogRef = useRef(null);
  const [scrollPosition, setScrollPosition] = useState(0);

  useEffect(() => {
    if (!open) return;

    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => dialogRef.current?.focus());

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const handleScroll = (e) => {
    setScrollPosition(e.target.scrollTop);
  };

  if (!open) return null;

  const sizeClasses = {
    sm: "sm:max-w-md",
    md: "sm:max-w-2xl",
    lg: "sm:max-w-4xl",
    xl: "sm:max-w-6xl"
  };

  // Theme-specific styles
  const themeStyles = {
    bg: theme === 'dark' ? 'bg-gray-900' : 'bg-white',
    border: theme === 'dark' ? 'border-gray-700' : 'border-gray-200',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-500',
      muted: theme === 'dark' ? 'text-gray-500' : 'text-gray-400',
    },
    iconBg: theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100',
    input: theme === 'dark'
      ? 'bg-gray-800 text-white border-gray-700 placeholder-gray-400'
      : 'bg-white text-gray-900 border-gray-200 placeholder-gray-500',
    closeButton: theme === 'dark'
      ? 'border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-gray-300'
      : 'border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-800',
    footerBg: theme === 'dark'
      ? 'bg-gray-900/95 border-gray-700'
      : 'bg-white/95 border-gray-100',
    button: theme === 'dark'
      ? 'bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white'
      : 'bg-gradient-to-r from-gray-800 to-gray-900 hover:opacity-90 text-white',
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className={`
          relative z-[101] flex h-[95svh] w-full max-w-full flex-col
          rounded-t-3xl border-0 ${themeStyles.bg} shadow-2xl
          sm:h-auto sm:max-h-[90vh] sm:rounded-2xl sm:border ${themeStyles.border}
          ${sizeClasses[size]}
        `}
        style={{
          paddingBottom: 'env(safe-area-inset-bottom)',
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        {/* Handle bar for mobile */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className={`h-1.5 w-14 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'}`} />
        </div>

        {/* Header with shadow on scroll */}
        <div className={`sticky top-0 z-10 px-4 pt-4 pb-3 ${themeStyles.bg} transition-shadow ${scrollPosition > 10 ? "shadow-sm" : ""
          } sm:px-8 sm:pt-5 sm:pb-4`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className={`inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 text-white rounded-lg sm:rounded-xl ${theme === 'dark'
                ? 'bg-gradient-to-br from-amber-600 to-orange-500'
                : 'bg-gradient-to-br from-gray-800 to-gray-900'
                }`}>
                <FontAwesomeIcon icon={icon} className="text-sm sm:text-base" />
              </span>
              <div>
                <h2 className={`text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>{title}</h2>
                {subtitle && <p className={`mt-0.5 text-xs sm:text-sm ${themeStyles.text.secondary}`}>{subtitle}</p>}
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className={`mt-0.5 inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition ${themeStyles.closeButton}`}
            >
              <FontAwesomeIcon icon={faXmark} className="text-sm sm:text-base" />
            </button>
          </div>

          {withSearch && (
            <div className="mt-3 sm:mt-4">
              <div className="relative">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className={`absolute pointer-events-none left-3 top-1/2 -translate-y-1/2 ${themeStyles.text.muted} text-sm`}
                />
                <input
                  onChange={(e) => onSearch?.(e.target.value)}
                  placeholder="Search questions..."
                  className={`w-full py-2 sm:py-3 pl-9 sm:pl-10 pr-3 text-sm border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent ${themeStyles.input}`}
                />
              </div>
            </div>
          )}
        </div>

        <div
          className={`flex-1 px-4 sm:px-8 py-3 sm:py-4 overflow-y-auto ${theme === 'dark' ? 'scrollbar-dark' : 'scrollbar-light'}`}
          onScroll={handleScroll}
        >
          {children}
        </div>

        <div className={`sticky bottom-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-opacity-80 border-t px-4 sm:px-8 py-3 sm:py-4 ${themeStyles.footerBg}`}>
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className={`w-full sm:w-auto px-4 sm:px-5 py-2 sm:py-3 text-xs sm:text-sm font-medium transition rounded-lg sm:rounded-xl hover:shadow-md ${themeStyles.button}`}
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* =========================
   Enhanced FAQ Modal with categories - UPDATED FOR DARK THEME
========================= */
const FAQModal = ({ open, onClose }) => {
  const { theme } = useContext(ShopContext);
  const [openIndex, setOpenIndex] = useState(null);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", ...Array.from(new Set(faqs.map(faq => faq.category)))];

  const filtered = faqs.filter(({ q, a, category }) => {
    const matchesSearch = q.toLowerCase().includes(query.toLowerCase()) ||
      a.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = activeCategory === "All" || category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const themeStyles = {
    category: {
      active: theme === 'dark'
        ? 'bg-amber-600 text-white'
        : 'bg-gray-900 text-white',
      inactive: theme === 'dark'
        ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    },
    faqCard: theme === 'dark'
      ? 'bg-gray-800 border-gray-700 hover:border-gray-600'
      : 'bg-white border-gray-200 hover:border-gray-300',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-500' : 'text-gray-400',
    },
    badge: theme === 'dark'
      ? 'bg-blue-900/30 text-blue-300'
      : 'bg-blue-100 text-blue-800'
  };

  return (
    <ModalSheet
      open={open}
      onClose={() => { setOpenIndex(null); setQuery(""); setActiveCategory("All"); onClose(); }}
      title="Help Center"
      icon={faCircleQuestion}
      subtitle="Find answers to common questions"
      withSearch
      onSearch={setQuery}
      size="lg"
    >
      {/* Category filters - scrollable on mobile */}
      <div className="flex flex-wrap gap-1 pb-2 mb-4 overflow-x-auto sm:gap-2 sm:mb-6 sm:pb-0">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-full whitespace-nowrap transition-colors ${activeCategory === category
              ? themeStyles.category.active
              : themeStyles.category.inactive
              }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="space-y-3 sm:space-y-4">
        {filtered.length === 0 && (
          <div className="py-6 text-center sm:py-8">
            <div className={`flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-full ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'
              }`}>
              <FontAwesomeIcon icon={faMagnifyingGlass} className={`text-lg sm:text-xl ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                }`} />
            </div>
            <p className={`text-xs sm:text-sm ${themeStyles.text.muted}`}>No results found. Try different keywords.</p>
          </div>
        )}

        {filtered.map((item, i) => {
          const expanded = openIndex === i;
          return (
            <motion.div
              key={`${item.q}-${i}`}
              className={`p-4 sm:p-5 transition-shadow border shadow-sm rounded-xl sm:rounded-2xl hover:shadow-md ${themeStyles.faqCard}`}
              whileHover={{ y: -2 }}
            >
              <button
                className="flex items-center justify-between w-full text-left"
                onClick={() => setOpenIndex(expanded ? null : i)}
                aria-expanded={expanded}
                aria-controls={`faq-panel-${i}`}
              >
                <span className={`pr-4 sm:pr-6 text-sm sm:text-base font-medium ${themeStyles.text.primary}`}>{item.q}</span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 transition-transform duration-300 ${expanded ? "rotate-180" : ""
                    } ${themeStyles.text.secondary}`}
                />
              </button>
              <motion.div
                id={`faq-panel-${i}`}
                initial={false}
                animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className={`pt-3 sm:pt-4 mt-3 sm:mt-4 border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
                  }`}>
                  <p className={`text-xs sm:text-sm leading-relaxed ${themeStyles.text.secondary}`}>{item.a}</p>
                  <span className={`inline-block px-2 sm:px-3 py-0.5 sm:py-1 mt-2 sm:mt-3 text-[10px] sm:text-xs font-medium rounded-full ${themeStyles.badge}`}>
                    {item.category}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* Additional help */}
      <div className={`p-4 sm:p-5 mt-6 sm:mt-8 border rounded-xl sm:rounded-2xl ${theme === 'dark'
        ? 'bg-gradient-to-r from-blue-900/20 to-indigo-900/20 border-blue-800/30'
        : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100'
        }`}>
        <h3 className={`mb-2 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Still need help?</h3>
        <p className={`mb-3 sm:mb-4 text-xs sm:text-sm ${themeStyles.text.secondary}`}>Our support team is here for you 24/7</p>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <a href="tel:+8809638909618" className="inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            <FontAwesomeIcon icon={faPhone} className="text-xs sm:text-sm" /> <span className="hidden xs:inline">Call Us</span>
          </a>
          <a href="mailto:mondalexportzone.inc.bd@gmail.com" className={`inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg border ${theme === 'dark'
            ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}>
            <FontAwesomeIcon icon={faEnvelope} className="text-xs sm:text-sm" /> <span className="hidden xs:inline">Email</span>
          </a>
          <a href="https://wa.me/8809638909618" className="inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">
            <FontAwesomeIcon icon={faHeadset} className="text-xs sm:text-sm" /> <span className="hidden xs:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </ModalSheet>
  );
}

/* =========================
   Enhanced Returns & Refunds Modal - UPDATED FOR DARK THEME
========================= */
const ReturnsModal = ({ open, onClose }) => {
  const { theme } = useContext(ShopContext);

  const themeStyles = {
    card: theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-200',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
    },
    badge: {
      success: theme === 'dark'
        ? 'bg-green-900/30 text-green-300 border-green-800'
        : 'bg-green-100 text-green-800 border-green-200',
      error: theme === 'dark'
        ? 'bg-red-900/30 text-red-300 border-red-800'
        : 'bg-red-100 text-red-800 border-red-200'
    },
    infoBox: theme === 'dark'
      ? 'bg-gradient-to-r from-blue-900/20 to-blue-900/10 border-blue-800/30'
      : 'bg-blue-50 border-blue-200'
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="Returns & Refunds"
      icon={faArrowRotateLeft}
      subtitle="Our simple 7-day return window and how refunds work."
      size="lg"
    >
      <div className="grid gap-4 sm:gap-6">
        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Return Eligibility</h3>
          <ul className="space-y-2">
            <li className="flex items-start gap-2 sm:gap-3">
              <span className={`inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 mt-0.5 rounded-full text-[10px] sm:text-xs flex-shrink-0 ${theme === 'dark'
                ? 'bg-green-900/30 text-green-400'
                : 'bg-green-100 text-green-600'
                }`}>✓</span>
              <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>
                Request a return within <strong>7 days</strong> of delivery.
              </span>
            </li>
            <li className="flex items-start gap-2 sm:gap-3">
              <span className={`inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 mt-0.5 rounded-full text-[10px] sm:text-xs flex-shrink-0 ${theme === 'dark'
                ? 'bg-green-900/30 text-green-400'
                : 'bg-green-100 text-green-600'
                }`}>✓</span>
              <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>
                Item must be <strong>unused</strong>, with tags and original packaging.
              </span>
            </li>
            <li className="flex items-start gap-2 sm:gap-3">
              <span className={`inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 mt-0.5 rounded-full text-[10px] sm:text-xs flex-shrink-0 ${theme === 'dark'
                ? 'bg-red-900/30 text-red-400'
                : 'bg-red-100 text-red-600'
                }`}>✗</span>
              <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>
                Non-returnable: innerwear, final-sale items, and damage due to misuse.
              </span>
            </li>
          </ul>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
            <h3 className={`mb-3 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Return Process</h3>
            <ol className="space-y-2 sm:space-y-3">
              {['Contact us', 'Get return label', 'Pack items', 'Drop off'].map((step, index) => (
                <li key={index} className="flex items-start gap-2 sm:gap-3">
                  <span className={`inline-flex items-center justify-center flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 text-[10px] sm:text-xs rounded-full ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-900 text-white'
                    }`}>
                    {index + 1}
                  </span>
                  <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
            <h3 className={`mb-3 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Refund Timeline</h3>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center justify-between">
                <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>Processing</span>
                <span className={`text-xs sm:text-sm font-medium ${themeStyles.text.primary}`}>1-3 days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>Bank Transfer</span>
                <span className={`text-xs sm:text-sm font-medium ${themeStyles.text.primary}`}>3-7 days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>Credit Card</span>
                <span className={`text-xs sm:text-sm font-medium ${themeStyles.text.primary}`}>5-10 days</span>
              </div>
            </div>
          </div>
        </div>

        <div className={`p-4 sm:p-5 border rounded-xl sm:rounded-2xl ${themeStyles.infoBox}`}>
          <h3 className={`flex items-center gap-2 mb-2 sm:mb-3 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>
            <FontAwesomeIcon icon={faCircleInfo} className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'} />
            Important Notes
          </h3>
          <ul className={`space-y-1.5 sm:space-y-2 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
            <li>• Original shipping fees are non-refundable</li>
            <li>• Return shipping is free for defective items</li>
            <li>• Store credit option available for faster processing</li>
            <li>• International returns may take additional time</li>
          </ul>
        </div>
      </div>
    </ModalSheet>
  );
};

/* =========================
   Enhanced Size Guide Modal - UPDATED FOR DARK THEME
========================= */
const SizeGuideModal = ({ open, onClose }) => {
  const { theme } = useContext(ShopContext);

  const themeStyles = {
    card: theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-200',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-500' : 'text-gray-400',
    },
    table: {
      header: theme === 'dark'
        ? 'bg-gray-900 text-gray-300'
        : 'bg-gray-50 text-gray-900',
      row: theme === 'dark'
        ? 'border-gray-700'
        : 'border-gray-200',
      cell: theme === 'dark'
        ? 'text-gray-400'
        : 'text-gray-600'
    },
    infoBox: theme === 'dark'
      ? 'bg-gradient-to-r from-blue-900/20 to-blue-900/10 border-blue-800/30'
      : 'bg-blue-50 border-blue-200',
    numberBg: theme === 'dark'
      ? 'bg-gray-700 text-gray-300'
      : 'bg-gray-900 text-white'
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Size Guide" icon={faRuler} subtitle="Find your perfect fit" size="lg">
      <div className="grid gap-4 sm:gap-6">
        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>How to Measure</h3>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {[
              { number: "1", title: "Chest/Bust", desc: "Measure around the fullest part" },
              { number: "2", title: "Waist", desc: "Measure around natural waistline" },
              { number: "3", title: "Hips", desc: "Measure around the fullest part" },
              { number: "4", title: "Inseam", desc: "Inside leg from crotch to ankle" },
            ].map((item) => (
              <div key={item.number} className="flex items-start gap-2 sm:gap-3">
                <div className={`flex items-center justify-center flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 text-[10px] sm:text-sm rounded-full ${themeStyles.numberBg}`}>
                  {item.number}
                </div>
                <div>
                  <h4 className={`text-xs sm:text-sm font-medium ${themeStyles.text.primary}`}>{item.title}</h4>
                  <p className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Tops (Unisex) - Inches</h3>
          <div className="-mx-4 overflow-x-auto sm:mx-0">
            <div className="inline-block min-w-full px-4 align-middle sm:px-0">
              <table className="min-w-full text-xs sm:text-sm">
                <thead>
                  <tr className={themeStyles.table.header}>
                    <th className="px-2 py-2 font-semibold text-left sm:px-4">Size</th>
                    <th className="px-2 py-2 font-semibold text-center sm:px-4">Chest</th>
                    <th className="px-2 py-2 font-semibold text-center sm:px-4">Length</th>
                    <th className="px-2 py-2 font-semibold text-center sm:px-4">Shoulder</th>
                    <th className="px-2 py-2 font-semibold text-center sm:px-4">Sleeve</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${themeStyles.table.row}`}>
                  {[
                    { size: "S", chest: "34-36", length: "26", shoulder: "16", sleeve: "24" },
                    { size: "M", chest: "38-40", length: "27", shoulder: "17", sleeve: "25" },
                    { size: "L", chest: "42-44", length: "28", shoulder: "18", sleeve: "26" },
                    { size: "XL", chest: "46-48", length: "29", shoulder: "19", sleeve: "27" },
                    { size: "2XL", chest: "50-52", length: "30", shoulder: "20", sleeve: "28" },
                  ].map((row) => (
                    <tr key={row.size}>
                      <td className={`px-2 sm:px-4 py-2 font-medium ${themeStyles.text.primary}`}>{row.size}</td>
                      <td className={`px-2 sm:px-4 py-2 text-center ${themeStyles.table.cell}`}>{row.chest}</td>
                      <td className={`px-2 sm:px-4 py-2 text-center ${themeStyles.table.cell}`}>{row.length}</td>
                      <td className={`px-2 sm:px-4 py-2 text-center ${themeStyles.table.cell}`}>{row.shoulder}</td>
                      <td className={`px-2 sm:px-4 py-2 text-center ${themeStyles.table.cell}`}>{row.sleeve}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className={`p-4 sm:p-5 border rounded-xl sm:rounded-2xl ${themeStyles.infoBox}`}>
          <h3 className={`mb-2 sm:mb-3 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Need Custom Sizing?</h3>
          <p className={`mb-3 sm:mb-4 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
            We offer custom tailoring for perfect fit. Contact us with your measurements.
          </p>
          <button className="inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            <FontAwesomeIcon icon={faRuler} className="text-xs sm:text-sm" /> Request Custom Size
          </button>
        </div>
      </div>
    </ModalSheet>
  );
};

/* =========================
   Enhanced Careers Modal - UPDATED FOR DARK THEME
========================= */
const CareersModal = ({ open, onClose }) => {
  const { theme } = useContext(ShopContext);

  const themeStyles = {
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-300' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-400' : 'text-gray-500',
    },
    card: theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-200',
    jobCard: theme === 'dark'
      ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
      : 'bg-white border-gray-200 hover:border-gray-300',
    infoBox: theme === 'dark'
      ? 'bg-gradient-to-r from-blue-900/20 to-blue-900/10 border-blue-800/30'
      : 'bg-blue-50 border-blue-200',
    badge: theme === 'dark'
      ? 'bg-gray-700 text-gray-300'
      : 'bg-gray-100 text-gray-700'
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Careers" icon={faBriefcase} subtitle="Join the Mondal Export Zone team" size="lg">
      <div className="grid gap-4 sm:gap-6">
        <div className={`p-4 sm:p-5 rounded-xl sm:rounded-2xl ${theme === 'dark'
          ? 'bg-gradient-to-r from-gray-900 to-gray-800 text-white'
          : 'bg-gradient-to-r from-gray-900 to-gray-800 text-white'
          }`}>
          <h3 className="mb-3 text-base font-semibold sm:text-lg">Why Work With Us?</h3>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {[
              { icon: faAward, title: "Growth", desc: "Career progression paths" },
              { icon: faClock, title: "Flexible", desc: "Work-life balance" },
              { icon: faGift, title: "Benefits", desc: "Health & bonuses" },
              { icon: faLeaf, title: "Modern", desc: "Ergonomic workspace" },
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-2 sm:gap-3">
                <FontAwesomeIcon icon={item.icon} className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 text-blue-400 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-medium sm:text-sm">{item.title}</h4>
                  <p className="text-[10px] sm:text-xs text-gray-300">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Open Positions</h3>
          <div className="space-y-3 sm:space-y-4">
            {[
              { title: "Senior Fashion Designer", location: "Dhaka", type: "Full-time", department: "Design" },
              { title: "E-commerce Manager", location: "Remote", type: "Full-time", department: "Marketing" },
              { title: "Customer Support Specialist", location: "Dhaka", type: "Full-time", department: "Support" },
            ].map((job, index) => (
              <div key={index} className={`p-3 sm:p-4 transition-colors border rounded-lg sm:rounded-xl ${themeStyles.jobCard}`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                  <div>
                    <h4 className={`text-xs sm:text-sm font-medium ${themeStyles.text.primary}`}>{job.title}</h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1 sm:mt-2 text-[10px] sm:text-xs">
                      <span className={`flex items-center gap-1 ${themeStyles.text.secondary}`}>
                        <FontAwesomeIcon icon={faMapMarkerAlt} className="w-3 h-3" />
                        {job.location}
                      </span>
                      <span className={themeStyles.text.secondary}>{job.type}</span>
                      <span className={`px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[10px] font-medium rounded-full ${themeStyles.badge}`}>
                        {job.department}
                      </span>
                    </div>
                  </div>
                  <button className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium text-white rounded-lg ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-900 hover:bg-gray-800'
                    }`}>
                    Apply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`p-4 sm:p-5 border rounded-xl sm:rounded-2xl ${themeStyles.infoBox}`}>
          <h3 className={`mb-2 sm:mb-3 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Application Process</h3>
          <ol className="space-y-2 sm:space-y-3">
            {['Submit application', 'HR screening', 'Technical interview', 'Final interview'].map((step, index) => (
              <li key={index} className={`flex items-start gap-2 sm:gap-3 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
                <span className={`inline-flex items-center justify-center flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 text-[10px] sm:text-xs text-white rounded-full ${theme === 'dark' ? 'bg-blue-600' : 'bg-blue-600'
                  }`}>
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </ModalSheet>
  );
};

/* =========================
   Terms of Service Modal - UPDATED FOR DARK THEME
========================= */
const TermsModal = ({ open, onClose }) => {
  const { theme } = useContext(ShopContext);

  const themeStyles = {
    card: theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-200',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
    },
    infoBox: theme === 'dark'
      ? 'bg-gradient-to-r from-blue-900/20 to-blue-900/10 border-blue-800/30'
      : 'bg-blue-50 border-blue-200'
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Terms of Service" icon={faFileContract} subtitle="Key points summarized" size="lg">
      <div className="space-y-4 sm:space-y-6">
        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Acceptance of Terms</h3>
          <p className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>
            By accessing and using Oikkora Global, you accept and agree to be bound by these Terms of Service.
            If you do not agree to these terms, please do not use our services.
          </p>
        </div>

        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>User Accounts</h3>
          <ul className={`space-y-1.5 sm:space-y-2 text-xs sm:text-sm list-disc list-inside ${themeStyles.text.secondary}`}>
            <li>You must be at least 18 years old to create an account</li>
            <li>You are responsible for maintaining the confidentiality of your account credentials</li>
            <li>You agree to provide accurate and complete information</li>
            <li>We reserve the right to suspend or terminate accounts that violate our terms</li>
          </ul>
        </div>

        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Orders & Payments</h3>
          <ul className={`space-y-1.5 sm:space-y-2 text-xs sm:text-sm list-disc list-inside ${themeStyles.text.secondary}`}>
            <li>All orders are subject to acceptance and product availability</li>
            <li>Prices are subject to change without notice</li>
            <li>Payment must be completed before order processing</li>
            <li>We use secure payment processing systems</li>
          </ul>
        </div>

        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Intellectual Property</h3>
          <p className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>
            All content on this website, including text, graphics, logos, and images, is the property of
            Mondal Export Zone and is protected by intellectual property laws. Unauthorized use is prohibited.
          </p>
        </div>

        <div className={`p-4 sm:p-5 border rounded-xl sm:rounded-2xl ${themeStyles.infoBox}`}>
          <h3 className={`mb-2 sm:mb-3 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Contact for Questions</h3>
          <p className={`mb-3 sm:mb-4 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
            If you have any questions about our Terms of Service, please contact us at:
          </p>
          <a href="mailto:legal@mondalexportzone.com" className="text-xs text-blue-500 break-all sm:text-sm hover:text-blue-400">
            legal@mondalexportzone.com
          </a>
        </div>
      </div>
    </ModalSheet>
  );
};

/* =========================
   Seller Modal - UPDATED FOR DARK THEME
========================= */
const SellerModal = ({ open, onClose }) => {
  const { theme } = useContext(ShopContext);

  const themeStyles = {
    card: theme === 'dark'
      ? 'bg-gray-800 border-gray-700'
      : 'bg-white border-gray-200',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
    },
    infoBox: theme === 'dark'
      ? 'bg-gradient-to-r from-green-900/20 to-green-900/10 border-green-800/30'
      : 'bg-green-50 border-green-200'
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Become a Seller" icon={faStore} subtitle="Partner with Mondal Export Zone" size="lg">
      <div className="space-y-4 sm:space-y-6">
        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Why Sell With Us?</h3>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {[
              { icon: faUserShield, title: "Protection", desc: "Secure transactions" },
              { icon: faTruck, title: "Fulfillment", desc: "Multiple options" },
              { icon: faChartLine, title: "Growth", desc: "Analytics support" },
              { icon: faHeadset, title: "Support", desc: "Dedicated team" },
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-2 sm:gap-3">
                <FontAwesomeIcon icon={item.icon} className={`w-4 h-4 sm:w-5 sm:h-5 mt-0.5 flex-shrink-0 ${theme === 'dark' ? 'text-green-400' : 'text-green-600'
                  }`} />
                <div>
                  <h4 className={`text-xs sm:text-sm font-medium ${themeStyles.text.primary}`}>{item.title}</h4>
                  <p className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Requirements</h3>
          <ul className={`space-y-1.5 sm:space-y-2 text-xs sm:text-sm list-disc list-inside ${themeStyles.text.secondary}`}>
            <li>Valid business registration and tax documents</li>
            <li>Quality products that meet our export standards</li>
            <li>Consistent inventory management</li>
            <li>Clear return and refund policies</li>
            <li>Commitment to customer service excellence</li>
          </ul>
        </div>

        <div className={`p-4 sm:p-5 border shadow-sm rounded-xl sm:rounded-2xl ${themeStyles.card}`}>
          <h3 className={`mb-3 sm:mb-4 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Application Process</h3>
          <ol className={`space-y-1.5 sm:space-y-2 text-xs sm:text-sm list-decimal list-inside ${themeStyles.text.secondary}`}>
            <li>Submit online application with product catalog</li>
            <li>Quality assessment and verification</li>
            <li>Account setup and onboarding</li>
            <li>Start listing and selling products</li>
          </ol>
        </div>

        <div className={`p-4 sm:p-5 border rounded-xl sm:rounded-2xl ${themeStyles.infoBox}`}>
          <h3 className={`mb-2 sm:mb-3 text-base sm:text-lg font-semibold ${themeStyles.text.primary}`}>Ready to Get Started?</h3>
          <p className={`mb-3 sm:mb-4 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
            Join hundreds of successful sellers. Send your application to:
          </p>
          <a href="mailto:seller@mondalexportzone.com" className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-white bg-green-600 rounded-lg hover:bg-green-700 break-all">
            seller@mondalexportzone.com
          </a>
        </div>
      </div>
    </ModalSheet>
  );
};

/* =========================
   Daraz-style Promo Banner
========================= */
const PromoBanner = ({ theme }) => {
  const themeStyles = {
    bg: theme === 'dark'
      ? 'bg-gradient-to-r from-purple-900/30 via-blue-900/30 to-pink-900/30 border-gray-800'
      : 'bg-gradient-to-r from-purple-50 via-blue-50 to-pink-50 border-gray-200'
  };

  return (
    <div className={`p-3 sm:p-4 mt-4 sm:mt-6 border rounded-lg sm:rounded-xl ${themeStyles.bg}`}>
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex items-start gap-2 sm:items-center sm:gap-3">
          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${theme === 'dark' ? 'bg-purple-900/50' : 'bg-purple-100'
            }`}>
            <FontAwesomeIcon icon={faTag} className={theme === 'dark' ? 'text-purple-400' : 'text-purple-600'} />
          </div>
          <div>
            <h4 className={`text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
              Special Offer
            </h4>
            <p className={`text-[10px] sm:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Get 20% off on your first order. Use code: WELCOME20
            </p>
          </div>
        </div>
        <Link
          to="/collections"
          className={`w-full sm:w-auto text-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-lg ${theme === 'dark'
            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500'
            : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500'
            }`}
        >
          Shop Now
        </Link>
      </div>
    </div>
  );
};

/* =========================
   Daraz-style Download App Banner
========================= */
const DownloadAppBanner = ({ theme }) => {
  const themeStyles = {
    bg: theme === 'dark'
      ? 'bg-gradient-to-r from-gray-900 to-gray-800 border-gray-700'
      : 'bg-gradient-to-r from-gray-100 to-white border-gray-200'
  };

  return (
    <div className={`p-3 sm:p-4 mt-4 sm:mt-6 border rounded-lg sm:rounded-xl ${themeStyles.bg}`}>
      <div className="flex items-center gap-2 mb-2 sm:gap-3 sm:mb-3">
        <FontAwesomeIcon icon={faMobileAlt} className={theme === 'dark' ? 'text-amber-400' : 'text-amber-600'} />
        <Link
          to="/download/app"
          className={`text-xs sm:text-sm font-semibold hover:underline ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}
        >
          Download the App ( Comming Soon ! )
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-1 sm:gap-2">
        <div className="p-1.5 sm:p-2 text-center border rounded-lg">
          <FontAwesomeIcon icon={faQrcode} className={`w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-0.5 sm:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
          <span className={`text-[8px] sm:text-[10px] block ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Scan QR</span>
        </div>
        <div className="p-1.5 sm:p-2 text-center border rounded-lg">
          <FontAwesomeIcon icon={faDownload} className={`w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-0.5 sm:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
          <span className={`text-[8px] sm:text-[10px] block ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>App Store</span>
        </div>
        <div className="p-1.5 sm:p-2 text-center border rounded-lg">
          <FontAwesomeIcon icon={faDownload} className={`w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-0.5 sm:mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} />
          <span className={`text-[8px] sm:text-[10px] block ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Play Store</span>
        </div>
      </div>
    </div>
  );
};

/* =========================
   Modern Footer Implementation - Daraz Style (FIXED)
========================= */
const Footer = () => {
  const { theme } = useContext(ShopContext);

  // Modal states
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showFAQ, setShowFAQ] = useState(false);
  const [showReturns, setShowReturns] = useState(false);
  const [showSize, setShowSize] = useState(false);
  const [showCareers, setShowCareers] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showSeller, setShowSeller] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // Mobile collapse states
  const [openMenu, setOpenMenu] = useState({ menu: false, support: false, company: false });
  const toggle = (key) => setOpenMenu((s) => ({ ...s, [key]: !s[key] }));

  const year = new Date().getFullYear();

  const socials = [
    { icon: faFacebook, href: "https://facebook.com", label: "Facebook", color: "hover:text-blue-500" },
    { icon: faInstagram, href: "https://instagram.com", label: "Instagram", color: "hover:text-pink-500" },
    { icon: faTwitter, href: "https://twitter.com", label: "Twitter / X", color: "hover:text-blue-400" },
    { icon: faLinkedin, href: "https://linkedin.com", label: "LinkedIn", color: "hover:text-blue-600" },
    { icon: faTiktok, href: "https://tiktok.com", label: "TikTok", color: "hover:text-gray-300" },
    { icon: faYoutube, href: "https://youtube.com", label: "YouTube", color: "hover:text-red-500" },
    { icon: faPinterest, href: "https://pinterest.com", label: "Pinterest", color: "hover:text-red-600" },
  ];

  const payments = [
    { icon: faCcVisa, label: "Visa" },
    { icon: faCcMastercard, label: "Mastercard" },
    { icon: faCcPaypal, label: "PayPal" },
    { icon: faCcAmazonPay, label: "Amazon Pay" },
    { icon: faCcApplePay, label: "Apple Pay" },
    { icon: faGooglePay, label: "Google Pay" },
  ];

  const features = [
    { icon: faTruck, label: "Free Shipping", desc: "On orders over $50" },
    { icon: faRepeat, label: "Easy Returns", desc: "30-day return policy" },
    { icon: faShield, label: "100% Authentic", desc: "Genuine products" },
    { icon: faLock, label: "Secure Payment", desc: "256-bit encryption" },
  ];

  // Theme-specific styles
  const themeStyles = {
    bg: theme === 'dark' ? 'bg-black' : 'bg-white',
    surface: theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50',
    border: theme === 'dark' ? 'border-gray-800' : 'border-gray-200',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-800',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-500' : 'text-gray-500',
      title: theme === 'dark' ? 'text-white' : 'text-gray-900',
      link: theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-900',
    },
    iconBg: theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100',
    socialBg: theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200',
    button: {
      primary: theme === 'dark'
        ? 'bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white'
        : 'bg-gradient-to-r from-gray-800 to-gray-900 hover:opacity-90 text-white',
      secondary: theme === 'dark'
        ? 'bg-gray-800 border-gray-700 hover:bg-gray-700'
        : 'bg-white border-gray-300 hover:bg-gray-50',
    },
    brandGradient: theme === 'dark'
      ? 'from-amber-500 to-orange-500'
      : 'from-gray-800 to-gray-900'
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer role="contentinfo" className={`relative z-10 w-full isolate transition-colors duration-300 ${themeStyles.bg} ${themeStyles.text.primary}`}>

      {/* Features Bar - Daraz Style */}
      <div className={`border-y ${themeStyles.border}`}>
        <div className="px-3 py-4 mx-auto sm:px-4 sm:py-6 max-w-7xl">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 sm:gap-3">
                <div className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full ${theme === 'dark'
                  ? 'bg-amber-900/30'
                  : 'bg-amber-100'
                  }`}>
                  <FontAwesomeIcon icon={feature.icon} className={`text-sm sm:text-lg ${theme === 'dark' ? 'text-amber-400' : 'text-amber-600'
                    }`} />
                </div>
                <div>
                  <h4 className={`text-[10px] sm:text-xs font-semibold ${themeStyles.text.title}`}>{feature.label}</h4>
                  <p className={`text-[8px] sm:text-[10px] ${themeStyles.text.secondary}`}>{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="px-3 py-8 mx-auto sm:px-4 sm:py-12 max-w-7xl">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
          {/* Newsletter & Social */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-block mb-3 sm:mb-4">
              <h3 className={`text-xl sm:text-2xl lg:text-3xl font-bold ${themeStyles.text.title}`}>Oikkora Global</h3>
            </Link>
            <p className={`mb-4 sm:mb-6 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
              Premium export-quality apparel. Trusted by customers worldwide since 2015.
            </p>

            {/* Newsletter Signup - Daraz Style */}
            <form onSubmit={handleSubscribe} className="mb-4 sm:mb-6">
              <h4 className={`mb-2 text-xs sm:text-sm font-semibold ${themeStyles.text.title}`}>Subscribe to our newsletter</h4>
              <div className="flex flex-col gap-2 xs:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className={`flex-1 px-3 py-2 text-xs sm:text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 ${theme === 'dark'
                    ? 'bg-gray-800 border-gray-700 text-gray-200 placeholder-gray-500'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                    }`}
                  required
                />
                <button
                  type="submit"
                  className={`w-full xs:w-auto px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white rounded-lg ${themeStyles.button.primary}`}
                >
                  Subscribe
                </button>
              </div>
            </form>

            {/* Social Media */}
            <div className="mb-4 sm:mb-6">
              <h4 className={`mb-2 sm:mb-3 text-xs sm:text-sm font-semibold ${themeStyles.text.title}`}>Follow Us</h4>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {socials.slice(0, 6).map(({ icon, href, label, color }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${themeStyles.socialBg} ${color}`}
                  >
                    <FontAwesomeIcon icon={icon} className="text-xs sm:text-sm" />
                  </a>
                ))}
              </div>
            </div>

            {/* Download App Banner */}
            <DownloadAppBanner theme={theme} />

            {/* Promo Banner */}
            <PromoBanner theme={theme} />
          </div>

          {/* Links Sections - 3 Columns */}
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:col-span-8">
            {/* Customer Care */}
            <div>
              <h4 className={`mb-3 sm:mb-4 text-xs sm:text-sm font-semibold uppercase tracking-wider ${themeStyles.text.title}`}>Customer Care</h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li><Link to="/help/help-center" className={`transition-colors ${themeStyles.text.link}`}>Help Center</Link></li>
                <li><button onClick={() => setShowFAQ(true)} className={`transition-colors ${themeStyles.text.link}`}>FAQs</button></li>
                <li><button onClick={() => setShowReturns(true)} className={`transition-colors ${themeStyles.text.link}`}>Returns & Refunds</button></li>
                <li><button onClick={() => setShowFAQ(true)} className={`transition-colors ${themeStyles.text.link}`}>Shipping Info</button></li>
                
                <li><Link to="/get-in-touch" className={`transition-colors ${themeStyles.text.link}`}>Contact Us</Link></li>
                <li><button onClick={() => setShowSize(true)} className={`transition-colors ${themeStyles.text.link}`}>Size Guide</button></li>
              </ul>
            </div>

            {/* My Account */}
            <div>
              <h4 className={`mb-3 sm:mb-4 text-xs sm:text-sm font-semibold uppercase tracking-wider ${themeStyles.text.title}`}>My Account</h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li><Link to="/auth/sign-in" className={`transition-colors ${themeStyles.text.link}`}>Sign In</Link></li>
                <li><Link to="/auth/sign-in" className={`transition-colors ${themeStyles.text.link}`}>Register</Link></li>
                <li><Link to="/my-account/wishlist" className={`transition-colors ${themeStyles.text.link}`}>Wishlist</Link></li>
                
              </ul>
            </div>

            {/* Company */}
            <div className="xs:col-span-2 md:col-span-1">
              <h4 className={`mb-3 sm:mb-4 text-xs sm:text-sm font-semibold uppercase tracking-wider ${themeStyles.text.title}`}>Company</h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li><Link to="/our-story" className={`transition-colors ${themeStyles.text.link}`}>About Us</Link></li>
                <li><button onClick={() => setShowSeller(true)} className={`transition-colors ${themeStyles.text.link}`}>Become a Seller</button></li>
                <li><Link to="/careers/apply" className={`transition-colors ${themeStyles.text.link}`}>Careers</Link></li>
                <li><button onClick={() => setShowTerms(true)} className={`transition-colors ${themeStyles.text.link}`}>Terms of Service</button></li>
                <li><button onClick={() => setShowPrivacy(true)} className={`transition-colors ${themeStyles.text.link}`}>Privacy Policy</button></li>
              </ul>
            </div>

            {/* Contact Info - Full width on mobile */}
            <div className="col-span-1 mt-2 xs:col-span-2 md:col-span-3 lg:col-span-1 sm:mt-4 lg:mt-0">
              <h4 className={`mb-3 sm:mb-4 text-xs sm:text-sm font-semibold uppercase tracking-wider ${themeStyles.text.title}`}>Contact Info</h4>
              <div className={`space-y-2 sm:space-y-3 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
                <div className="flex items-start gap-2 sm:gap-3">
                  <FontAwesomeIcon icon={faMapMarkerAlt} className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 flex-shrink-0" />
                  <span>Model School Road, Wirelessgate, Mohakhali, Dhaka 1212</span>
                </div>
                <a href="tel:+8809638909618" className={`flex items-center gap-2 sm:gap-3 hover:${themeStyles.text.title}`}>
                  <FontAwesomeIcon icon={faPhone} className="flex-shrink-0 w-3 h-3 sm:w-4 sm:h-4" />
                  <span>+880 9638 909618</span>
                </a>
                <a href="mailto:mondalexportzone.inc.bd@gmail.com" className={`flex items-center gap-2 sm:gap-3 hover:${themeStyles.text.title} break-all`}>
                  <FontAwesomeIcon icon={faEnvelope} className="flex-shrink-0 w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="text-xs sm:text-sm">mondalexportzone.inc.bd@gmail.com</span>
                </a>
                <div className="flex items-center gap-2 sm:gap-3">
                  <FontAwesomeIcon icon={faClock} className="flex-shrink-0 w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Everyday: 10AM - 11:59PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Methods - Daraz Style */}
        <div className={`mt-6 sm:mt-8 pt-4 sm:pt-6 border-t ${themeStyles.border}`}>
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:gap-4">
            <div className="flex flex-col items-center gap-2 xs:flex-row sm:gap-4">
              <span className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>Payment Methods:</span>
              <div className="flex flex-wrap justify-center gap-1 sm:gap-2">
                {payments.map(({ icon, label }) => (
                  <div key={label} className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 border rounded ${theme === 'dark'
                    ? 'bg-gray-800 border-gray-700'
                    : 'bg-white border-gray-300'
                    }`}>
                    <FontAwesomeIcon icon={icon} className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`} />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <span className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>Verified by:</span>
              <div className={`flex items-center gap-1 text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>
                <FontAwesomeIcon icon={faCertificate} className={theme === 'dark' ? 'text-amber-400' : 'text-amber-600'} />
                <span>SSL Secure</span>
              </div>
              <div className={`flex items-center gap-1 text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>
                <FontAwesomeIcon icon={faShield} className={theme === 'dark' ? 'text-green-400' : 'text-green-600'} />
                <span>Verified</span>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      {/* Bottom Bar - FIXED for mobile */}
      <div className={`border-t ${themeStyles.border} ${themeStyles.surface} relative z-10`}>
        <div className="px-3 py-3 mx-auto sm:px-4 sm:py-4 max-w-7xl">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:text-left">
            {/* Copyright - Mobile: bottom, Desktop: left */}
            <div className={`text-[10px] sm:text-xs ${themeStyles.text.secondary} order-2 sm:order-1 text-center sm:text-left w-full sm:w-auto`}>
              © {year} Oikkoraglobal. All rights reserved.
            </div>

            {/* Right section - Mobile: top, Desktop: right */}
            <div className="flex flex-wrap items-center justify-center order-1 w-full gap-3 sm:gap-6 sm:order-2 sm:w-auto">
              {/* Links */}
              <div className="flex gap-3 sm:gap-4">
                <button onClick={() => setShowTerms(true)} className={`text-[10px] sm:text-xs whitespace-nowrap hover:underline ${themeStyles.text.link}`}>
                  Terms
                </button>
                <button onClick={() => setShowPrivacy(true)} className={`text-[10px] sm:text-xs whitespace-nowrap hover:underline ${themeStyles.text.link}`}>
                  Privacy
                </button>
                <button onClick={() => setShowFAQ(true)} className={`text-[10px] sm:text-xs whitespace-nowrap hover:underline ${themeStyles.text.link}`}>
                  Help
                </button>
              </div>

              {/* Developer Credit */}
              <div className={`inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 border rounded-full ${theme === 'dark'
                ? 'bg-gray-800 border-gray-700'
                : 'bg-gray-50 border-gray-200'
                }`}>
                <div className="flex items-center gap-1">
                  <FontAwesomeIcon icon={faCode} className={`text-[8px] sm:text-xs ${theme === 'dark' ? 'text-amber-400' : 'text-amber-600'
                    }`} />
                  <span className={`text-[8px] sm:text-[10px] ${themeStyles.text.secondary}`}>by</span>
                  <a
                    href="https://www.tikaderit.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-[8px] sm:text-[10px] font-bold hover:underline ${theme === 'dark' ? 'text-gray-300 hover:text-amber-400' : 'text-gray-700 hover:text-amber-600'
                      }`}
                  >
                    Tikader Technology And Solution Ltd.
                  </a>
                </div>
              </div>

              {/* Back to top */}
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className={`flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full transition-colors ${theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-gray-400'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                aria-label="Back to top"
              >
                <FontAwesomeIcon icon={faArrowUp} className="w-2 h-2 sm:w-3 sm:h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile bottom navigation spacer - ONLY show when mobile nav is present */}
      <div className="block h-16 md:hidden" />

      {/* Modals */}
      {showPrivacy && <PrivacyPolicyModal onClose={() => setShowPrivacy(false)} />}
      <FAQModal open={showFAQ} onClose={() => setShowFAQ(false)} />
      <ReturnsModal open={showReturns} onClose={() => setShowReturns(false)} />
      <SizeGuideModal open={showSize} onClose={() => setShowSize(false)} />
      <CareersModal open={showCareers} onClose={() => setShowCareers(false)} />
      <TermsModal open={showTerms} onClose={() => setShowTerms(false)} />
      <SellerModal open={showSeller} onClose={() => setShowSeller(false)} />

      {/* Newsletter Success Toast */}
      <AnimatePresence>
        {subscribed && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed z-50 px-3 py-2 text-white bg-green-600 rounded-lg shadow-lg sm:px-4 bottom-4 right-4 sm:rounded-xl"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
              <FontAwesomeIcon icon={faCheckCircle} />
              <span>Thanks for subscribing!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
};

export default Footer;