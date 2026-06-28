import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle,
    AlertCircle,
    X,
    Bell,
    Lock,
    Mail,
    Copy,
    ShoppingBag,
} from 'lucide-react';

// Separate NewsletterModal component to prevent re-renders
const NewsletterModal = React.memo(({ showNewsletter, setShowNewsletter, countdown, backendUrl, theme = 'light' }) => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [selectedFrequency, setSelectedFrequency] = useState('weekly');
    const [name, setName] = useState('');

    // Theme styles
    const themeStyles = {
        dark: {
            bg: 'bg-gray-900',
            surface: 'bg-gray-800',
            border: 'border-gray-700',
            text: {
                primary: 'text-gray-300',
                secondary: 'text-gray-400',
                muted: 'text-gray-500'
            },
            input: 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500',
            button: {
                primary: 'bg-blue-600 hover:bg-blue-700 text-white',
                secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            },
            modal: {
                bg: 'bg-gray-800',
                border: 'border-gray-700'
            }
        },
        light: {
            bg: 'bg-white',
            surface: 'bg-white',
            border: 'border-gray-200',
            text: {
                primary: 'text-gray-900',
                secondary: 'text-gray-600',
                muted: 'text-gray-500'
            },
            input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-500',
            button: {
                primary: 'bg-blue-600 hover:bg-blue-700 text-white',
                secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            },
            modal: {
                bg: 'bg-white',
                border: 'border-gray-200'
            }
        }
    };

    const currentTheme = themeStyles[theme];

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        if (!email.trim()) return;

        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const res = await axios.post(
                `${backendUrl}/api/user/subscribe`,
                {
                    email,
                    name: name.trim() || undefined,
                    frequency: selectedFrequency
                },
                { withCredentials: true, headers: { 'Content-Type': 'application/json' } }
            );

            setSuccess(res.data.message || 'Thank you! We\'ll notify you when we launch.');
            setEmail('');
            setName('');

            setTimeout(() => {
                setSuccess(null);
                setShowNewsletter(false);
            }, 3000);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Subscription temporarily unavailable. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setShowNewsletter(false);
    };

    const frequencies = [
        { value: 'weekly', label: 'Weekly Updates', desc: 'Regular progress reports' },
        { value: 'biweekly', label: 'Bi-weekly', desc: 'Major milestone updates' },
        { value: 'monthly', label: 'Monthly Summary', desc: 'Monthly progress overview' }
    ];

    if (!showNewsletter) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className={`relative w-full max-w-md mx-4 rounded-lg shadow-xl ${currentTheme.modal.bg} ${currentTheme.modal.border} border`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className={`relative p-6 border-b ${currentTheme.modal.border}`}>
                    <div className="flex items-center gap-3">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-lg ${
                            theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'
                        }`}>
                            <Bell className={`w-6 h-6 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                        </div>
                        <div>
                            <h3 className={`text-xl font-bold ${currentTheme.text.primary}`}>Get Notified at Launch</h3>
                            <p className={currentTheme.text.secondary}>We'll email you when our new arrivals are live</p>
                        </div>
                    </div>

                    <button
                        onClick={handleClose}
                        className={`absolute p-2 transition-colors top-4 right-4 hover:text-gray-600 ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                        }`}
                        aria-label="Close newsletter"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Countdown context */}
                    <div className={`p-4 mb-6 rounded-lg ${
                        theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
                    }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className={`font-semibold ${currentTheme.text.primary}`}>Launch Countdown</h4>
                                <p className={currentTheme.text.secondary}>We're launching on January 1, 2026</p>
                            </div>
                            <div className={`text-lg font-bold ${currentTheme.text.primary}`}>{countdown}</div>
                        </div>
                    </div>

                    <AnimatePresence>
                        {(error || success) && (
                            <motion.div
                                key={error || success}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="mb-6"
                            >
                                {error && (
                                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                                        theme === 'dark' 
                                            ? 'bg-red-900/30 border-red-800 text-red-300' 
                                            : 'bg-red-50 border-red-200 text-red-700'
                                    }`}>
                                        <AlertCircle className="flex-shrink-0 w-4 h-4" />
                                        <p className="text-sm">{error}</p>
                                    </div>
                                )}
                                {success && (
                                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                                        theme === 'dark' 
                                            ? 'bg-green-900/30 border-green-800 text-green-300' 
                                            : 'bg-green-50 border-green-200 text-green-700'
                                    }`}>
                                        <CheckCircle className="flex-shrink-0 w-4 h-4" />
                                        <p className="text-sm">{success}</p>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={onSubmitHandler} className="space-y-4">
                        <div>
                            <label htmlFor="name" className={`block mb-2 text-sm font-medium ${currentTheme.text.secondary}`}>
                                Your Name (optional)
                            </label>
                            <input
                                type="text"
                                id="name"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={`w-full px-3 py-2 text-sm rounded-lg border focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${currentTheme.input}`}
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className={`block mb-2 text-sm font-medium ${currentTheme.text.secondary}`}>
                                Email Address *
                            </label>
                            <input
                                type="email"
                                id="email"
                                required
                                placeholder="your.email@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={`w-full px-3 py-2 text-sm rounded-lg border focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${currentTheme.input}`}
                            />
                        </div>

                        <div>
                            <label className={`block mb-2 text-sm font-medium ${currentTheme.text.secondary}`}>
                                Update Frequency
                            </label>
                            <select
                                value={selectedFrequency}
                                onChange={(e) => setSelectedFrequency(e.target.value)}
                                className={`w-full px-3 py-2 text-sm rounded-lg border focus:ring-1 focus:ring-blue-500 focus:border-blue-500 ${currentTheme.input}`}
                            >
                                {frequencies.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label} - {option.desc}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-2 pt-4">
                            <Lock className={`w-4 h-4 ${currentTheme.text.muted}`} />
                            <span className={`text-xs ${currentTheme.text.muted}`}>
                                We respect your privacy. Unsubscribe at any time.
                            </span>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                                    theme === 'dark' 
                                        ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                                        : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                                }`}
                            >
                                Maybe Later
                            </button>
                            <button
                                type="submit"
                                disabled={loading || !email}
                                className="flex-1 px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Subscribing...' : 'Notify Me at Launch'}
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </motion.div>
    );
});

// Simple Contact Modal Component
const ContactModal = React.memo(({ showContact, setShowContact, theme = 'light' }) => {
    const [copied, setCopied] = useState(false);

    // Theme styles
    const themeStyles = {
        dark: {
            bg: 'bg-black',
            surface: 'bg-black',
            border: 'border-gray-700',
            text: {
                primary: 'text-gray-300',
                secondary: 'text-gray-400',
                muted: 'text-gray-500'
            },
            input: 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500',
            button: {
                primary: 'bg-blue-600 hover:bg-blue-700 text-white',
                secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            },
            modal: {
                bg: 'bg-gray-800',
                border: 'border-gray-700'
            }
        },
        light: {
            bg: 'bg-white',
            surface: 'bg-white',
            border: 'border-gray-200',
            text: {
                primary: 'text-gray-900',
                secondary: 'text-gray-600',
                muted: 'text-gray-500'
            },
            input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-500',
            button: {
                primary: 'bg-blue-600 hover:bg-blue-700 text-white',
                secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            },
            modal: {
                bg: 'bg-white',
                border: 'border-gray-200'
            }
        }
    };

    const currentTheme = themeStyles[theme];

    const handleClose = () => {
        setShowContact(false);
        setCopied(false);
    };

    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText('mondalexportzone.inc.bd@gmail.com');
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = 'mondalexportzone.inc.bd@gmail.com';
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleEmailClick = () => {
        window.location.href = 'mailto:mondalexportzone.inc.bd@gmail.com?subject=Contact%20Request&body=Hello,%20I%20would%20like%20to%20get%20in%20touch...';
    };

    if (!showContact) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className={`relative w-full max-w-md mx-4 rounded-lg shadow-xl ${currentTheme.modal.bg} ${currentTheme.modal.border} border`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className={`relative p-6 border-b ${currentTheme.modal.border}`}>
                    <div className="flex items-center gap-3">
                        <div className={`flex items-center justify-center w-12 h-12 rounded-lg ${
                            theme === 'dark' ? 'bg-blue-900/30' : 'bg-blue-100'
                        }`}>
                            <Mail className={`w-6 h-6 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                        </div>
                        <div>
                            <h3 className={`text-xl font-bold ${currentTheme.text.primary}`}>Contact Support</h3>
                            <p className={currentTheme.text.secondary}>Get in touch with our team</p>
                        </div>
                    </div>

                    <button
                        onClick={handleClose}
                        className={`absolute p-2 transition-colors top-4 right-4 hover:text-gray-600 ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                        }`}
                        aria-label="Close contact modal"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <div className="text-center">
                        <p className={`mb-6 ${currentTheme.text.secondary}`}>
                            For any inquiries or support, please contact us at:
                        </p>

                        {/* Email Display */}
                        <div className={`p-4 mb-6 border rounded-lg ${
                            theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
                        }`}>
                            <div className="flex items-center justify-center gap-3">
                                <Mail className={`w-5 h-5 ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`} />
                                <span className={`font-mono text-lg ${currentTheme.text.primary}`}>
                                    mondalexportzone.inc.bd@gmail.com
                                </span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleEmailClick}
                                className="flex items-center justify-center gap-2 px-4 py-3 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                            >
                                <Mail className="w-4 h-4" />
                                Send Email
                            </button>

                            <button
                                onClick={handleCopyEmail}
                                className={`flex items-center justify-center gap-2 px-4 py-3 transition-colors border rounded-lg ${
                                    theme === 'dark' 
                                        ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600' 
                                        : 'border-gray-300 bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {copied ? (
                                    <>
                                        <CheckCircle className="w-4 h-4 text-green-600" />
                                        <span className="text-green-600">Copied!</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-4 h-4" />
                                        Copy Email Address
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Additional Info */}
                        <div className={`p-4 mt-6 border rounded-lg ${
                            theme === 'dark' 
                                ? 'border-blue-800/30 bg-blue-900/20 text-blue-300' 
                                : 'border-blue-200 bg-blue-50 text-blue-800'
                        }`}>
                            <p className="text-sm">
                                We typically respond to all emails within 24 hours during business days.
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
});

// Main ArrivalsPage component
const ArrivalsPage = () => {
    const [countdown, setCountdown] = useState('');
    const [isVisible, setIsVisible] = useState(false);
    const [showNewsletter, setShowNewsletter] = useState(false);
    const [showContact, setShowContact] = useState(false);
    const { backendUrl, theme = 'light' } = useContext(ShopContext);

    // Use ref for countdown to prevent re-renders
    const countdownRef = React.useRef('');

    useEffect(() => {
        // Animation trigger
        setIsVisible(true);

        // Set target date to January 1, 2026
        const targetDate = new Date('January 1, 2026 00:00:00');

        const updateCountdown = () => {
            const now = new Date();
            const difference = targetDate - now;

            if (difference > 0) {
                const days = Math.floor(difference / (1000 * 60 * 60 * 24));
                const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((difference % (1000 * 60)) / 1000);

                const newCountdown = `${days}d ${hours}h ${minutes}m ${seconds}s`;

                // Only update state if the value actually changed
                if (countdownRef.current !== newCountdown) {
                    countdownRef.current = newCountdown;
                    setCountdown(newCountdown);
                }
            } else {
                const newCountdown = 'Happy New Year 2026!';
                if (countdownRef.current !== newCountdown) {
                    countdownRef.current = newCountdown;
                    setCountdown(newCountdown);
                }
            }
        };

        updateCountdown();
        const timer = setInterval(updateCountdown, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleContactSupport = () => {
        setShowContact(true);
    };

    const handleNotifyMe = () => {
        setShowNewsletter(true);
    };

    // Theme styles for main component
    const themeStyles = {
        dark: {
            bg: 'bg-black',
            card: 'bg-black',
            border: 'border-gray-700',
            text: {
                primary: 'text-gray-300',
                secondary: 'text-gray-400',
                muted: 'text-gray-500'
            },
            button: {
                primary: 'bg-gray-700 hover:bg-gray-600 text-gray-300',
                secondary: 'border-gray-600 hover:bg-gray-700 text-gray-300'
            },
            feature: 'bg-gray-800/50 hover:bg-gray-800 border-gray-700',
            progress: 'bg-gray-700',
            progressFill: 'bg-gradient-to-r from-gray-600 to-gray-500',
            status: 'bg-gray-800/50 text-gray-400',
            support: 'bg-gray-800/50 border-gray-700'
        },
        light: {
            bg: 'bg-gradient-to-br from-gray-50 to-gray-100',
            card: 'bg-white',
            border: 'border-gray-200',
            text: {
                primary: 'text-gray-900',
                secondary: 'text-gray-600',
                muted: 'text-gray-500'
            },
            button: {
                primary: 'bg-gray-900 hover:bg-gray-800 text-white',
                secondary: 'border-gray-300 hover:bg-gray-50 text-gray-700'
            },
            feature: 'bg-gray-50 hover:bg-gray-100 border-gray-200',
            progress: 'bg-gray-200',
            progressFill: 'bg-gradient-to-r from-gray-600 to-gray-500',
            status: 'bg-gray-100 text-gray-600',
            support: 'bg-gray-50 border-gray-200'
        }
    };

    const currentTheme = themeStyles[theme];

    return (
        <div className={`min-h-screen flex items-center justify-center p-4 md:p-8 transition-all duration-300 ${currentTheme.bg}`}>
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full max-w-4xl"
            >
                {/* Header Section */}
                <div className="mb-8 text-center md:mb-12">
                    <div className="flex flex-col items-center justify-center gap-4 mb-4">
                        <div className={`flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-2xl border ${currentTheme.border} shadow-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                            <ShoppingBag size={48} className={theme === 'dark' ? "text-gray-300 fill-gray-800" : "text-gray-700 fill-gray-100"} />
                        </div>
                        <h1 className={`text-3xl md:text-4xl font-bold ${currentTheme.text.primary}`}>New Arrivals</h1>
                    </div>
                    <p className={`text-base md:text-lg ${currentTheme.text.secondary}`}>Curated Collection of Latest Products</p>
                </div>

                {/* Maintenance Card */}
                <div className={`rounded-2xl border shadow-xl p-6 md:p-8 mb-8 transition-all duration-300 ${currentTheme.card} ${currentTheme.border}`}>
                    {/* Card Header */}
                    <div className="flex flex-col items-start justify-between gap-6 mb-8 md:flex-row md:items-center">
                        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${currentTheme.status}`}>
                            <div className={`w-2 h-2 rounded-full animate-pulse ${theme === 'dark' ? 'bg-gray-400' : 'bg-gray-600'}`}></div>
                            <span className="text-sm font-medium">Under Maintenance</span>
                        </div>
                        
                        <div className={`p-4 rounded-xl border ${currentTheme.border} ${theme === 'dark' ? 'bg-gray-900/50' : 'bg-gray-100'}`}>
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" 
                                    fill={theme === 'dark' ? "#374151" : "#f3f4f6"} />
                                <path d="M12 9V13M12 17H12.01" stroke={theme === 'dark' ? "#9ca3af" : "#4b5563"} 
                                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div>
                        <h2 className={`text-2xl md:text-3xl font-bold mb-4 ${currentTheme.text.primary}`}>Enhancements in Progress</h2>
                        <p className={`text-base md:text-lg mb-8 leading-relaxed ${currentTheme.text.secondary}`}>
                            We're upgrading our arrivals experience with cutting-edge features,
                            improved navigation, and an expanded product catalog to serve you better.
                        </p>

                        {/* Progress Section */}
                        <div className={`rounded-xl border p-6 mb-8 ${currentTheme.support}`}>
                            <div className="flex items-center justify-between mb-3">
                                <span className={`font-semibold ${currentTheme.text.primary}`}>Development Progress</span>
                                <span className={`font-bold ${currentTheme.text.primary}`}>7%</span>
                            </div>
                            <div className={`w-full h-2 rounded-full overflow-hidden ${currentTheme.progress}`}>
                                <div className={`h-full rounded-full transition-all duration-500 ${currentTheme.progressFill}`} style={{ width: '7%' }}></div>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-2">
                            {[
                                { label: "🕐 Estimated Launch", value: countdown },
                                { label: "⚡ Current Status", value: "Active Development", status: true },
                                { label: "🎯 Impact Level", value: "Minor Service Interruption" },
                                { label: "📅 Last Updated", value: new Date().toLocaleDateString() }
                            ].map((detail, index) => (
                                <div key={index} className={`rounded-lg border p-4 ${currentTheme.feature}`}>
                                    <span className={`block text-sm mb-1 ${currentTheme.text.muted}`}>{detail.label}</span>
                                    <span className={`block font-semibold ${detail.status ? (theme === 'dark' ? 'text-gray-300' : 'text-gray-900') : currentTheme.text.primary}`}>
                                        {detail.value}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Features Preview */}
                        <div className="mb-8">
                            <h3 className={`text-xl font-semibold mb-6 ${currentTheme.text.primary}`}>What to Expect</h3>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                {[
                                    { icon: "🔍", title: "Advanced Search", description: "Smart filtering and personalized recommendations" },
                                    { icon: "🚀", title: "Faster Loading", description: "Optimized performance for seamless browsing" },
                                    { icon: "📱", title: "Mobile First", description: "Enhanced experience across all devices" }
                                ].map((feature, index) => (
                                    <motion.div 
                                        key={index}
                                        whileHover={{ y: -5 }}
                                        className={`rounded-lg border p-5 transition-all duration-300 ${currentTheme.feature}`}
                                    >
                                        <div className={`flex items-center justify-center w-12 h-12 rounded-lg mb-4 ${
                                            theme === 'dark' ? 'bg-gray-700/50' : 'bg-gray-100'
                                        }`}>
                                            <span className="text-xl">{feature.icon}</span>
                                        </div>
                                        <h4 className={`font-semibold mb-2 ${currentTheme.text.primary}`}>{feature.title}</h4>
                                        <p className={`text-sm ${currentTheme.text.secondary}`}>{feature.description}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-4 mb-8 sm:flex-row">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleNotifyMe}
                                className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 shadow-lg flex items-center justify-center gap-3 ${currentTheme.button.primary}`}
                            >
                                <span className="text-lg">📧</span>
                                Notify Me When Live
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleContactSupport}
                                className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all duration-300 border ${currentTheme.button.secondary} flex items-center justify-center gap-3`}
                            >
                                <span className="text-lg">💬</span>
                                Contact Support
                            </motion.button>
                        </div>

                        {/* Support Info */}
                        <div className={`rounded-xl border p-6 text-center ${currentTheme.support}`}>
                            <p className={`leading-relaxed ${currentTheme.text.secondary}`}>
                                Need immediate assistance? Our support team is available 24/7 to help with
                                any inquiries about existing products or orders.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center">
                    <p className={`text-sm ${currentTheme.text.muted}`}>
                        © 2022 Mondal Export Zone. Elevating your shopping experience.
                    </p>
                </div>

                {/* Newsletter Modal */}
                <NewsletterModal
                    showNewsletter={showNewsletter}
                    setShowNewsletter={setShowNewsletter}
                    countdown={countdown}
                    backendUrl={backendUrl}
                    theme={theme}
                />

                {/* Contact Modal */}
                <ContactModal
                    showContact={showContact}
                    setShowContact={setShowContact}
                    theme={theme}
                />
            </motion.div>
        </div>
    );
};

export default ArrivalsPage;