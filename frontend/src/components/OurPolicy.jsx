// components/OurPolicy.jsx
import React, { useState, useEffect, useRef, useContext } from "react";
import { ShopContext } from '../context/ShopContext';
import { motion, AnimatePresence } from "framer-motion";
import Modal from './Modal';
import {
  RefreshCw,
  Shield,
  Headphones,
  Truck,
  Clock,
  CheckCircle,
  ArrowRight,
  Heart,
  Star,
  ChevronRight,
  X,
  Users,
  Award,
  Package,
  CreditCard,
  RotateCcw,
  ThumbsUp,
  ChevronLeft
} from "lucide-react";

const policies = [
  {
    title: "Free Shipping",
    desc: "Free shipping on orders over $50",
    icon: Truck,
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    textColor: "text-blue-600 dark:text-blue-400",
    details: [
      { label: "Minimum Order", value: "Orders over $50 qualify" },
      { label: "Delivery Speed", value: "2-4 business days" },
      { label: "Tracking", value: "Real-time tracking available" },
      { label: "Coverage", value: "Nationwide shipping" }
    ]
  },
  {
    title: "7 Days Return",
    desc: "Easy returns within 7 days",
    icon: RotateCcw,
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-50 dark:bg-green-900/20",
    textColor: "text-green-600 dark:text-green-400",
    details: [
      { label: "Return Window", value: "7 days from delivery" },
      { label: "Process", value: "Online return initiation" },
      { label: "Refund", value: "Full refund to original payment" },
      { label: "Condition", value: "Items must be unused with tags" }
    ]
  },
  {
    title: "100% Authentic",
    desc: "Genuine products guaranteed",
    icon: Shield,
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-50 dark:bg-purple-900/20",
    textColor: "text-purple-600 dark:text-purple-400",
    details: [
      { label: "Guarantee", value: "100% authentic products" },
      { label: "Verification", value: "Verified suppliers only" },
      { label: "Warranty", value: "Manufacturer warranty included" },
      { label: "Quality", value: "Export-grade quality assurance" }
    ]
  },
  {
    title: "Secure Payment",
    desc: "256-bit encrypted transactions",
    icon: CreditCard,
    color: "from-orange-500 to-red-500",
    bgColor: "bg-orange-50 dark:bg-orange-900/20",
    textColor: "text-orange-600 dark:text-orange-400",
    details: [
      { label: "Encryption", value: "256-bit SSL encryption" },
      { label: "Payment Methods", value: "All major cards accepted" },
      { label: "Protection", value: "Buyer protection program" },
      { label: "Privacy", value: "Data never shared with third parties" }
    ]
  },
  {
    title: "24/7 Support",
    desc: "Round-the-clock customer service",
    icon: Headphones,
    color: "from-indigo-500 to-blue-500",
    bgColor: "bg-indigo-50 dark:bg-indigo-900/20",
    textColor: "text-indigo-600 dark:text-indigo-400",
    details: [
      { label: "Availability", value: "24/7 live chat support" },
      { label: "Response Time", value: "Under 2 minutes" },
      { label: "Channels", value: "Phone, email, and WhatsApp" },
      { label: "Team", value: "Dedicated support team" }
    ]
  },
  {
    title: "Price Match",
    desc: "Best prices guaranteed",
    icon: ThumbsUp,
    color: "from-pink-500 to-rose-500",
    bgColor: "bg-pink-50 dark:bg-pink-900/20",
    textColor: "text-pink-600 dark:text-pink-400",
    details: [
      { label: "Guarantee", value: "30-day price match guarantee" },
      { label: "Refund", value: "Refund the difference" },
      { label: "Comparison", value: "Compare with competitors" },
      { label: "Assurance", value: "No hidden fees or charges" }
    ]
  }
];

// Improved Modal Component - Fully Responsive
const PolicyModal = ({ policy, isOpen, onClose, theme }) => {
  const [isMobile, setIsMobile] = useState(false);
  const modalRef = useRef(null);

  // Check if mobile on resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    // Lock body scroll when modal is open
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      window.removeEventListener('resize', checkMobile);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !policy) return null;

  const modalThemeStyles = {
    bg: theme === 'dark' ? 'bg-gray-900' : 'bg-white',
    border: theme === 'dark' ? 'border-gray-700' : 'border-gray-200',
    overlay: theme === 'dark' ? 'bg-gray-900/80' : 'bg-black/50',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-500' : 'text-gray-500',
    },
    button: {
      primary: theme === 'dark' 
        ? 'bg-orange-600 hover:bg-orange-700 text-white' 
        : 'bg-orange-500 hover:bg-orange-600 text-white',
      close: theme === 'dark'
        ? 'bg-gray-800 hover:bg-gray-700 text-gray-400 border-gray-700'
        : 'bg-gray-100 hover:bg-gray-200 text-gray-600 border-gray-200',
    },
    detailBg: theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50',
    bullet: theme === 'dark' ? 'bg-orange-400' : 'bg-orange-500',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4"
        onClick={onClose}
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`absolute inset-0 backdrop-blur-sm ${modalThemeStyles.overlay}`}
        />

        {/* Modal Content */}
        <motion.div
          ref={modalRef}
          initial={isMobile ? { y: "100%" } : { scale: 0.9, opacity: 0, y: 0 }}
          animate={isMobile ? { y: 0 } : { scale: 1, opacity: 1, y: 0 }}
          exit={isMobile ? { y: "100%" } : { scale: 0.9, opacity: 0, y: 0 }}
          transition={{ 
            type: "spring", 
            damping: 25, 
            stiffness: 300,
            duration: isMobile ? 0.3 : 0.2
          }}
          className={`relative w-full max-w-md rounded-t-2xl sm:rounded-xl border shadow-2xl overflow-hidden ${
            isMobile ? 'max-h-[90vh]' : 'max-h-[80vh]'
          } ${modalThemeStyles.bg} ${modalThemeStyles.border}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            marginBottom: isMobile ? 0 : 'auto',
            touchAction: 'pan-y'
          }}
        >
          {/* Drag Handle for Mobile */}
          {isMobile && (
            <div className="flex justify-center pt-2 pb-1">
              <div className={`w-12 h-1.5 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'}`} />
            </div>
          )}

          {/* Header with gradient */}
          <div className={`relative p-5 sm:p-6 text-white bg-gradient-to-r ${policy.color}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <policy.icon className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold sm:text-xl">{policy.title}</h3>
                  <p className="text-xs sm:text-sm text-white/90">{policy.desc}</p>
                </div>
              </div>
              
              {/* Close Button - Positioned absolutely on mobile, relative on desktop */}
              <button
                onClick={onClose}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors hover:bg-white/20 ${
                  isMobile ? 'absolute top-4 right-4' : 'relative'
                }`}
                aria-label="Close modal"
              >
                <X size={isMobile ? 18 : 20} />
              </button>
            </div>
          </div>

          {/* Content - Scrollable */}
          <div className={`p-5 sm:p-6 overflow-y-auto ${isMobile ? 'max-h-[calc(90vh-180px)]' : 'max-h-[calc(80vh-180px)]'}`}>
            <div className="space-y-3 sm:space-y-4">
              {policy.details.map((detail, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-3 sm:p-4 rounded-lg ${modalThemeStyles.detailBg}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-1.5 h-1.5 mt-2 rounded-full ${modalThemeStyles.bullet}`} />
                    <div className="flex-1 min-w-0">
                      <span className={`block text-xs font-medium uppercase tracking-wider ${modalThemeStyles.text.muted}`}>
                        {detail.label}
                      </span>
                      <span className={`block mt-0.5 text-sm sm:text-base ${modalThemeStyles.text.primary}`}>
                        {detail.value}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Additional Info - Optional */}
            <div className={`mt-5 p-3 sm:p-4 rounded-lg text-center border ${modalThemeStyles.border}`}>
              <p className={`text-xs ${modalThemeStyles.text.secondary}`}>
                For more information, contact our support team
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 mt-5 sm:flex-row sm:mt-6">
              <button
                onClick={onClose}
                className={`flex-1 px-4 py-2.5 sm:py-3 text-sm font-medium rounded-lg transition-colors ${modalThemeStyles.button.primary}`}
              >
                Got it
              </button>
              <button
                onClick={onClose}
                className={`flex-1 px-4 py-2.5 sm:py-3 text-sm font-medium rounded-lg border transition-colors ${modalThemeStyles.button.close}`}
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const OurPolicy = () => {
  const { theme } = useContext(ShopContext);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  // Check mobile on resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const openModal = (policy) => {
    setSelectedPolicy(policy);
    setIsModalOpen(true);
  };

  // Theme-specific styles
  const themeStyles = {
    bg: theme === 'dark' ? 'bg-gray-900' : 'bg-white',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-500' : 'text-gray-500',
    },
    border: theme === 'dark' ? 'border-gray-800' : 'border-gray-200',
    cardBg: theme === 'dark' ? 'bg-gray-800/50' : 'bg-white',
    hoverBg: theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-gray-50',
  };

  return (
    <section className={`py-8 sm:py-12 transition-colors duration-300 ${themeStyles.bg}`}>
      <div className="px-3 mx-auto max-w-7xl sm:px-4">
        {/* Section Header */}
        <div className="mb-6 text-center sm:mb-8">
          <h2 className={`text-xl sm:text-2xl md:text-3xl font-bold ${themeStyles.text.primary}`}>
            Our Policies
          </h2>
          <p className={`mt-1 sm:mt-2 text-xs sm:text-sm ${themeStyles.text.secondary}`}>
            We care about your shopping experience
          </p>
        </div>

        {/* Policies Grid - Fully Responsive */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-3 lg:gap-4">
          {policies.map((policy, index) => {
            const Icon = policy.icon;
            const isHovered = hoveredIndex === index;
            
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                onClick={() => openModal(policy)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`group relative p-3 sm:p-4 text-center transition-all duration-300 cursor-pointer rounded-lg sm:rounded-xl border ${themeStyles.border} ${themeStyles.cardBg} ${themeStyles.hoverBg} hover:shadow-md`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    openModal(policy);
                  }
                }}
              >
                {/* Icon with colored background - Responsive sizing */}
                <div className={`relative mx-auto mb-2 sm:mb-3 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${policy.bgColor}`}>
                  <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${policy.textColor}`} />
                  
                  {/* Animated pulse effect on hover */}
                  {isHovered && (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0.5 }}
                      animate={{ scale: 1.5, opacity: 0 }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className={`absolute inset-0 rounded-full ${policy.bgColor}`}
                    />
                  )}
                </div>

                {/* Title - Responsive text */}
                <h3 className={`text-xs sm:text-sm font-semibold mb-0.5 sm:mb-1 ${themeStyles.text.primary}`}>
                  {policy.title}
                </h3>

                {/* Description - Hidden on smallest screens */}
                <p className={`hidden xs:block text-[10px] sm:text-xs leading-tight ${themeStyles.text.secondary}`}>
                  {policy.desc}
                </p>

                {/* Mobile hint - Shown only on smallest screens */}
                <p className={`xs:hidden text-[8px] text-orange-500 mt-0.5`}>
                  Tap for details
                </p>

                {/* Hover indicator */}
                <motion.div 
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600 rounded-b-lg"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: isHovered ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Trust Badges - Daraz Style - Responsive */}
        <div className={`flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t ${themeStyles.border}`}>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full ${
              theme === 'dark' ? 'bg-green-900/30' : 'bg-green-100'
            }`}>
              <Shield className={`w-3 h-3 sm:w-4 sm:h-4 ${
                theme === 'dark' ? 'text-green-400' : 'text-green-600'
              }`} />
            </div>
            <span className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>Secure Shopping</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full ${
              theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'
            }`}>
              <Package className={`w-3 h-3 sm:w-4 sm:h-4 ${
                theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
              }`} />
            </div>
            <span className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>Track Orders</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full ${
              theme === 'dark' ? 'bg-purple-900/30' : 'bg-purple-100'
            }`}>
              <Headphones className={`w-3 h-3 sm:w-4 sm:h-4 ${
                theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
              }`} />
            </div>
            <span className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>24/7 Support</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full ${
              theme === 'dark' ? 'bg-orange-900/30' : 'bg-orange-100'
            }`}>
              <Award className={`w-3 h-3 sm:w-4 sm:h-4 ${
                theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
              }`} />
            </div>
            <span className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>Best Price</span>
          </div>
        </div>

        {/* Customer Stats - Responsive */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4 sm:gap-6 sm:mt-6">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Users className={`w-3 h-3 sm:w-4 sm:h-4 ${
              theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
            }`} />
            <span className={`text-[10px] sm:text-xs font-medium ${themeStyles.text.primary}`}>10K+ Happy Customers</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Star className={`w-3 h-3 sm:w-4 sm:h-4 fill-current ${
              theme === 'dark' ? 'text-yellow-500' : 'text-yellow-500'
            }`} />
            <span className={`text-[10px] sm:text-xs font-medium ${themeStyles.text.primary}`}>4.8/5 Rating</span>
          </div>
        </div>
      </div>

      {/* Policy Modal using reusable Modal */}
      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} hideHeader={true} size={isMobile ? 'full' : 'md'}>
        {selectedPolicy && (
          <div className="w-full">
            <div className={`relative p-5 sm:p-6 text-white bg-gradient-to-r ${selectedPolicy.color}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="p-2 sm:p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <selectedPolicy.icon className="w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold sm:text-xl">{selectedPolicy.title}</h3>
                    <p className="text-xs sm:text-sm text-white/90">{selectedPolicy.desc}</p>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-lg hover:bg-white/20">
                  <X />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto max-h-[70vh]">
              <div className="space-y-3 sm:space-y-4">
                {selectedPolicy.details.map((detail, idx) => (
                  <div key={idx} className="p-3 sm:p-4 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-1.5 h-1.5 mt-2 rounded-full bg-orange-500" />
                      <div className="flex-1 min-w-0">
                        <span className="block text-xs font-medium uppercase tracking-wider text-gray-500">{detail.label}</span>
                        <span className="block mt-0.5 text-sm sm:text-base text-gray-900 dark:text-gray-100">{detail.value}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-3 sm:p-4 rounded-lg text-center border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400">For more information, contact our support team</p>
              </div>

              <div className="flex flex-col gap-2 mt-5 sm:flex-row sm:mt-6">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 sm:py-3 text-sm font-medium rounded-lg bg-orange-500 text-white">Got it</button>
                <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 sm:py-3 text-sm font-medium rounded-lg border">Close</button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};

export default OurPolicy;