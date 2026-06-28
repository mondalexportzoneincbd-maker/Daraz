import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from '../utils/axiosConfig';
import { BACKEND_URL } from '../constants/appConstants';

const LAST_SEEN_KEY = 'adminNotificationsLastSeenAt';
const AdminNotificationContext = createContext(null);

const getStoredSeenDate = () => {
    const value = localStorage.getItem(LAST_SEEN_KEY);
    if (!value) return null;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const AdminNotificationProvider = ({ children }) => {
    const [users, setUsers] = useState([]);
    const [history, setHistory] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [sending, setSending] = useState(false);
    const [lastSeenAt, setLastSeenAt] = useState(() => getStoredSeenDate());

    const fetchUsers = useCallback(async () => {
        try {
            setLoadingUsers(true);
            const res = await axios.get(`${BACKEND_URL}/api/admin/all-users`);
            if (res.data?.success) {
                setUsers(res.data.users || []);
            }
        } finally {
            setLoadingUsers(false);
        }
    }, []);

    const fetchHistory = useCallback(async () => {
        try {
            setLoadingHistory(true);
            const res = await axios.get(`${BACKEND_URL}/api/admin/notifications/history?limit=50`);
            if (res.data?.success) {
                setHistory(res.data.notifications || []);
            }
            return res.data;
        } finally {
            setLoadingHistory(false);
        }
    }, []);

    const sendNotification = useCallback(async (payload) => {
        setSending(true);
        try {
            const formData = new FormData();
            formData.append('title', payload.title);
            formData.append('message', payload.message);
            formData.append('type', payload.type);
            formData.append('target', payload.target);
            formData.append('link', payload.link || '');
            formData.append('userIds', JSON.stringify(payload.userIds || []));

            if (payload.image) {
                formData.append('image', payload.image);
            }

            const res = await axios.post(`${BACKEND_URL}/api/admin/notifications/send`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (res.data?.success) {
                await fetchHistory();
            }

            return res.data;
        } finally {
            setSending(false);
        }
    }, [fetchHistory]);

    const markNotificationsSeen = useCallback(() => {
        const now = new Date();
        setLastSeenAt(now);
        localStorage.setItem(LAST_SEEN_KEY, now.toISOString());
    }, []);

    useEffect(() => {
        fetchUsers();
        fetchHistory();
    }, [fetchUsers, fetchHistory]);

    const unreadCount = useMemo(() => {
        if (!lastSeenAt) return history.length;
        return history.filter((item) => new Date(item.createdAt) > lastSeenAt).length;
    }, [history, lastSeenAt]);

    const value = useMemo(() => ({
        users,
        history,
        unreadCount,
        loadingUsers,
        loadingHistory,
        sending,
        fetchUsers,
        fetchHistory,
        sendNotification,
        markNotificationsSeen,
    }), [users, history, unreadCount, loadingUsers, loadingHistory, sending, fetchUsers, fetchHistory, sendNotification, markNotificationsSeen]);

    return <AdminNotificationContext.Provider value={value}>{children}</AdminNotificationContext.Provider>;
};

export const useAdminNotifications = () => {
    const context = useContext(AdminNotificationContext);
    if (!context) {
        throw new Error('useAdminNotifications must be used within AdminNotificationProvider');
    }
    return context;
};