import React, { useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';

const NotificationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { backendUrl, notifications = [], fetchNotifications, markNotificationAsRead, theme = 'light' } = useContext(ShopContext);
    
    // All hooks must be called unconditionally and in the same order
    const isMounted = useRef(true);
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState(null);
    const [error, setError] = useState(null);
    const hasMarkedRead = useRef(false);

    // Theme styles - always called
    const themeStyles = useMemo(() => ({
        light: {
            bg: 'bg-gray-50',
            card: 'bg-white border-gray-200',
            text: 'text-gray-900',
            muted: 'text-gray-500',
            link: 'text-blue-600 hover:text-blue-700',
            backLink: 'text-orange-600 hover:text-orange-700',
            typeBadge: 'bg-orange-100 text-orange-700'
        },
        dark: {
            bg: 'bg-gray-900',
            card: 'bg-gray-800 border-gray-700',
            text: 'text-gray-100',
            muted: 'text-gray-400',
            link: 'text-blue-400 hover:text-blue-300',
            backLink: 'text-orange-400 hover:text-orange-300',
            typeBadge: 'bg-orange-900/50 text-orange-300 border border-orange-700'
        }
    }), []);

    const currentTheme = themeStyles[theme] || themeStyles.light;

    // Format date - always called (handles null/undefined gracefully)
    const formattedDate = useMemo(() => {
        if (!notification?.createdAt) return '';
        try {
            return new Date(notification.createdAt).toLocaleString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return 'Invalid date';
        }
    }, [notification?.createdAt]);

    // Cleanup on unmount
    useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false;
        };
    }, []);

    // Load notification
    useEffect(() => {
        const loadNotification = async () => {
            setLoading(true);
            setError(null);
            hasMarkedRead.current = false;
            
            try {
                // Check if notification exists in context
                const existing = notifications.find((item) => item._id === id);
                
                if (existing) {
                    if (isMounted.current) {
                        setNotification(existing);
                    }
                    return;
                }

                // Fetch from API if not in context
                const res = await axios.get(`${backendUrl}/api/user/notifications/${id}`, { 
                    withCredentials: true,
                    timeout: 10000
                });
                
                if (res.data?.success && isMounted.current) {
                    setNotification(res.data.notification);
                } else if (isMounted.current) {
                    setError('Notification not found');
                }
            } catch (err) {
                if (isMounted.current) {
                    if (err.response?.status === 404) {
                        setError('Notification not found');
                    } else if (err.code === 'ECONNABORTED') {
                        setError('Request timeout. Please try again.');
                    } else {
                        setError('Failed to load notification');
                    }
                    console.error('Error loading notification:', err);
                }
            } finally {
                if (isMounted.current) {
                    setLoading(false);
                }
            }
        };

        if (id) {
            loadNotification();
        }
    }, [id, notifications, backendUrl]);

    // Mark as read effect
    useEffect(() => {
        const markAsRead = async () => {
            if (notification?._id && 
                !notification.isRead && 
                !hasMarkedRead.current && 
                markNotificationAsRead) {
                
                hasMarkedRead.current = true;
                
                try {
                    await markNotificationAsRead(notification._id);
                    
                    if (isMounted.current) {
                        setNotification(prev => prev ? { ...prev, isRead: true } : prev);
                    }
                    
                    if (fetchNotifications) {
                        fetchNotifications().catch(console.error);
                    }
                } catch (error) {
                    console.error('Failed to mark notification as read:', error);
                    hasMarkedRead.current = false;
                }
            }
        };

        markAsRead();
    }, [notification?._id, notification?.isRead, markNotificationAsRead, fetchNotifications]);

    // Handle go back
    const handleGoBack = useCallback(() => {
        navigate('/my-account/notifications');
    }, [navigate]);

    // Handle retry
    const handleRetry = useCallback(() => {
        setError(null);
        setLoading(true);
        // Trigger reload
        if (id) {
            const loadNotification = async () => {
                try {
                    const res = await axios.get(`${backendUrl}/api/user/notifications/${id}`, { 
                        withCredentials: true,
                        timeout: 10000
                    });
                    
                    if (res.data?.success && isMounted.current) {
                        setNotification(res.data.notification);
                        setError(null);
                    }
                } catch (err) {
                    if (isMounted.current) {
                        setError('Failed to load notification');
                    }
                } finally {
                    if (isMounted.current) {
                        setLoading(false);
                    }
                }
            };
            loadNotification();
        }
    }, [id, backendUrl]);

    // Loading state with skeleton
    if (loading) {
        return (
            <div className={`min-h-[70vh] ${currentTheme.bg}`}>
                <div className="max-w-4xl px-4 py-8 mx-auto">
                    <div className={`border rounded-xl p-6 shadow-sm ${currentTheme.card} animate-pulse`}>
                        <div className="flex items-start justify-between">
                            <div className="h-8 bg-gray-300 rounded w-72 dark:bg-gray-700"></div>
                            <div className="w-16 h-6 bg-gray-300 rounded-full dark:bg-gray-700"></div>
                        </div>
                        <div className="w-40 h-4 mt-4 bg-gray-300 rounded dark:bg-gray-700"></div>
                        <div className="w-full h-64 mt-6 bg-gray-300 rounded dark:bg-gray-700"></div>
                        <div className="space-y-2 mt-7">
                            <div className="h-4 bg-gray-300 rounded dark:bg-gray-700"></div>
                            <div className="h-4 bg-gray-300 rounded dark:bg-gray-700"></div>
                            <div className="w-3/4 h-4 bg-gray-300 rounded dark:bg-gray-700"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Error state
    if (error || !notification) {
        return (
            <div className={`min-h-[70vh] ${currentTheme.bg}`}>
                <div className="max-w-4xl px-4 py-8 mx-auto">
                    <div className={`border rounded-xl p-8 text-center ${currentTheme.card}`}>
                        <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className={`mb-4 ${currentTheme.text}`}>{error || 'Notification not found'}</p>
                        <div className="flex items-center justify-center gap-4">
                            <button
                                onClick={handleRetry}
                                className={`font-medium ${currentTheme.link} hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md px-4 py-2 transition-colors`}
                            >
                                Try again
                            </button>
                            <button
                                onClick={handleGoBack}
                                className={`font-medium ${currentTheme.backLink} hover:underline focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-md px-4 py-2 transition-colors`}
                            >
                                ← Back to notifications
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-[70vh] ${currentTheme.bg} transition-colors duration-200`}>
            <div className="max-w-4xl px-4 py-8 mx-auto">
                <div className={`border rounded-xl p-6 shadow-sm ${currentTheme.card} transition-colors duration-200`}>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                        <h1 className={`text-2xl font-semibold ${currentTheme.text}`}>
                            {notification.title}
                        </h1>
                        <span className={`px-3 py-1 text-xs font-medium capitalize rounded-full ${currentTheme.typeBadge}`}>
                            {notification.type}
                        </span>
                    </div>

                    {/* Timestamp */}
                    <time 
                        dateTime={notification.createdAt}
                        className={`block mt-2 text-sm ${currentTheme.muted}`}
                    >
                        {formattedDate}
                    </time>

                    {/* Image if exists */}
                    {notification.metadata?.imageUrl && (
                        <div className="mt-5 overflow-hidden border rounded-lg">
                            <img
                                src={notification.metadata.imageUrl}
                                alt={notification.title}
                                className="object-cover w-full transition-transform duration-300 hover:scale-105 max-h-96"
                                loading="lazy"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.style.display = 'none';
                                }}
                            />
                        </div>
                    )}

                    {/* Message content */}
                    <div className={`mt-5 prose max-w-none ${currentTheme.text}`}>
                        {notification.message.split('\n').map((paragraph, idx) => (
                            <p key={idx} className="mb-3 whitespace-pre-wrap">
                                {paragraph}
                            </p>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-6 mt-8">
                        {notification.link && (
                            <Link
                                to={notification.link}
                                className={`font-medium ${currentTheme.link} hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md px-4 py-2 transition-colors`}
                            >
                                View related content →
                            </Link>
                        )}
                        <button
                            onClick={handleGoBack}
                            className={`font-medium ${currentTheme.backLink} hover:underline focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-md px-4 py-2 transition-colors`}
                        >
                            ← Back to notifications
                        </button>
                    </div>

                    {/* Read receipt indicator */}
                    {notification.isRead && (
                        <div className="flex items-center gap-1 mt-4 text-xs text-green-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Read</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Use React.memo to prevent unnecessary re-renders
export default React.memo(NotificationDetails);