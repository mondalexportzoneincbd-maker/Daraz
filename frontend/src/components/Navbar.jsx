// components/OikkoraNavbar.jsx
import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { SellerContext } from "../context/SellerContext";
import SellerRegistrationModal from "./SellerRegistrationModal";
import {
  IoSearch,
  IoCartOutline,
  IoHeartOutline,
  IoPersonOutline,
  IoMenu,
  IoClose,
  IoChevronDown,
  IoLocationOutline,
  IoCallOutline,
  IoMailOutline,
  IoTimeOutline,
  IoStorefrontOutline,
  IoBagHandleOutline,
  IoBarChartOutline,
  IoRocketOutline,
  IoDocumentTextOutline,
  IoHelpBuoyOutline,
  IoCheckmarkCircleOutline,
  IoArrowForwardOutline,
  IoCloudUploadOutline,
  IoDocumentAttachOutline,
  IoShieldCheckmarkOutline,
  IoTimeOutline as IoTimeOutline2,
  IoHomeOutline,
  IoGridOutline,
  IoArrowBack,
  IoNotificationsOutline
} from "react-icons/io5";
import {
  BsTruck,
  BsShieldCheck,
  BsGift,
  BsPercent,
  BsBoxSeam,
  BsGraphUp,
  BsPeople,
  BsCashStack,
  BsShop,
  BsMegaphone,
  BsBook,
  BsStars,
  BsFileEarmarkText,
  BsBuilding,
  BsPersonBadge,
  BsClockHistory,
  BsCheckCircle,
  BsXCircle,
  BsChevronRight,
  BsRulers
} from "react-icons/bs";
import { MdKeyboardArrowDown, MdVerified, MdStorefront } from "react-icons/md";
import { FaUserCircle, FaStore, FaRegHandshake, FaRegFilePdf, FaRegImage } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import DeliverToSelector from "./DeliverToSelector";
import UserBadges from "./UserBadges";

// Seller Status Badge Component - Responsive
const SellerStatusBadge = ({ status, isMobile = false }) => {
  const statusConfig = {
    pending: {
      icon: BsClockHistory,
      text: "Pending Verification",
      mobileText: "Pending",
      color: "text-yellow-600",
      bg: "bg-yellow-100",
      darkBg: "bg-yellow-900/30",
      darkColor: "text-yellow-400"
    },
    approved: {
      icon: BsCheckCircle,
      text: "Verified Seller",
      mobileText: "Verified",
      color: "text-green-600",
      bg: "bg-green-100",
      darkBg: "bg-green-900/30",
      darkColor: "text-green-400"
    },
    active: {
      icon: BsCheckCircle,
      text: "Active Seller",
      mobileText: "Active",
      color: "text-green-600",
      bg: "bg-green-100",
      darkBg: "bg-green-900/30",
      darkColor: "text-green-400"
    },
    rejected: {
      icon: BsXCircle,
      text: "Verification Failed",
      mobileText: "Failed",
      color: "text-red-600",
      bg: "bg-red-100",
      darkBg: "bg-red-900/30",
      darkColor: "text-red-400"
    },
    inactive: {
      icon: BsXCircle,
      text: "Seller Deactivated",
      mobileText: "Deactivated",
      color: "text-orange-600",
      bg: "bg-orange-100",
      darkBg: "bg-orange-900/30",
      darkColor: "text-orange-400"
    },
    removed: {
      icon: BsXCircle,
      text: "Seller Removed",
      mobileText: "Removed",
      color: "text-gray-700",
      bg: "bg-gray-200",
      darkBg: "bg-gray-800",
      darkColor: "text-gray-300"
    }
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={`inline-flex items-center gap-1 px-1.5 md:px-2 py-0.5 md:py-1 text-[10px] md:text-xs rounded-full ${config.bg} ${config.color}`}>
      <config.icon size={isMobile ? 10 : 12} />
      {isMobile ? config.mobileText : config.text}
    </span>
  );
};

// Mobile Menu Component - Enhanced with responsive design
const MobileMenu = ({ isOpen, onClose, categories, user, sellerStatus, sellerInfo, sellerDeletedBySelf, sellerStatusLoaded, onBecomeSeller, theme, logout }) => {
  const hasSellerAccessStatus = sellerStatus === 'approved' || sellerStatus === 'active';
  const rejectionReason = sellerInfo?.rejectionReason?.trim();
  const [expandedCategory, setExpandedCategory] = useState(null);

  if (!isOpen) return null;

  const toggleCategory = (index) => {
    setExpandedCategory(expandedCategory === index ? null : index);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 md:hidden"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Sidebar */}
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className={`absolute top-0 bottom-0 left-0 w-[85%] max-w-[360px] overflow-y-auto ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'
            } shadow-xl`}
        >
          <div className="pb-20">
            {/* Header with Gradient */}
            <div className="sticky top-0 z-10 p-4 bg-gradient-to-r from-orange-500 to-orange-600">
              <div className="flex items-center justify-between">
                <Link to="/" onClick={onClose} className="flex items-center">
                  <img
                    src="/image/Oikkora.png"
                    alt="Oikkora"
                    className="w-auto h-8 bg-orange-600"
                  />
                </Link>
                <button
                  onClick={onClose}
                  className="p-2 transition-colors rounded-lg bg-white/20 hover:bg-white/30"
                  aria-label="Close menu"
                >
                  <IoClose size={20} className="text-white" />
                </button>
              </div>
            </div>

            {/* User Info Section - Responsive */}
            {user ? (
              <div className={`p-4 border-b ${theme === 'dark' ? 'border-gray-800' : 'border-gray-100'}`}>
                <Link to="/my-account/profile" onClick={onClose} className="flex items-center gap-3">
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="object-cover w-12 h-12 border-2 border-orange-500 rounded-full"
                    />
                  ) : (
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold border-2 border-orange-500 ${theme === 'dark' ? 'bg-gray-700 text-white' : 'bg-orange-100 text-orange-600'
                      }`}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {user.name}
                    </p>
                    <p className={`text-xs truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {user.email}
                    </p>
                    {user?.badges?.length > 0 && (
                      <UserBadges badges={user.badges} compact className="mt-1.5" />
                    )}
                    {sellerStatus && (
                      <div className="mt-1.5">
                        <SellerStatusBadge status={sellerStatus} isMobile={true} />
                      </div>
                    )}
                  </div>
                  <BsChevronRight className={`flex-shrink-0 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
                </Link>
              </div>
            ) : (
              <div className={`p-4 border-b ${theme === 'dark' ? 'border-gray-800 bg-gray-800/50' : 'border-gray-100 bg-orange-50'}`}>
                <p className={`mb-3 text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Welcome to Oikkoraglobal! Sign in for better experience
                </p>
                <div className="flex gap-2">
                  <Link
                    to="/auth/sign-in"
                    onClick={onClose}
                    className="flex-1 py-2.5 text-xs font-medium text-center text-white bg-orange-500 rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/auth/sign-up"
                    onClick={onClose}
                    className="flex-1 py-2.5 text-xs font-medium text-center text-orange-600 bg-white border border-orange-500 rounded-lg hover:bg-orange-50 transition-colors"
                  >
                    Register
                  </Link>
                </div>
              </div>
            )}

            {/* Seller Section - Responsive */}
            <div className="p-4 border-b border-gray-100">
              {!sellerStatusLoaded && user ? (
                <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Loading seller status...</p>
                </div>
              ) : hasSellerAccessStatus ? (
                <Link
                  to="/seller/dashboard"
                  onClick={onClose}
                  className="flex items-center justify-between p-3 text-white rounded-xl bg-gradient-to-r from-orange-500 to-orange-600"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/20">
                      <FaStore size={18} />
                    </div>
                    <div>
                      <span className="block text-sm font-semibold">Seller Dashboard</span>
                      <span className="text-xs text-white/80">Manage your store</span>
                    </div>
                  </div>
                  <IoArrowForwardOutline size={16} />
                </Link>
              ) : sellerStatus === 'pending' ? (
                <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-yellow-900/20' : 'bg-yellow-50'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-yellow-900/30' : 'bg-yellow-100'}`}>
                      <BsClockHistory className={`text-lg ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`} />
                    </div>
                    <div>
                      <span className={`font-semibold text-sm ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-700'}`}>
                        Verification Pending
                      </span>
                    </div>
                  </div>
                  <p className={`text-xs ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-600'}`}>
                    Your documents are being reviewed. We'll notify you within 1-2 business days.
                  </p>
                </div>
                ) : sellerStatus === 'rejected' ? (
                <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-red-900/20' : 'bg-red-50'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-red-900/30' : 'bg-red-100'}`}>
                      <BsXCircle className={`text-lg ${theme === 'dark' ? 'text-red-300' : 'text-red-600'}`} />
                    </div>
                    <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                      Sorry, you have been rejected : If there any mistake, please contact administration.
                    </span>
                  </div>
                  {rejectionReason && (
                    <p className={`text-xs ${theme === 'dark' ? 'text-red-200' : 'text-red-600'}`}>
                      <span className="font-semibold">Reason:</span> {rejectionReason}
                    </p>
                  )}
                </div>
              ) : sellerStatus === 'removed' ? (
                <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    Seller role removed
                  </p>
                  <p className={`mt-1 text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Your seller role is removed.
                  </p>
                </div>
              ) : sellerStatus === 'inactive' ? (
                <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-orange-900/20' : 'bg-orange-50'}`}>
                  <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-orange-300' : 'text-orange-700'}`}>
                    Seller role deactivated
                  </p>
                  <p className={`mt-1 text-xs ${theme === 'dark' ? 'text-orange-300' : 'text-orange-600'}`}>
                    Your seller role is deactivated. Please contact administration.
                  </p>
                </div>
              ) : sellerDeletedBySelf ? (
                <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-red-900/20' : 'bg-red-50'}`}>
                  <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                    Seller account deleted
                  </p>
                  <p className={`mt-1 text-xs ${theme === 'dark' ? 'text-red-200' : 'text-red-600'}`}>
                    You have deleted your own seller account. Want to become seller again? Please contact administration.
                  </p>
                </div>
              ) : (
                <div className="p-3 text-white rounded-xl bg-gradient-to-r from-orange-500 to-orange-600">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-2 rounded-lg bg-white/20">
                      <FaStore size={18} />
                    </div>
                    <div>
                      <span className="text-sm font-bold">Sell on Oikkora</span>
                    </div>
                  </div>
                  <p className="mb-3 text-xs text-white/90">
                    Reach millions of customers and grow your business
                  </p>
                  <button
                    onClick={() => {
                      onClose();
                      onBecomeSeller();
                    }}
                    className="w-full py-2.5 text-xs font-semibold text-orange-600 bg-white rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Apply to Become a Seller
                  </button>
                </div>
              )}
            </div>

            {/* My Account Section - Responsive */}
            <div className="p-4 border-b border-gray-100">
              <h3 className={`mb-2 text-xs font-semibold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                My Account
              </h3>
              <div className="space-y-1">
                <Link
                  to="/my-account/profile"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <IoPersonOutline size={18} />
                  <span>Profile</span>
                </Link>
                <Link
                  to="/orders"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <IoBagHandleOutline size={18} />
                  <span>My Orders</span>
                </Link>
                <Link
                  to="/my-account/wishlist"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <IoHeartOutline size={18} />
                  <span>Wishlist</span>
                </Link>
                <Link
                  to="/my-account/wallet"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <BsCashStack size={18} />
                  <span>Store Wallet</span>
                </Link>
                <Link
                  to="/voucher"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <BsPercent size={18} />
                  <span>Vouchers</span>
                </Link>

                <Link
                  to="/rules-and-regulations/all"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <BsRulers size={18} />
                  <span>Rules & Regulations</span>
                </Link>
                <Link
                  to="/my-account/membership"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <IoChevronDown size={18} />
                  <span>Premium Membership</span>
                </Link>
                <Link
                  to="/sellers"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <BsShop size={18} />
                  <span>Search Sellers</span>
                </Link>
              </div>
            </div>

            {/* Categories Section - Responsive with accordion */}
            <div className="p-4 border-b border-gray-100">
              <h3 className={`mb-2 text-xs font-semibold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                Shop by Category
              </h3>
              <div className="space-y-1">
                {categories.map((category, index) => (
                  <div key={index} className="overflow-hidden">
                    <button
                      onClick={() => toggleCategory(index)}
                      className={`flex items-center justify-between w-full p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{category.icon}</span>
                        <span>{category.name}</span>
                      </div>
                      <MdKeyboardArrowDown
                        size={18}
                        className={`transition-transform ${expandedCategory === index ? 'rotate-180' : ''}`}
                      />
                    </button>

                    <AnimatePresence>
                      {expandedCategory === index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-2 pl-10 pr-3 space-y-1">
                            {category.subcategories.map((sub, idx) => (
                              <Link
                                key={idx}
                                to={`/category/${category.name.toLowerCase()}/${sub.toLowerCase().replace(/\s+/g, '-')}`}
                                onClick={onClose}
                                className={`block py-1.5 text-xs ${theme === 'dark' ? 'text-gray-400 hover:text-orange-400' : 'text-gray-600 hover:text-orange-600'
                                  }`}
                              >
                                {sub}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>

            {/* Help & Settings - Responsive */}
            <div className="p-4">
              <h3 className={`mb-2 text-xs font-semibold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                Help & Settings
              </h3>
              <div className="space-y-1">
                <Link
                  to="/help/help-center"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <IoHelpBuoyOutline size={18} />
                  <span>Help Center</span>
                </Link>
                <Link
                  to="/download/app"
                  onClick={onClose}
                  className={`flex items-center gap-3 p-2.5 rounded-lg text-sm ${theme === 'dark' ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-orange-50 text-gray-700'
                    }`}
                >
                  <IoCloudUploadOutline size={18} />
                  <span>Download App</span>
                </Link>

                {/* Language Selector - Responsive */}
                <div className="p-2.5">
                  <select className={`w-full p-2 text-sm border rounded-lg ${theme === 'dark'
                    ? 'bg-gray-800 border-gray-700 text-gray-300'
                    : 'bg-white border-gray-200 text-gray-700'
                    }`}>
                    <option>English</option>
                    <option>বাংলা</option>
                  </select>
                </div>

                {user && (
                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="flex items-center gap-3 w-full p-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50"
                  >
                    <IoClose size={18} />
                    <span>Logout</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Mobile Search Overlay Component - Enhanced
const MobileSearchOverlay = ({ isOpen, onClose, search, setSearch, onSearchSubmit, theme }) => {
  const [suggestions, setSuggestions] = useState([]);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const popularSearches = [
    "Smartphones", "Laptops", "T-shirts", "Shoes", "Watches",
    "Headphones", "Makeup", "Bags", "Home Decor", "Toys"
  ];

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (value.length > 0) {
      const filtered = popularSearches.filter(item =>
        item.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5));
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearch(suggestion);
    onSearchSubmit({ preventDefault: () => { } });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed inset-0 z-50 md:hidden"
      >
        <div className={`absolute inset-0 ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}>
          {/* Header */}
          <div className="flex items-center gap-2 p-3 border-b border-gray-200">
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100"
              aria-label="Go back"
            >
              <IoArrowBack size={24} />
            </button>
            <form onSubmit={onSearchSubmit} className="flex flex-1">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search in Oikkora"
                value={search}
                onChange={handleSearchChange}
                className={`flex-1 px-4 py-2.5 text-sm border rounded-l-lg focus:outline-none focus:border-orange-500 ${theme === 'dark'
                  ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 text-white bg-orange-500 rounded-r-lg"
                aria-label="Search"
              >
                <IoSearch size={20} />
              </button>
            </form>
          </div>

          {/* Suggestions - Responsive */}
          <div className="p-4">
            {suggestions.length > 0 ? (
              <div className="space-y-2">
                <p className={`text-xs font-medium uppercase ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                  Suggestions
                </p>
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="flex items-center w-full gap-3 p-3 rounded-lg hover:bg-gray-100"
                  >
                    <IoSearch size={16} className="text-gray-400" />
                    <span className="text-sm">{suggestion}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div>
                <p className={`text-xs font-medium uppercase mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                  Popular Searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((term, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(term)}
                      className={`px-3 py-1.5 text-xs rounded-full border ${theme === 'dark'
                        ? 'border-gray-700 text-gray-300 hover:bg-gray-800'
                        : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// Main Navbar Component
const DarazNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    search,
    setSearch,
    user,
    logout,
    cartCount = 0,
    wishlistCount = 0,
    theme = 'light',
    categories: dynamicCategories = [],
    notifications = [],
    unreadNotifications = 0,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    fetchNotifications,
    setSelectedLocation
  } = useContext(ShopContext);

  const {
    sellerStatus,
    sellerInfo,
    sellerDeletedBySelf,
    sellerStatusLoaded,
    openSellerModal,
    showSellerModal
  } = useContext(SellerContext);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [sellerDropdownOpen, setSellerDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const sellerRejectionReason = sellerInfo?.rejectionReason?.trim();

  const dropdownRef = useRef(null);
  const categoryRef = useRef(null);
  const sellerRef = useRef(null);
  const searchRef = useRef(null);
  const notificationRef = useRef(null);

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Categories for dropdown
  const categories = dynamicCategories.length
    ? dynamicCategories.map((category) => ({
      name: category.name,
      icon: category.icon || '',
      subcategories: (category.subcategories || []).map((sub) => sub.name)
    }))
    : [
      { name: "Electronics", icon: "📱", subcategories: ["Mobiles", "Laptops", "Cameras", "Audio", "Accessories"] },
      { name: "Fashion", icon: "👕", subcategories: ["Men's Clothing", "Women's Clothing", "Kids", "Shoes", "Accessories"] },
      { name: "Home & Living", icon: "🏠", subcategories: ["Furniture", "Decor", "Kitchen", "Bedding", "Storage"] },
      { name: "Beauty & Health", icon: "💄", subcategories: ["Skincare", "Makeup", "Hair Care", "Personal Care", "Fragrances"] },
      { name: "Sports & Outdoor", icon: "⚽", subcategories: ["Fitness", "Camping", "Cycling", "Sports Gear", "Outdoor Recreation"] },
      { name: "Toys & Games", icon: "🎮", subcategories: ["Toys", "Video Games", "Board Games", "Educational", "Outdoor Play"] },
      { name: "Groceries", icon: "🛒", subcategories: ["Food & Beverages", "Household Supplies", "Pet Supplies", "Baby Products"] },
      { name: "Automotive", icon: "🚗", subcategories: ["Car Accessories", "Motorcycle", "Tools", "Maintenance"] }
    ];

  // Popular search suggestions
  const popularSearches = [
    "Smartphones", "Laptops", "T-shirts", "Shoes", "Watches",
    "Headphones", "Makeup", "Bags", "Home Decor", "Toys"
  ];

  // Close dropdowns on route change
  useEffect(() => {
    setDropdownOpen(false);
    setCategoryDropdownOpen(false);
    setSellerDropdownOpen(false);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setNotificationOpen(false);
  }, [location]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setCategoryDropdownOpen(false);
      }
      if (sellerRef.current && !sellerRef.current.contains(e.target)) {
        setSellerDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (notificationOpen && fetchNotifications) {
      fetchNotifications();
    }
  }, [notificationOpen, fetchNotifications]);

  // Handle search with suggestions
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (value.length > 0) {
      const filtered = popularSearches.filter(item =>
        item.toLowerCase().includes(value.toLowerCase())
      );
      setSearchSuggestions(filtered.slice(0, 5));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/boutique?search=${encodeURIComponent(search.trim())}`);
      setShowSuggestions(false);
      setMobileSearchOpen(false);
      setNotificationOpen(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearch(suggestion);
    navigate(`/boutique?search=${encodeURIComponent(suggestion)}`);
    setShowSuggestions(false);
    setMobileSearchOpen(false);
    setNotificationOpen(false);
  };

  const handleBecomeSeller = () => {
    // Check if user exists and has an ID
    if (!user || !user._id) {
      navigate('/auth/sign-in?redirect=seller');
      return;
    }

    // User exists, try to open modal
    if (openSellerModal) {
      openSellerModal();
      // Close any open dropdowns
      setDropdownOpen(false);
      setSellerDropdownOpen(false);
      setMobileMenuOpen(false);
    } else {
      console.error('🔴 openSellerModal is not available');
      // Fallback - alert for debugging
      alert('Seller modal function not available. Check console for details.');
    }
  };

  // Theme classes
  const themeClasses = {
    dark: {
      bg: 'bg-gray-900',
      text: 'text-white',
      textSecondary: 'text-gray-300',
      border: 'border-gray-700',
      hover: 'hover:bg-gray-800',
      dropdown: 'bg-gray-800 border-gray-700',
      input: 'bg-gray-800 border-gray-700 text-white placeholder-gray-400'
    },
    light: {
      bg: 'bg-white',
      text: 'text-gray-900',
      textSecondary: 'text-gray-600',
      border: 'border-gray-200',
      hover: 'hover:bg-gray-100',
      dropdown: 'bg-white border-gray-200',
      input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
    }
  };

  const currentTheme = themeClasses[theme];
  const hasSellerAccessStatus = sellerStatus === 'approved' || sellerStatus === 'active';
  const isSellerStatusLoading = Boolean(user?._id) && !sellerStatusLoaded;
  return (
    <>
      {/* Top Bar - Hidden on Mobile, Visible on Tablet/Desktop */}
      <div className="bg-gradient-to-r bg-yellow-400 text-black text-[10px] md:text-xs py-1 hidden md:block">
        <div className="container flex items-center justify-between px-4 mx-auto">
          <div className="flex items-center space-x-2 md:space-x-4">
            <div className="flex items-center gap-1">
              <IoLocationOutline size={12} className="hidden sm:block" />
              <DeliverToSelector onLocationChange={setSelectedLocation} />
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <span className="flex items-center gap-1">
                <BsTruck size={10} className="hidden sm:block" />
                <span className="hidden sm:inline">Free Shipping</span>
                <span className="sm:hidden">Free</span>
              </span>
              <span className="flex items-center gap-1">
                <BsShieldCheck size={10} className="hidden sm:block" />
                <span className="hidden sm:inline">100% Authentic</span>
                <span className="sm:hidden">100%</span>
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
            <Link to="/help/help-center" className="hover:underline whitespace-nowrap">Help</Link>

            {/* Seller Status or Become Seller Button - Responsive */}
            {isSellerStatusLoading ? (
              <div className="px-2 md:px-3 py-0.5 md:py-1 text-xs font-semibold text-gray-500 bg-gray-200 rounded-full">
                Loading...
              </div>
            ) : hasSellerAccessStatus ? (
              <Link to="/seller/dashboard" className="flex items-center gap-1 px-2 md:px-3 py-0.5 md:py-1 text-xs font-semibold text-orange-600 bg-white rounded-full hover:bg-gray-100">
                <FaStore size={12} />
                <span className="hidden sm:inline">Seller Dashboard</span>
                <span className="sm:hidden">Dashboard</span>
              </Link>
            ) : sellerStatus === 'pending' ? (
              <div className="flex items-center gap-1 px-2 md:px-3 py-0.5 md:py-1 text-xs text-yellow-600 bg-yellow-100 rounded-full">
                <BsClockHistory size={12} />
                <span className="hidden sm:inline">Verification Pending</span>
                <span className="sm:hidden">Pending</span>
              </div>
              ) : sellerStatus === 'rejected' ? (
              <div
                title={sellerRejectionReason ? `Reason: ${sellerRejectionReason}` : 'Seller application rejected'}
                className="flex items-center gap-1 px-2 md:px-3 py-0.5 md:py-1 text-xs text-red-700 bg-red-100 rounded-full"
              >
                <BsXCircle size={12} />
                <span className="hidden sm:inline">Seller Application Rejected</span>
                <span className="sm:hidden">Rejected</span>
              </div>
            ) : sellerStatus === 'removed' ? (
              <div className="flex items-center gap-1 px-2 md:px-3 py-0.5 md:py-1 text-xs text-gray-700 bg-gray-200 rounded-full">
                <BsXCircle size={12} />
                <span className="hidden sm:inline">Seller Role Removed</span>
                <span className="sm:hidden">Removed</span>
              </div>
            ) : sellerStatus === 'inactive' ? (
              <div className="flex items-center gap-1 px-2 md:px-3 py-0.5 md:py-1 text-xs text-orange-700 bg-orange-100 rounded-full">
                <BsXCircle size={12} />
                <span className="hidden sm:inline">Seller Role Deactivated</span>
                <span className="sm:hidden">Deactivated</span>
              </div>
            ) : sellerDeletedBySelf ? (
              <button
                type="button"
                disabled
                title="You are unable to become a seller again after deleting your seller account. Please contact administration."
                className="flex items-center gap-1 px-2 md:px-3 py-0.5 md:py-1 text-xs font-semibold text-white bg-gray-400 rounded-full cursor-not-allowed whitespace-nowrap"
              >
                <IoStorefrontOutline size={12} />
                <span className="hidden sm:inline">Unable to Become a Seller</span>
                <span className="sm:hidden">Unable</span>
              </button>
            ) : (
              <button
                onClick={handleBecomeSeller}
                className="flex items-center gap-1 px-2 md:px-3 py-0.5 md:py-1 text-xs font-semibold text-white bg-orange-500 rounded-full hover:bg-orange-600 whitespace-nowrap"
              >
                <IoStorefrontOutline size={12} />
                <span className="hidden sm:inline">Become a Seller</span>
                <span className="sm:hidden">Sell</span>
              </button>
            )}

            <Link to="/download/app" className="hover:underline whitespace-nowrap">App</Link>
            <Link to="/rules-and-regulations/all" className="hover:underline whitespace-nowrap">Rules & Regulations</Link>
            <select className="text-[10px] md:text-xs bg-transparent border-none cursor-pointer focus:outline-none">
              <option className="text-gray-800">EN</option>
              <option className="text-gray-800">বাং</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className={`sticky top-0 z-50 ${currentTheme.bg} transition-all duration-300 ${scrolled ? "shadow-md" : ""
        }`}>
        <div className="container px-2 mx-auto sm:px-4">
          {/* Main Row */}
          <div className="flex items-center gap-1 py-2 sm:gap-2 md:gap-4 md:py-3">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className={`p-1.5 sm:p-2 rounded-lg md:hidden ${currentTheme.hover}`}
              aria-label="Menu"
            >
              <IoMenu size={20} className={currentTheme.text} />
            </button>

            {/* Logo - Responsive */}
            <Link to="/" className="flex-shrink-0">
              <div className="flex items-center flex-shrink-0">
                <img
                  src="/image/Oikkora.png"
                  alt="Oikkora"
                  className="h-8 xs:h-9 sm:h-10 md:h-11 lg:h-12 xl:h-14 w-auto max-w-[120px] xs:max-w-[130px] sm:max-w-[140px] md:max-w-[150px] lg:max-w-[160px] xl:max-w-[180px] object-contain"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='60' viewBox='0 0 180 60'%3E%3Crect width='180' height='60' fill='%23f97316' rx='8'/%3E%3Ctext x='20' y='38' font-family='Arial' font-size='20' fill='white' font-weight='bold'%3EOIKKORA%3C/text%3E%3C/svg%3E";
                  }}
                />
              </div>
            </Link>

            {/* Category Dropdown - Desktop/Tablet */}
            <div className="relative hidden md:block" ref={categoryRef}>
              <button
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                className={`flex items-center gap-1 lg:gap-2 px-2 lg:px-4 py-1.5 lg:py-2.5 rounded-lg transition-colors text-sm lg:text-base ${categoryDropdownOpen
                  ? "bg-orange-50 text-orange-600"
                  : `${currentTheme.hover} ${currentTheme.textSecondary}`
                  }`}
              >
                <IoMenu size={16} className="lg:size-5" />
                <span className="hidden font-medium lg:inline">Categories</span>
                <span className="font-medium lg:hidden">Shop</span>
                <IoChevronDown size={12} className={`lg:size-4 transition-transform ${categoryDropdownOpen ? "rotate-180" : ""
                  }`} />
              </button>

              {/* Categories Mega Menu - Responsive */}
              {categoryDropdownOpen && (
                <div className={`absolute top-full left-0 mt-1 w-[500px] lg:w-[700px] xl:w-[900px] shadow-xl rounded-lg border z-50 grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-4 p-3 lg:p-4 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}>
                  {categories.map((category, index) => (
                    <div key={index} className="group">
                      <Link
                        to={`/category/${category.name.toLowerCase()}`}
                        className="flex items-center gap-2 px-2 lg:px-3 py-1.5 lg:py-2 rounded-lg hover:bg-orange-50 hover:text-orange-600"
                        onClick={() => setCategoryDropdownOpen(false)}
                      >
                        <span className="text-base lg:text-xl">{category.icon}</span>
                        <span className={`text-xs lg:text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          }`}>{category.name}</span>
                      </Link>
                      <div className="mt-1 space-y-0.5 lg:space-y-1 pl-8 lg:pl-9">
                        {category.subcategories.slice(0, 3).map((sub, idx) => (
                          <Link
                            key={idx}
                            to={`/category/${category.name.toLowerCase()}/${sub.toLowerCase().replace(/\s+/g, '-')}`}
                            className={`block text-[10px] lg:text-xs hover:text-orange-600 hover:underline truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}
                            onClick={() => setCategoryDropdownOpen(false)}
                          >
                            {sub}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Search Bar - Desktop/Tablet */}
            <div className="relative flex-1 hidden max-w-3xl md:block">
              <form onSubmit={handleSearchSubmit} className="flex">
                <div className="relative flex-1">
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search in Oikkora"
                    value={search}
                    onChange={handleSearchChange}
                    onFocus={() => setShowSuggestions(search.length > 0)}
                    className={`w-full px-3 lg:px-4 py-1.5 lg:py-2.5 text-sm border rounded-l-lg focus:outline-none focus:border-orange-500 ${theme === 'dark'
                      ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                      }`}
                  />

                  {/* Search Suggestions - Responsive */}
                  {showSuggestions && searchSuggestions.length > 0 && (
                    <div className={`absolute left-0 right-0 z-50 border rounded-b-lg shadow-lg top-full max-h-60 overflow-y-auto ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                      }`}>
                      {searchSuggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleSuggestionClick(suggestion)}
                          className={`flex items-center w-full gap-2 px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm text-left hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                        >
                          <IoSearch size={12} className="text-gray-400" />
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  className="bg-orange-500 text-white px-3 lg:px-6 py-1.5 lg:py-2.5 rounded-r-lg hover:bg-orange-600 transition-colors flex items-center gap-1 lg:gap-2"
                  aria-label="Search"
                >
                  <IoSearch size={14} className="lg:size-5" />
                  <span className="hidden lg:inline">Search</span>
                </button>
              </form>
            </div>

            {/* Mobile Search Trigger - Visible only on mobile */}
            <button
              onClick={() => setMobileSearchOpen(true)}
              className="flex-1 flex items-center gap-2 px-3 py-1.5 mx-1 text-xs text-left text-gray-500 bg-gray-100 rounded-lg md:hidden"
              aria-label="Open search"
            >
              <IoSearch size={16} className="text-gray-400" />
              <span className="flex-1 truncate">Search in Oikkora</span>
            </button>

            {/* Right Icons - Responsive */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Seller Center - Desktop/Tablet */}
              <div className="relative hidden md:block" ref={sellerRef}>
                <button
                  onClick={() => setSellerDropdownOpen(!sellerDropdownOpen)}
                  className={`flex items-center gap-1 lg:gap-2 px-2 lg:px-3 py-1.5 lg:py-2 rounded-lg transition-colors ${sellerDropdownOpen || hasSellerAccessStatus
                    ? "bg-orange-50 text-orange-600"
                    : currentTheme.hover
                    }`}
                  aria-label="Seller menu"
                >
                  <FaStore size={16} className={`lg:size-5 ${sellerDropdownOpen || hasSellerAccessStatus ? 'text-orange-600' : currentTheme.textSecondary
                    }`} />
                  <span className={`hidden text-xs lg:text-sm font-medium lg:inline ${sellerDropdownOpen || hasSellerAccessStatus ? 'text-orange-600' : currentTheme.textSecondary
                    }`}>
                    {hasSellerAccessStatus ? "Seller" : "Sell"}
                  </span>
                  <IoChevronDown size={12} className={`hidden lg:block transition-transform ${sellerDropdownOpen ? "rotate-180" : ""
                    } ${sellerDropdownOpen || hasSellerAccessStatus ? 'text-orange-600' : currentTheme.textSecondary
                    }`} />
                </button>

                {/* Seller Dropdown - Responsive */}
                {sellerDropdownOpen && (
                  <div className={`absolute right-0 z-50 w-48 lg:w-64 py-1 lg:py-2 mt-1 border rounded-lg shadow-lg ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}>
                    {hasSellerAccessStatus ? (
                      <>
                        <div className="px-3 lg:px-4 py-1.5 lg:py-2">
                          <p className={`text-[10px] lg:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            Seller Dashboard
                          </p>
                          <p className={`text-xs lg:text-sm font-medium text-orange-600 truncate`}>
                            {sellerInfo?.businessName || "Your Store"}
                          </p>
                        </div>
                        <hr className={theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} />
                        <Link
                          to="/seller/dashboard"
                          className={`flex items-center gap-2 lg:gap-3 px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setSellerDropdownOpen(false)}
                        >
                          <BsGraphUp size={14} className="lg:size-4" />
                          Dashboard
                        </Link>
                      </>
                    ) : sellerStatus === 'pending' ? (
                      <>
                        <div className="px-3 py-2 text-center lg:px-4 lg:py-3">
                          <BsClockHistory className="mx-auto mb-2 text-2xl text-yellow-500 lg:text-3xl" />
                          <p className={`text-xs lg:text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'
                            }`}>
                            Verification Pending
                          </p>
                          <p className={`mt-1 text-[10px] lg:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                            Your documents are being reviewed.
                          </p>
                        </div>
                      </>
                      ) : sellerStatus === 'rejected' ? (
                      <div className="px-3 py-2 text-center lg:px-4 lg:py-3">
                        <BsXCircle className="mx-auto mb-2 text-2xl text-red-500 lg:text-3xl" />
                        <p className={`text-xs lg:text-sm font-medium ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                          Sorry, you have been rejected : If there any mistake, please contact administration.
                        </p>
                        {sellerRejectionReason && (
                          <p className={`mt-1 text-[10px] lg:text-xs ${theme === 'dark' ? 'text-red-200' : 'text-red-600'}`}>
                            <span className="font-semibold">Reason:</span> {sellerRejectionReason}
                          </p>
                        )}
                      </div>
                    ) : sellerStatus === 'removed' ? (
                      <div className="px-3 py-2 text-center lg:px-4 lg:py-3">
                        <BsXCircle className="mx-auto mb-2 text-2xl text-gray-500 lg:text-3xl" />
                        <p className={`text-xs lg:text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          Seller role removed
                        </p>
                        <p className={`mt-1 text-[10px] lg:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          Your seller role are removed.
                        </p>
                      </div>
                    ) : sellerStatus === 'inactive' ? (
                      <div className="px-3 py-2 text-center lg:px-4 lg:py-3">
                        <BsXCircle className="mx-auto mb-2 text-2xl text-orange-500 lg:text-3xl" />
                        <p className={`text-xs lg:text-sm font-medium ${theme === 'dark' ? 'text-orange-300' : 'text-orange-700'}`}>
                          Seller role deactivated
                        </p>
                        <p className={`mt-1 text-[10px] lg:text-xs ${theme === 'dark' ? 'text-orange-200' : 'text-orange-600'}`}>
                          Your seller role are deactivated. Please contact with administration.
                        </p>
                      </div>
                    ) : sellerDeletedBySelf ? (
                      <div className="px-3 py-2 text-center lg:px-4 lg:py-3">
                        <BsXCircle className="mx-auto mb-2 text-2xl text-red-500 lg:text-3xl" />
                        <p className={`text-xs lg:text-sm font-medium ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                          Seller account deleted
                        </p>
                        <p className={`mt-1 text-[10px] lg:text-xs ${theme === 'dark' ? 'text-red-200' : 'text-red-600'}`}>
                          You have deleted your own seller account. Want to become seller again? Please contact administration.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="px-3 lg:px-4 py-1.5 lg:py-2">
                          <p className={`text-xs lg:text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'
                            }`}>
                            Start selling today!
                          </p>
                          <p className={`text-[10px] lg:text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                            Join millions of sellers
                          </p>
                        </div>
                        <button
                          onClick={handleBecomeSeller}
                          className="flex items-center w-full gap-2 px-3 py-2 text-xs font-semibold text-white bg-orange-500 lg:gap-3 lg:px-4 lg:py-3 lg:text-sm hover:bg-orange-600"
                        >
                          <FaStore size={14} className="lg:size-4" />
                          Apply to Become a Seller
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>


              <Link
                to="/my-account/wishlist"
                className={`relative p-1.5 sm:p-2 rounded-lg ${currentTheme.hover}`}
                aria-label="Wishlist"
              >
                <IoHeartOutline size={18} className="sm:size-5 md:size-6" />
                {wishlistCount > 0 && (
                  <span className="absolute flex items-center justify-center w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-[8px] sm:text-[10px] md:text-xs text-white bg-red-500 rounded-full -top-0.5 -right-0.5 sm:-top-1 sm:-right-1">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart - Always visible */}
              <Link
                to="/my-bag"
                className={`relative p-1.5 sm:p-2 rounded-lg ${currentTheme.hover}`}
                aria-label="Cart"
              >
                <IoCartOutline size={18} className="sm:size-5 md:size-6" />
                {cartCount > 0 && (
                  <span className="absolute flex items-center justify-center w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-[8px] sm:text-[10px] md:text-xs text-white bg-orange-500 rounded-full -top-0.5 -right-0.5 sm:-top-1 sm:-right-1">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>

              {/* Notifications - Responsive */}
              {user && (
                <div className="relative" ref={notificationRef}>
                  <button
                    onClick={() => setNotificationOpen((prev) => !prev)}
                    className={`relative p-1.5 sm:p-2 rounded-lg ${currentTheme.hover}`}
                    aria-label="Notifications"
                  >
                    <IoNotificationsOutline size={18} className="sm:size-5 md:size-6" />
                    {unreadNotifications > 0 && (
                      <span className="absolute flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] text-white bg-red-500 rounded-full -top-1 -right-1">
                        {unreadNotifications > 9 ? '9+' : unreadNotifications}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown - Responsive */}
                  {notificationOpen && (
                    <div className={`absolute right-0 z-50 w-80 max-w-[90vw] mt-2 border rounded-xl shadow-lg ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                      }`}>
                      <div className="flex items-center justify-between p-3 border-b border-gray-200/60">
                        <h4 className={`text-sm font-semibold ${currentTheme.text}`}>Notifications</h4>
                        <button
                          type="button"
                          onClick={markAllNotificationsAsRead}
                          className="text-xs font-medium text-orange-600 hover:underline"
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="overflow-y-auto max-h-80">
                        {notifications.length === 0 ? (
                          <p className="p-4 text-sm text-gray-500">No notifications yet.</p>
                        ) : (
                          notifications.slice(0, 10).map((item) => (
                            <button
                              key={item._id}
                              onClick={() => {
                                if (!item.isRead) markNotificationAsRead?.(item._id);
                                navigate(`/my-account/notifications/${item._id}`);
                                setNotificationOpen(false);
                              }}
                              className={`w-full text-left p-3 border-b border-gray-100 hover:bg-orange-50 ${!item.isRead ? 'bg-orange-50/60' : ''
                                }`}
                            >
                              <div className="flex items-start gap-3">
                                {item.metadata?.imageUrl && (
                                  <img src={item.metadata.imageUrl} alt={item.title} className="object-cover w-10 h-10 border rounded-md" />
                                )}
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-gray-800 line-clamp-1">{item.title}</p>
                                  <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{item.message}</p>
                                </div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            navigate('/my-account/notifications');
                            setNotificationOpen(false);
                          }}
                          className="w-full px-3 py-2 text-xs font-medium text-center text-orange-600 border-t border-gray-100 hover:bg-orange-50"
                        >
                          View all notifications
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* User Menu - Desktop/Tablet */}
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className={`flex items-center gap-1 lg:gap-2 p-1.5 lg:p-2 rounded-lg ${currentTheme.hover}`}
                  aria-label="Account"
                >
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="object-cover w-5 h-5 rounded-full lg:w-6 lg:h-6"
                    />
                  ) : (
                    <FaUserCircle size={18} className="lg:size-5" />
                  )}
                  <span className={`hidden text-xs font-medium lg:inline ${currentTheme.textSecondary}`}>
                    {user ? (user.name?.split(' ')[0] || 'Account') : "Account"}
                  </span>
                  {user?.badges?.length > 0 && <UserBadges badges={user.badges} compact />}
                  <IoChevronDown size={12} className={`hidden lg:block transition-transform ${dropdownOpen ? "rotate-180" : ""
                    } ${currentTheme.textSecondary}`} />
                </button>

                {/* User Dropdown - Responsive */}
                {dropdownOpen && (
                  <div className={`absolute right-0 z-50 w-40 lg:w-48 py-1 mt-1 border rounded-lg shadow-lg ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}>
                    {user ? (
                      <>
                        <Link
                          to="/my-account/profile"
                          className={`block px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Profile
                        </Link>

                        <Link
                          to="/my-orders"
                          className={`block px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setDropdownOpen(false)}
                        >
                          My Orders
                        </Link>

                        <Link
                          to="/my-account/wishlist"
                          className={`block px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Wishlist
                        </Link>
                        <Link
                          to="/my-account/wallet"
                          className={`block px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Store Wallet
                        </Link>
                        <Link
                          to="/sellers"
                          className={`block px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Search Sellers
                        </Link>
                        <Link
                          to="/my-account/membership"
                          className={`block px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Premium Membership
                        </Link>
                        {!isSellerStatusLoading && !sellerStatus && (
                          <button
                            onClick={handleBecomeSeller}
                            className={`flex items-center w-full gap-2 px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                              }`}
                          >
                            <FaStore size={12} />
                            Become a Seller
                          </button>
                        )}
                        <hr className={theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} />
                        <button
                          onClick={logout}
                          className="block w-full px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm text-left text-red-600 hover:bg-red-50"
                        >
                          Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/auth/sign-in"
                          className={`block px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Login
                        </Link>
                        <Link
                          to="/auth/sign-up"
                          className={`block px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Register
                        </Link>
                        <hr className={theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} />
                        <button
                          onClick={handleBecomeSeller}
                          className={`flex items-center w-full gap-2 px-3 lg:px-4 py-1.5 lg:py-2 text-xs lg:text-sm hover:bg-orange-50 hover:text-orange-600 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700'
                            }`}
                        >
                          <FaStore size={12} />
                          Become a Seller
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Seller Button - Only show based on seller status */}

            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        categories={categories}
        user={user}
        sellerStatus={sellerStatus}
        sellerDeletedBySelf={sellerDeletedBySelf}
        sellerInfo={sellerInfo}
        sellerStatusLoaded={sellerStatusLoaded}
        onBecomeSeller={handleBecomeSeller}
        theme={theme}
        logout={logout}
      />

      {/* Mobile Search Overlay */}
      <MobileSearchOverlay
        isOpen={mobileSearchOpen}
        onClose={() => setMobileSearchOpen(false)}
        search={search}
        setSearch={setSearch}
        onSearchSubmit={handleSearchSubmit}
        theme={theme}
      />

      {/* Bottom Navigation for Mobile - FIXED */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 border-t md:hidden ${theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
          }`}
        style={{
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.1)'
        }}
      >
        <div className="flex items-center justify-around py-1">
          <Link
            to="/"
            className="flex flex-col items-center p-1.5 min-w-[48px] min-h-[44px] justify-center"
            aria-label="Home"
          >
            <IoHomeOutline size={20} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
            <span className={`text-[10px] mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Home</span>
          </Link>

          <Link
            to="/categories"
            className="flex flex-col items-center p-1.5 min-w-[48px] min-h-[44px] justify-center"
            aria-label="Categories"
          >
            <IoGridOutline size={20} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
            <span className={`text-[10px] mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Categories</span>
          </Link>

          <button
            onClick={() => setMobileSearchOpen(true)}
            className="flex flex-col items-center p-1.5 min-w-[48px] min-h-[44px] justify-center"
            aria-label="Search"
          >
            <IoSearch size={20} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
            <span className={`text-[10px] mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Search</span>
          </button>

          <Link
            to="/my-account/wishlist"
            className="relative flex flex-col items-center p-1.5 min-w-[48px] min-h-[44px] justify-center"
            aria-label="Wishlist"
          >
            <IoHeartOutline size={20} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
            {wishlistCount > 0 && (
              <span className="absolute flex items-center justify-center w-4 h-4 text-[8px] text-white bg-red-500 rounded-full -top-0 -right-1 sm:right-0">
                {wishlistCount > 9 ? '9+' : wishlistCount}
              </span>
            )}
            <span className={`text-[10px] mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Wishlist</span>
          </Link>

          <Link
            to="/my-bag"
            className="relative flex flex-col items-center p-1.5 min-w-[48px] min-h-[44px] justify-center"
            aria-label="Cart"
          >
            <IoCartOutline size={20} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
            {cartCount > 0 && (
              <span className="absolute flex items-center justify-center w-4 h-4 text-[8px] text-white bg-orange-500 rounded-full -top-0 -right-1 sm:right-0">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
            <span className={`text-[10px] mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Cart</span>
          </Link>
        </div>
      </div>

      {/* Add padding to main content to account for fixed bottom nav on mobile */}
      <div className="h-16 md:hidden" /> {/* Spacer to prevent content from being hidden behind bottom nav */}

      {/* Seller Registration Modal */}
      <SellerRegistrationModal />
    </>
  );
};

export default DarazNavbar;