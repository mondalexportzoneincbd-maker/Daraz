import React, { useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';

// Constants
const NOTIFICATIONS_PER_PAGE = 20;
const FILTER_OPTIONS = {
    ALL: 'all',
    UNREAD: 'unread',
    READ: 'read'
};

// Custom Hooks
const useInfiniteScroll = (callback, hasMore, loading) => {
    const observerRef = useRef(null);
    const targetRef = useRef(null);

    useEffect(() => {
        if (!targetRef.current || !hasMore || loading) return;

        observerRef.current = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !loading) {
                    callback();
                }
            },
            { threshold: 0.1, rootMargin: '100px' }
        );

        observerRef.current.observe(targetRef.current);

        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, [callback, hasMore, loading]);

    return targetRef;
};

const useNotificationFilters = (notifications, filter) => {
    return useMemo(() => {
        switch (filter) {
            case FILTER_OPTIONS.UNREAD:
                return notifications.filter(n => !n.isRead);
            case FILTER_OPTIONS.READ:
                return notifications.filter(n => n.isRead);
            default:
                return notifications;
        }
    }, [notifications, filter]);
};

// Utility Functions
const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    const intervals = [
        { label: 'year', seconds: 31536000 },
        { label: 'month', seconds: 2592000 },
        { label: 'week', seconds: 604800 },
        { label: 'day', seconds: 86400 },
        { label: 'hour', seconds: 3600 },
        { label: 'minute', seconds: 60 }
    ];

    for (const interval of intervals) {
        const count = Math.floor(diffInSeconds / interval.seconds);
        if (count >= 1) {
            return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
        }
    }
    
    return 'Just now';
};

// Sub-components
const EmptyState = ({ themeStyles }) => (
    <div className={`p-12 text-center ${themeStyles.muted}`}>
        <svg 
            className="w-16 h-16 mx-auto mb-4 text-gray-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5} 
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" 
            />
        </svg>
        <p className="text-lg font-medium">No notifications yet</p>
        <p className="mt-1 text-sm">We'll notify you when something important happens</p>
    </div>
);

const LoadingSpinner = ({ themeStyles }) => (
    <div className="flex items-center justify-center gap-2">
        <div className="w-5 h-5 border-2 border-orange-600 rounded-full border-t-transparent animate-spin" />
        <span className={`text-sm ${themeStyles.muted}`}>Loading more...</span>
    </div>
);

const NotificationSkeleton = () => (
    <div className="flex items-start gap-4 p-4 border-b border-gray-200 animate-pulse">
        <div className="w-16 h-16 bg-gray-200 rounded-lg" />
        <div className="flex-1 min-w-0">
            <div className="w-3/4 h-5 mb-2 bg-gray-200 rounded" />
            <div className="w-1/2 h-4 bg-gray-200 rounded" />
        </div>
    </div>
);

const NotificationItem = ({ 
    notification, 
    selectMode, 
    isSelected, 
    onSelect, 
    onMarkAsRead, 
    themeStyles 
}) => {
    const handleClick = useCallback((e) => {
        if (selectMode) {
            e.preventDefault();
            onSelect(notification._id, e);
        } else if (!notification.isRead) {
            onMarkAsRead(notification._id, e);
        }
    }, [selectMode, notification._id, notification.isRead, onSelect, onMarkAsRead]);

    return (
        <div className={`relative group ${selectMode && isSelected ? themeStyles.selected : ''}`}>
            {selectMode && (
                <div className="absolute z-10 -translate-y-1/2 left-4 top-1/2">
                    <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => onSelect(notification._id, e)}
                        className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                        aria-label={`Select notification: ${notification.title}`}
                    />
                </div>
            )}

            <Link
                to={`/my-account/notifications/${notification._id}`}
                onClick={handleClick}
                className={`flex items-start gap-4 p-4 border-b ${themeStyles.border} transition-colors ${
                    !notification.isRead && !selectMode ? themeStyles.active : ''
                } ${!selectMode ? themeStyles.hover : ''} ${selectMode ? 'pl-12' : ''}`}
            >
                {notification.metadata?.imageUrl ? (
                    <img
                        src={notification.metadata.imageUrl}
                        alt={notification.title}
                        className="object-cover w-16 h-16 border rounded-lg shadow-sm"
                        loading="lazy"
                    />
                ) : (
                    <div className={`flex items-center justify-center w-16 h-16 text-xs border rounded-lg ${themeStyles.muted} bg-gray-100 ${themeStyles.border}`}>
                        No image
                    </div>
                )}

                <div className="flex-1 min-w-0">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex-1 min-w-0">
                            <p className={`font-semibold truncate ${themeStyles.text}`}>
                                {notification.title}
                                {!notification.isRead && !selectMode && (
                                    <span className="inline-block w-2 h-2 ml-2 bg-orange-600 rounded-full" aria-label="Unread" />
                                )}
                            </p>
                            <p className={`mt-1 text-sm line-clamp-2 ${themeStyles.textSecondary}`}>
                                {notification.message}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 mt-1 sm:mt-0">
                            <time className={`text-xs whitespace-nowrap ${themeStyles.muted}`}>
                                {formatRelativeTime(notification.createdAt)}
                            </time>
                            {!notification.isRead && !selectMode && (
                                <button
                                    onClick={(e) => onMarkAsRead(notification._id, e)}
                                    className={`px-2 py-1 text-xs font-medium rounded opacity-0 group-hover:opacity-100 transition-opacity ${themeStyles.button}`}
                                    aria-label="Mark as read"
                                >
                                    Mark read
                                </button>
                            )}
                        </div>
                    </div>

                    {notification.type && (
                        <span className={`inline-block px-2 py-0.5 mt-2 text-xs font-medium rounded-full ${themeStyles.typeBadge}`}>
                            {notification.type}
                        </span>
                    )}
                </div>
            </Link>
        </div>
    );
};

// Main Component
const NotificationsPage = () => {
    const {
        notifications = [],
        fetchNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        unreadNotifications = 0,
    } = useContext(ShopContext);

    // State
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [filter, setFilter] = useState(FILTER_OPTIONS.ALL);
    const [selectedIds, setSelectedIds] = useState([]);
    const [selectMode, setSelectMode] = useState(false);
    const [error, setError] = useState(null);

    // Theme styles
    const themeStyles = {
        bg: 'bg-gray-50',
        card: 'bg-white border-gray-200',
        text: 'text-gray-900',
        textSecondary: 'text-gray-700',
        muted: 'text-gray-500',
        hover: 'hover:bg-orange-50',
        active: 'bg-orange-50',
        border: 'border-gray-200',
        button: 'border-orange-200 hover:bg-orange-50 text-orange-600',
        primaryButton: 'bg-orange-600 hover:bg-orange-700 text-white',
        selected: 'bg-orange-50',
        filterActive: 'bg-orange-100 text-orange-700 border-orange-200',
        filterInactive: 'text-gray-600 hover:bg-gray-100',
        typeBadge: 'bg-gray-100 text-gray-700'
    };

    // Derived state
    const filteredNotifications = useNotificationFilters(notifications, filter);
    const allSelected = useMemo(() => 
        filteredNotifications.length > 0 && selectedIds.length === filteredNotifications.length,
        [filteredNotifications.length, selectedIds.length]
    );

    // Load notifications
    const loadNotifications = useCallback(async (reset = false) => {
        if (loading || (!hasMore && !reset)) return;

        setLoading(true);
        setError(null);

        try {
            const currentPage = reset ? 1 : page;
            const result = await fetchNotifications?.(currentPage, NOTIFICATIONS_PER_PAGE);

            if (result?.hasMore === false) {
                setHasMore(false);
            }

            setPage(prev => reset ? 2 : prev + 1);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load notifications';
            setError(errorMessage);
            console.error('Failed to load notifications:', err);
        } finally {
            setLoading(false);
            setInitialLoading(false);
        }
    }, [fetchNotifications, loading, hasMore, page]);

    // Initial load
    useEffect(() => {
        loadNotifications(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Infinite scroll
    const loaderRef = useInfiniteScroll(
        () => loadNotifications(false),
        hasMore,
        loading
    );

    // Handlers
    const handleMarkAsRead = useCallback(async (id, e) => {
        e.preventDefault();
        e.stopPropagation();
        
        try {
            await markNotificationAsRead?.(id);
        } catch (err) {
            console.error('Failed to mark notification as read:', err);
        }
    }, [markNotificationAsRead]);

    const handleMarkAllAsRead = useCallback(async () => {
        try {
            await markAllNotificationsAsRead?.();
        } catch (err) {
            console.error('Failed to mark all as read:', err);
        }
    }, [markAllNotificationsAsRead]);

    const handleSelectAll = useCallback(() => {
        if (allSelected) {
            setSelectedIds([]);
            setSelectMode(false);
        } else {
            setSelectedIds(filteredNotifications.map(n => n._id));
            setSelectMode(true);
        }
    }, [filteredNotifications, allSelected]);

    const handleSelect = useCallback((id, e) => {
        e.preventDefault();
        e.stopPropagation();

        setSelectedIds(prev => {
            const isSelected = prev.includes(id);
            const newSelected = isSelected
                ? prev.filter(i => i !== id)
                : [...prev, id];
            
            setSelectMode(newSelected.length > 0);
            return newSelected;
        });
    }, []);

    const handleBulkMarkAsRead = useCallback(async () => {
        if (selectedIds.length === 0) return;

        try {
            await Promise.all(selectedIds.map(id => markNotificationAsRead?.(id)));
            setSelectedIds([]);
            setSelectMode(false);
        } catch (err) {
            console.error('Failed to bulk mark as read:', err);
        }
    }, [selectedIds, markNotificationAsRead]);

    const handleBulkDelete = useCallback(async () => {
        if (selectedIds.length === 0) return;
        
        // TODO: Implement bulk delete API
        console.warn('Bulk delete not implemented');
        setSelectedIds([]);
        setSelectMode(false);
    }, [selectedIds]);

    const handleExitSelectMode = useCallback(() => {
        setSelectMode(false);
        setSelectedIds([]);
    }, []);

    // Loading skeleton
    if (initialLoading) {
        return (
            <div className={`min-h-screen ${themeStyles.bg}`}>
                <div className="max-w-5xl px-4 py-8 mx-auto">
                    <div className="mb-6">
                        <div className="w-48 h-8 mb-2 bg-gray-200 rounded" />
                        <div className="w-64 h-4 bg-gray-200 rounded" />
                    </div>
                    <div className="overflow-hidden bg-white border shadow-sm rounded-xl">
                        {[...Array(5)].map((_, i) => (
                            <NotificationSkeleton key={i} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen ${themeStyles.bg}`}>
            <div className="max-w-5xl px-4 py-8 mx-auto">
                {/* Header */}
                <header className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className={`text-3xl font-bold ${themeStyles.text}`}>
                            Notifications
                        </h1>
                        <p className={`text-sm ${themeStyles.muted} mt-1`}>
                            {unreadNotifications} unread • {notifications.length} total
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Filter buttons */}
                        <div 
                            className="flex p-1 bg-gray-100 rounded-lg"
                            role="tablist"
                            aria-label="Notification filters"
                        >
                            {Object.values(FILTER_OPTIONS).map((filterOption) => (
                                <button
                                    key={filterOption}
                                    onClick={() => setFilter(filterOption)}
                                    role="tab"
                                    aria-selected={filter === filterOption}
                                    className={`px-3 py-1.5 text-sm font-medium rounded-md capitalize transition-colors ${
                                        filter === filterOption
                                            ? themeStyles.filterActive
                                            : `${themeStyles.filterInactive} ${themeStyles.muted}`
                                    }`}
                                >
                                    {filterOption}
                                </button>
                            ))}
                        </div>

                        {/* Action buttons */}
                        {selectMode ? (
                            <div className="flex gap-2">
                                <button
                                    onClick={handleBulkMarkAsRead}
                                    disabled={selectedIds.length === 0}
                                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                                        selectedIds.length === 0
                                            ? 'opacity-50 cursor-not-allowed'
                                            : themeStyles.button
                                    }`}
                                    aria-label={`Mark ${selectedIds.length} notifications as read`}
                                >
                                    Mark read ({selectedIds.length})
                                </button>
                                <button
                                    onClick={handleBulkDelete}
                                    disabled={selectedIds.length === 0}
                                    className="px-3 py-2 text-sm font-medium text-red-600 transition-colors border border-red-200 rounded-lg hover:bg-red-50"
                                    aria-label={`Delete ${selectedIds.length} notifications`}
                                >
                                    Delete ({selectedIds.length})
                                </button>
                                <button
                                    onClick={handleExitSelectMode}
                                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${themeStyles.button}`}
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={handleMarkAllAsRead}
                                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${themeStyles.button}`}
                                    aria-label="Mark all notifications as read"
                                >
                                    Mark all as read
                                </button>
                                <button
                                    onClick={() => setSelectMode(true)}
                                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${themeStyles.button}`}
                                    aria-label="Select notifications"
                                >
                                    Select
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                {/* Error state */}
                {error && (
                    <div className="p-4 mb-4 text-red-700 bg-red-100 border border-red-200 rounded-lg" role="alert">
                        <p className="text-sm font-medium">{error}</p>
                        <button 
                            onClick={() => loadNotifications(true)}
                            className="mt-2 text-sm font-medium text-red-700 underline hover:no-underline"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* Notifications list */}
                <div className={`overflow-hidden border rounded-xl shadow-sm ${themeStyles.card}`}>
                    {/* Select all bar */}
                    {selectMode && filteredNotifications.length > 0 && (
                        <div className={`flex items-center gap-3 p-3 border-b ${themeStyles.border} bg-gray-50`}>
                            <input
                                type="checkbox"
                                checked={allSelected}
                                onChange={handleSelectAll}
                                className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                                aria-label="Select all notifications"
                            />
                            <span className={`text-sm ${themeStyles.text}`}>
                                {selectedIds.length === 0
                                    ? 'Select notifications'
                                    : `Selected ${selectedIds.length} of ${filteredNotifications.length}`}
                            </span>
                        </div>
                    )}

                    {/* Notifications content */}
                    {filteredNotifications.length === 0 ? (
                        <EmptyState themeStyles={themeStyles} />
                    ) : (
                        <>
                            {filteredNotifications.map((notification) => (
                                <NotificationItem
                                    key={notification._id}
                                    notification={notification}
                                    selectMode={selectMode}
                                    isSelected={selectedIds.includes(notification._id)}
                                    onSelect={handleSelect}
                                    onMarkAsRead={handleMarkAsRead}
                                    themeStyles={themeStyles}
                                />
                            ))}

                            {/* Loading indicator */}
                            {hasMore && (
                                <div ref={loaderRef} className="p-4 text-center">
                                    {loading && <LoadingSpinner themeStyles={themeStyles} />}
                                </div>
                            )}

                            {/* End of list message */}
                            {!hasMore && notifications.length > 0 && (
                                <div className={`p-4 text-sm text-center border-t ${themeStyles.border} ${themeStyles.muted}`}>
                                    You've reached the end
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default React.memo(NotificationsPage);