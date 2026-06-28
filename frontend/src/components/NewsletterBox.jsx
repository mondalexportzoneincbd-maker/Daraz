import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Send,
  CheckCircle,
  AlertCircle,
  X,
  Percent,
  Gift,
  Tag,
  Heart,
  ShoppingBag
} from 'lucide-react';

const NewsletterBox = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isVisible, setIsVisible] = useState(true);
  const [subscriberCount, setSubscriberCount] = useState(null);
  const { backendUrl, theme } = useContext(ShopContext);


  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await axios.post(
        `${backendUrl}/api/user/subscribe`,
        { email },
        { withCredentials: true, headers: { 'Content-Type': 'application/json' } }
      );

      setSuccess(res.data.message || 'Thanks for subscribing! Check your inbox for exclusive offers.');
      setEmail('');
      setSubscriberCount((prev) => (typeof prev === 'number' ? prev + 1 : prev));

      // Auto-hide success message after 5 seconds
      setTimeout(() => setSuccess(null), 5000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
  };


  useEffect(() => {
    const fetchSubscriberCount = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/user/subscribe/count`, {
          withCredentials: true,
        });

        if (res.data?.success && typeof res.data.count === 'number') {
          setSubscriberCount(res.data.count);
        }
      } catch (err) {
        console.error('Failed to fetch subscriber count:', err);
      }
    };

    if (backendUrl) {
      fetchSubscriberCount();
    }
  }, [backendUrl]);

  const formattedSubscriberCount = subscriberCount !== null
    ? subscriberCount.toLocaleString()
    : '10,000+';

  // Daraz-style offers
  const offers = [
    { icon: Percent, text: '10% off your first order', color: 'text-orange-500' },
    { icon: Gift, text: 'Free shipping on orders $50+', color: 'text-green-500' },
    { icon: Tag, text: 'Early access to flash sales', color: 'text-purple-500' },
    { icon: Heart, text: 'Personalized recommendations', color: 'text-pink-500' },
  ];

  // Theme-specific styles - Daraz orange theme
  if (!isVisible) {
    return null;
  }

  const themeStyles = {
    bg: theme === 'dark' ? 'bg-gray-900' : 'bg-white',
    surface: theme === 'dark' ? 'bg-gray-800' : 'bg-orange-50',
    card: theme === 'dark' ? 'bg-gray-800' : 'bg-white',
    border: theme === 'dark' ? 'border-gray-700' : 'border-gray-200',
    text: {
      primary: theme === 'dark' ? 'text-gray-100' : 'text-gray-900',
      secondary: theme === 'dark' ? 'text-gray-400' : 'text-gray-600',
      muted: theme === 'dark' ? 'text-gray-500' : 'text-gray-500',
      accent: theme === 'dark' ? 'text-orange-400' : 'text-orange-600'
    },
    button: {
      primary: 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white',
      secondary: theme === 'dark'
        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
    },
    input: theme === 'dark'
      ? 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500',
    icon: theme === 'dark' ? 'text-gray-400' : 'text-gray-500',
    badge: {
      success: theme === 'dark'
        ? 'bg-green-900/30 border-green-800 text-green-300'
        : 'bg-green-50 border-green-200 text-green-700',
      error: theme === 'dark'
        ? 'bg-red-900/30 border-red-800 text-red-300'
        : 'bg-red-50 border-red-200 text-red-700'
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`w-full px-4 py-10 transition-colors duration-300 ${themeStyles.bg} border-t ${themeStyles.border}`}
    >
      <div className="max-w-5xl mx-auto">
        <div className={`relative p-6 rounded-xl border shadow-sm md:p-8 ${themeStyles.card} ${themeStyles.border}`}>
          {/* Close button - Only show if you want users to be able to hide it */}
          <button
            onClick={handleClose}
            className={`absolute p-1.5 transition-colors top-4 right-4 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 ${themeStyles.icon}`}
            aria-label="Close newsletter"
          >
            <X size={18} />
          </button>

          <div className="grid items-center gap-8 md:grid-cols-2">
            {/* Left side - Content */}
            <div>
              {/* Badge */}
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 mb-4 text-xs font-medium rounded-full ${theme === 'dark'
                ? 'bg-orange-900/30 text-orange-300 border border-orange-800'
                : 'bg-orange-100 text-orange-700 border border-orange-200'
                }`}>
                <ShoppingBag size={14} />
                EXCLUSIVE OFFERS
              </span>

              <h3 className={`mb-2 text-xl font-bold md:text-2xl ${themeStyles.text.primary}`}>
                Subscribe to our Newsletter
              </h3>

              <p className={`mb-6 text-sm ${themeStyles.text.secondary}`}>
                Get the latest deals, new arrivals, and exclusive offers delivered straight to your inbox.
              </p>

              {/* Offers grid */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {offers.map((offer, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-orange-50'
                      }`}>
                      <offer.icon size={16} className={offer.color} />
                    </div>
                    <span className={`text-xs ${themeStyles.text.secondary}`}>{offer.text}</span>
                  </div>
                ))}
              </div>

              {/* Subscriber count */}
              <div className={`flex items-center gap-2 text-xs ${themeStyles.text.muted}`}>
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`w-6 h-6 border-2 rounded-full ${theme === 'dark'
                        ? 'bg-gray-600 border-gray-800'
                        : 'bg-gray-300 border-white'
                        }`}
                    />
                  ))}
                </div>
                <span>Join <strong className={themeStyles.text.accent}>{formattedSubscriberCount}</strong> subscribers</span>
              </div>
            </div>

            {/* Right side - Form */}
            <div>
              {/* Status messages */}
              <AnimatePresence>
                {(error || success) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-4"
                  >
                    {error && (
                      <div className={`flex items-center gap-2 p-3 text-sm rounded-lg border ${themeStyles.badge.error}`}>
                        <AlertCircle size={16} />
                        <span>{error}</span>
                      </div>
                    )}
                    {success && (
                      <div className={`flex items-center gap-2 p-3 text-sm rounded-lg border ${themeStyles.badge.success}`}>
                        <CheckCircle size={16} />
                        <span>{success}</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={onSubmitHandler} className="space-y-4">
                <div>
                  <label htmlFor="email" className={`block mb-2 text-sm font-medium ${themeStyles.text.primary}`}>
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className={`absolute w-4 h-4 transform -translate-y-1/2 left-3 top-1/2 ${themeStyles.icon}`} />
                    <input
                      type="email"
                      id="email"
                      required
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full py-3 pl-10 pr-4 text-sm rounded-lg focus:outline-none focus:ring-2 ${themeStyles.input}`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !email}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${themeStyles.button.primary}`}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
                      Subscribing...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Subscribe Now
                    </>
                  )}
                </button>

                <p className={`text-xs text-center ${themeStyles.text.muted}`}>
                  By subscribing, you agree to our{' '}
                  <button
                    type="button"
                    onClick={() => {/* Add terms modal handler */ }}
                    className={`underline hover:${themeStyles.text.accent}`}
                  >
                    Terms
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => {/* Add privacy modal handler */ }}
                    className={`underline hover:${themeStyles.text.accent}`}
                  >
                    Privacy Policy
                  </button>
                </p>
              </form>

              {/* Trust badges */}
              <div className={`flex items-center justify-center gap-4 mt-4 text-xs ${themeStyles.text.muted}`}>
                <span>🔒 No spam</span>
                <span>•</span>
                <span>📧 Unsubscribe anytime</span>
                <span>•</span>
                <span>✨ 100% free</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default NewsletterBox;