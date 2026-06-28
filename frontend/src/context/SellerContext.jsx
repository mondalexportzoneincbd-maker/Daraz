// context/SellerContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { ShopContext } from './ShopContext';
import { getSocket } from '../hooks/useSocket';

export const SellerContext = createContext(null);

export const SellerProvider = ({ children }) => {
  const shopContext = useContext(ShopContext);

  const token = shopContext?.token;
  // Option 1: Direct assignment with multiple fallbacks
  const backendUrl = shopContext?.backendUrl
    || (import.meta.env.DEV
      ? 'http://localhost:4000'
      : 'https://daraz-backend-16pn.onrender.com');
  const user = shopContext?.user;

  const [sellerStatus, setSellerStatus] = useState(null);
  const [sellerInfo, setSellerInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sellerStatusLoaded, setSellerStatusLoaded] = useState(false);
  const [showSellerModal, setShowSellerModal] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [sellerDeletedBySelf, setSellerDeletedBySelf] = useState(false);
  const dashboardFetchedRef = React.useRef(false);

  // Fetch seller status when user logs in
  useEffect(() => {
    if (token && user) {
      setSellerStatusLoaded(false);
      fetchSellerStatus();
    } else {
      setSellerStatus(null);
      setSellerInfo(null);
      setSellerDeletedBySelf(false);
      setSellerStatusLoaded(true);
    }
  }, [token, user]);

  useEffect(() => {
    if (!token || !user?._id || !backendUrl) return;

    const socket = getSocket(token, backendUrl);
    if (!socket) return;

    socket.emit('notification:join', { userId: user._id });

    const onSellerStatusUpdated = async (payload = {}) => {
      setSellerStatus(payload.status || null);
      await fetchSellerStatus();
    };

    socket.on('seller:status_updated', onSellerStatusUpdated);

    return () => {
      socket.off('seller:status_updated', onSellerStatusUpdated);
    };
  }, [token, user?._id, backendUrl]);

  useEffect(() => {
    if (!token || !user?._id || !backendUrl) return;
    if (sellerStatus !== 'pending') return;

    const intervalId = setInterval(() => {
      fetchSellerStatus();
    }, 10000);

    return () => clearInterval(intervalId);
  }, [token, user?._id, backendUrl, sellerStatus]);

  const fetchSellerStatus = async () => {
    if (!token || !backendUrl) {
      setSellerStatusLoaded(true);
      return;
    }

    try {
      setLoading(true);


      const response = await axios.get(`${backendUrl}/api/seller/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });



      if (response.data.success) {
        // Check different possible response structures
        if (response.data.seller) {
          // Structure: { success: true, seller: { ... } }
          setSellerStatus(response.data.seller.status);
          setSellerInfo(response.data.seller);
          setSellerDeletedBySelf(false);
        } else if (response.data.status) {
          // Structure: { success: true, status: 'pending', sellerInfo: { ... } }
          setSellerStatus(response.data.status);
          setSellerInfo(response.data.sellerInfo);
          setSellerDeletedBySelf(false);
        } else {
          // Default case
          setSellerStatus(null);
          setSellerInfo(null);
          setSellerDeletedBySelf(Boolean(response.data.deletedBySelf));
        }
      }
    } catch (error) {
      console.error('Error fetching seller status:', error);
      // Don't show error toast for 404 as it might be first-time user
      if (error.response?.status !== 404) {
        console.error('Unexpected error:', error);
      }
    } finally {
      setLoading(false);
      setSellerStatusLoaded(true);
    }
  };

  const fetchDashboardData = async () => {
    if (dashboardFetchedRef.current) return;

    dashboardFetchedRef.current = true;

    try {
      const res = await axios.get(`${backendUrl}/api/seller/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setDashboardData(res.data.dashboard);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const openSellerModal = () => {

    if (!user) {

      window.location.href = '/auth/sign-in?redirect=seller';
      return;
    }

    setShowSellerModal(true);
  };

  const closeSellerModal = () => {

    setShowSellerModal(false);
  };

  const value = {
    sellerStatus,
    sellerInfo,
    sellerDeletedBySelf,
    dashboardData,
    loading,
    sellerStatusLoaded,
    showSellerModal,
    fetchDashboardData,
    openSellerModal,
    closeSellerModal,
    fetchSellerStatus
  };

  return (
    <SellerContext.Provider value={value}>
      {children}
    </SellerContext.Provider>
  );
}