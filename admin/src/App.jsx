import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import { BACKEND_URL, CURRENCY } from './constants/appConstants';
import AddProduct from "./pages/AddProduct";
import List from "./pages/List";
import Orders from "./pages/Orders";
import Login from "./components/Login";
import AdminVerificationPanel from "./pages/AdminVerificationPanel";
import BanUnbanPanel from "./pages/AdminBanPanel";
import AdminLayout from "./pages/AdminLayout";
import { toast } from "react-toastify";
import CustomToastContainer from "./components/CustomToastContainer";
import "react-toastify/dist/ReactToastify.css";
import RecentLogins from './pages/RecentLogins';
import CouponAdmin from "./components/CouponAdmin";
import AdminUnlockPanel from './pages/AdminUnlockPanel';
import Analytics from './pages/Analytics';
import BirthdayList from './pages/BirthdayList';
import LowStockAlerts from './pages/LowStockAlerts';
import OrderTimeline from './pages/OrderTimeline';
import Chat from './pages/Chat';
import SellerReviews from "./pages/SellerReviews";
import AdminWithdrawals from './pages/AdminWithdrawals';
import ManagePromotionsBanners from './pages/ManagePromotionsBanners';
import CustomerReview from "./pages/CustomerReview";
import InventoryManagement from './pages/InventoryManagement';
import FraudDetection from './pages/FraudDetection';
import SponsoredAdsAdmin from './pages/SponsoredAdsAdmin';
import SecurityCenter from './pages/SecurityCenter';
import Notifications from './pages/Notifications';
import AdminUserInformation from "./pages/AdminUserInformation";
import AdminAccounts from "./pages/AdminAccounts";
import { AdminNotificationProvider } from './context/AdminNotificationContext';
import Dashboard from './pages/Dashboard';
import JobApplications from "./pages/JobApplications";
import MembershipReviews from "./pages/MembershipReviews";

const App = () => {
  const [token, setToken] = useState(
    localStorage.getItem("adminToken") || sessionStorage.getItem("adminToken") || ""
  );
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      const hasPersistentAdminToken = !!localStorage.getItem("adminToken");
      if (hasPersistentAdminToken) {
        localStorage.setItem("adminToken", token);
      } else {
        sessionStorage.setItem("adminToken", token);
      }
    }
    if (!token && window.location.pathname !== "/login") {
      navigate("/login");
    }
  }, [token, navigate]);

  const handleLogout = () => {
    setToken("");
    localStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminToken");
    toast.info("Logged out successfully");
    navigate("/login");
  };

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <CustomToastContainer />
      <Routes>
        {!token ? (
          <>
            <Route path="/login" element={<Login setToken={setToken} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            {/* Redirect from root to /admin/dashbo */}
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

            {/* Admin routes wrapped with AdminNotificationProvider */}
            <Route
              path="/admin"
              element={
                <AdminNotificationProvider>
                  <AdminLayout setToken={setToken} />
                </AdminNotificationProvider>
              }
            >
              <Route index element={<Navigate to="add" replace />} />
              <Route path="dashboard" element={<Dashboard token={token} />} />
              <Route path="add" element={<AddProduct token={token} />} />
              <Route path="list" element={<List token={token} />} />
              <Route path="orders" element={<Orders token={token} />} />
              <Route path="order-timeline" element={<OrderTimeline />} />
              <Route path="verification-requests" element={<AdminVerificationPanel token={token} />} />
              <Route path="ban-unban" element={<BanUnbanPanel token={token} />} />
              <Route path="unlock-users" element={<AdminUnlockPanel token={token} />} />
              <Route path="coupons" element={<CouponAdmin token={token} />} />
              <Route path="seller-reviews" element={<SellerReviews token={token} />} />
              <Route path="job-applications" element={<JobApplications />} />
              <Route path="analytics" element={<Analytics token={token} />} />
              <Route path="low-stock" element={<LowStockAlerts token={token} />} />
              <Route path="inventory" element={<InventoryManagement token={token} />} />
               <Route path="recent-logins" element={<RecentLogins token={token} />} />
              <Route path="birthdays" element={<BirthdayList token={token} />} />
              <Route path="chat" element={<Chat />} />
              <Route path="withdrawals" element={<AdminWithdrawals token={token} />} />
              <Route path="promotions-banners" element={<ManagePromotionsBanners token={token} />} />
              <Route path="membership-reviews" element={<MembershipReviews token={token} />} />
              <Route path="customer-review" element={<CustomerReview token={token} />} />
              <Route path="fraud-detection" element={<FraudDetection token={token} />} />
              <Route path="sponsored-ads" element={<SponsoredAdsAdmin />} />
              <Route path="security-center" element={<SecurityCenter />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="user-information" element={<AdminUserInformation />} />
              <Route path="admin-accounts" element={<AdminAccounts token={token} />} />
            </Route>

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </>
        )}
      </Routes>
    </div>
  );
};

export default App;