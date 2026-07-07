
import { Routes, Route, useLocation } from 'react-router-dom';
import { useContext, useEffect } from 'react';
import { ShopContext } from './context/ShopContext';
import { SellerProvider } from './context/SellerContext';
import TokenRefresh from './components/TokenRefresh';
import Loading from './components/Loading';
import Home from './pages/Home';
import Collection from './pages/Collection';
import About from './pages/About';
import Contact from './pages/Contact';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Login from './pages/Login';
import PlaceOrder from './pages/PlaceOrder';
import Orders from './pages/Orders';
import TrackOrder from './pages/TrackOrder';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ApplyJobForm from './components/ApplyJobForm';
import SearchBar from './components/SearchBar';
import CustomToastContainer from './components/CustomToastContainer';
import EmailVerify from './pages/EmailVerify';
import ResetPassword from './pages/ResetPassword';
import RequestBadge from "./pages/RequestBadge";
import MyProfile from './pages/MyProfile';
import BannedPage from './pages/BannedPage';
import Wishlist from './pages/Wishlist';
import Wallet from './pages/Wallet';
import PrivateRoute from './components/PrivateRoute';
import CouponSection from './components/CouponSection';
import ChatWidget from './components/ChatWidget';
import HelpCenter from './pages/HelpCenter';
import DownloadApp from './pages/DownloadApp';
import SellerDashboard from './components/SellerDashboard';
import SellerAddProduct from './pages/SellerAddProduct';
import RulesAndRegulations from './pages/RulesAndRegulations';
import FirstVisitPopup from './components/FirstVisitPopup';
import LanguageCurrencySelector from './components/LanguageCurrencySelector';
import SellerSearch from './pages/SellerSearch';
import SellerStore from './pages/SellerStore';
import AffiliateDashboard from './pages/AffiliateDashboard';
import SponsoredAdsSeller from './pages/SponsoredAdsSeller';
import DynamicProductPage from './pages/DynamicProductPage';
import SocialAuthCallback from './pages/SocialAuthCallback';
import NotificationsPage from './pages/NotificationsPage';
import NotificationDetails from './pages/NotificationDetails';
import FlashSale from './pages/FlashSale';
import Membership from './pages/Membership';

const App = () => {
  const { userLoading, setTheme } = useContext(ShopContext);
  const location = useLocation();

  // Force light theme on component mount
  useEffect(() => {
    // Override the theme to 'light' regardless of context value
    if (setTheme) {
      setTheme('light');
    }

    // Apply light theme to HTML root element
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');

    // Set background color directly on body
    document.body.style.backgroundColor = '#ffffff';
    document.body.style.color = '#000000';

    // Cleanup function
    return () => {
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    };
  }, [setTheme]);

  useEffect(() => {
    const canonicalHref = `${window.location.origin}${location.pathname}${location.search}`;
    let canonicalTag = document.querySelector('link[rel="canonical"]');

    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }

    canonicalTag.setAttribute('href', canonicalHref);
  }, [location.pathname, location.search]);

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="flex flex-col items-center gap-3">
          <Loading fullScreen={false} />
          <span className="text-sm font-light text-gray-600">Initializing</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full min-h-screen overflow-x-hidden text-gray-900 transition-colors duration-300 bg-white max-w-none">
      <CustomToastContainer />

      {/* Navbar and SearchBar can control their own padding */}
      <div className="w-full">

        <Navbar />
        <SearchBar />
      </div>

      <TokenRefresh />

      {/* Main content area - full width with no constraints */}
      <main className="flex-1 w-full bg-white max-w-none">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/boutique" element={<Collection />} />
          <Route path="/category/:categorySlug" element={<Collection />} />
          <Route path="/category/:categorySlug/:subCategorySlug" element={<Collection />} />
          <Route path="/careers/apply" element={<PrivateRoute element={<ApplyJobForm />} />} />
          <Route path="/our-story" element={<About />} />
          <Route path="/get-in-touch" element={<Contact />} />

          <Route path="/products/:productId" element={<Product />} />
          <Route path="/product/:id" element={<DynamicProductPage />} />

          <Route path="/help/help-center" element={<HelpCenter />} />
          <Route path="/download/app" element={<DownloadApp />} />
          <Route path="/rules-and-regulations/all" element={<RulesAndRegulations />} />

          {/* Authentication Routes */}
          <Route path="/auth/sign-in" element={<Login />} />
          <Route path="/auth/verify-email" element={<EmailVerify />} />
          <Route path="/auth/reset-password" element={<ResetPassword />} />
          <Route path="/auth/google/callback" element={<SocialAuthCallback provider="google" />} />
          <Route path="/auth/facebook/callback" element={<SocialAuthCallback provider="facebook" />} />

          {/* Private Routes */}
          <Route path="/my-bag" element={<PrivateRoute element={<Cart />} />} />
          <Route path="/checkout/place-order" element={<PrivateRoute element={<PlaceOrder />} />} />
          <Route path="/my-orders" element={<PrivateRoute element={<Orders />} />} />
          <Route path="/seller/dashboard" element={<PrivateRoute element={<SellerDashboard />} />} />
           <Route path="/seller/dashboard/add-product" element={<PrivateRoute element={<SellerAddProduct />} />} />
          <Route path="/my-orders/:id/track" element={<PrivateRoute element={<TrackOrder />} />} />
          <Route path="/my-account/profile" element={<PrivateRoute element={<MyProfile />} />} />
          <Route path="/my-account/vouchers" element={<PrivateRoute element={<CouponSection />} />} />
          <Route path="/my-account/loyalty-badge" element={<RequestBadge />} />
          <Route path="/my-account/membership" element={<PrivateRoute element={<Membership />} />} />
          <Route path="/my-account/wishlist" element={<PrivateRoute element={<Wishlist />} />} />
          <Route path="/my-account/wallet" element={<PrivateRoute element={<Wallet />} />} />
          <Route path="/my-account/affiliate" element={<PrivateRoute element={<AffiliateDashboard />} />} />
          <Route path="/my-account/notifications" element={<PrivateRoute element={<NotificationsPage />} />} />
          <Route path="/my-account/notifications/:id" element={<PrivateRoute element={<NotificationDetails />} />} />
          <Route path="/seller/sponsored-ads" element={<PrivateRoute element={<SponsoredAdsSeller />} />} />


          {/* Special Pages */}
          <Route path="/banned" element={<BannedPage />} />
          <Route path="/flash-sale" element={<FlashSale />} />
          <Route path="/flash-sales" element={<FlashSale />} />
          <Route path="/marketplace" element={<Collection />} />
          <Route path="/collections" element={<Collection />} />
          <Route path="/sellers" element={<SellerSearch />} />
          <Route path="/sellers/:sellerId" element={<SellerStore />} />
          <Route path="/shopping-bag" element={<PrivateRoute element={<Cart />} />} />

        </Routes>
      </main>

      <Footer />
      <ChatWidget />
      <FirstVisitPopup />
    </div>
  );
};

export default App;