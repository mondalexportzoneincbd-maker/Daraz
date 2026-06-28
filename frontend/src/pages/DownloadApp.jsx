// pages/DownloadApp.jsx
import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { motion } from 'framer-motion';
import {
  Smartphone,
  Tablet,
  Laptop,
  Download,
  QrCode,
  Star,
  Shield,
  Zap,
  Gift,
  Truck,
  CreditCard,
  RotateCcw,
  Headphones,
  Award,
  ChevronRight,
  Check,
  Copy,
  Share2,
  Camera,
  Search,
  Bell,
  MapPin,
  Clock,
  Package,
  Heart,
  MessageCircle,
  Users,
  TrendingUp,
  Sparkles,
  Rocket,
  Globe,
  Lock,
  Sun,
  Moon,
  Monitor,
  Wifi,
  Bluetooth,
  Battery,
  Volume2,
  Mic,
  DownloadCloud,
  UploadCloud,
  Cloud,
  Database,
  HardDrive,
  Cpu,
  Thermometer,
  Wind,
  Droplet,
  Coffee,
  Pizza,
  Bike,
  Car,
  Bus,
  Train,
  Plane,
  Ship,
  Anchor,
  Compass,
  Navigation,
  Flag,
  Medal,
  Trophy,
  PartyPopper,
  Flame,
  Activity,
  ShoppingCart,
  Store,
  Package as PackageIcon,
  Clock as ClockIcon,
  Calendar,
  CreditCard as CreditCardIcon,
  DollarSign,
  Percent,
  Tag,
  Bookmark,
  Grid,
  List,
  LayoutGrid,
  Layers,
  Wifi as WifiIcon,
  Bluetooth as BluetoothIcon,
  Battery as BatteryIcon,
  Volume2 as Volume2Icon,
  Mic as MicIcon,
  DownloadCloud as DownloadCloudIcon,
  UploadCloud as UploadCloudIcon,
  Cloud as CloudIcon,
  CloudOff,
  Database as DatabaseIcon,
  HardDrive as HardDriveIcon,
  Cpu as CpuIcon,
  Thermometer as ThermometerIcon,
  Wind as WindIcon,
  Droplet as DropletIcon,
  Coffee as CoffeeIcon,
  Pizza as PizzaIcon,
  Bike as BikeIcon,
  Car as CarIcon,
  Bus as BusIcon,
  Train as TrainIcon,
  Plane as PlaneIcon,
  Ship as ShipIcon,
  Anchor as AnchorIcon,
  Compass as CompassIcon,
  Navigation as NavigationIcon,
  Flag as FlagIcon,
  Medal as MedalIcon,
  Trophy as TrophyIcon,
  PartyPopper as PartyPopperIcon,
  Flame as FlameIcon,
  Activity as ActivityIcon,
  Apple,
  Chrome,
  Play,
} from 'lucide-react';
import { FaApple, FaGooglePlay, FaWindows, FaAndroid } from 'react-icons/fa';
import { SiAppstore, SiGoogleplay } from 'react-icons/si';
import { IoQrCodeOutline } from 'react-icons/io5';

const DownloadApp = () => {
  const { theme = 'light' } = useContext(ShopContext);
  const [activeTab, setActiveTab] = useState('ios');
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadCount, setDownloadCount] = useState(15234);
  const [rating, setRating] = useState(4.8);
  const [reviews, setReviews] = useState(12453);

  // Simulate increasing download count
  useEffect(() => {
    const interval = setInterval(() => {
      setDownloadCount(prev => prev + Math.floor(Math.random() * 3));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Theme styles
  const themeStyles = {
    dark: {
      bg: 'bg-gray-900',
      card: 'bg-gray-800',
      border: 'border-gray-700',
      text: {
        primary: 'text-gray-100',
        secondary: 'text-gray-400',
        muted: 'text-gray-500'
      },
      button: {
        primary: 'bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white',
        secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300'
      },
      input: 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400',
      iconBg: 'bg-gray-700'
    },
    light: {
      bg: 'bg-white',
      card: 'bg-white',
      border: 'border-gray-200',
      text: {
        primary: 'text-gray-900',
        secondary: 'text-gray-600',
        muted: 'text-gray-500'
      },
      button: {
        primary: 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      },
      input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-400',
      iconBg: 'bg-gray-100'
    }
  };

  const currentTheme = themeStyles[theme];

  const appFeatures = [
    { icon: Zap, title: 'Lightning Fast', desc: '2x faster than mobile web' },
    { icon: Gift, title: 'Exclusive App Offers', desc: 'Get app-only discounts' },
    { icon: Bell, title: 'Push Notifications', desc: 'Real-time order updates' },
    { icon: Camera, title: 'Scan & Search', desc: 'Find products by image' },
    { icon: MapPin, title: 'Track Delivery', desc: 'Live order tracking' },
    { icon: Shield, title: 'Secure Payments', desc: 'Biometric authentication' },
    { icon: Heart, title: 'Wishlist Sync', desc: 'Save items across devices' },
    { icon: MessageCircle, title: 'In-app Chat', desc: '24/7 customer support' },
  ];

  const appStats = [
    { icon: Download, label: 'Downloads', value: downloadCount.toLocaleString() },
    { icon: Star, label: 'App Store Rating', value: rating },
    { icon: Users, label: 'Active Users', value: '2.5M+' },
    { icon: Award, label: 'Awards', value: '12+' },
  ];

  const screenshots = [
    { id: 1, url: '/image/Oikkora2.png', caption: 'Home Screen' },
    { id: 2, url: '/image/Oikkora2.png', caption: 'Product Listing' },
    { id: 3, url: '/image/Oikkora2.png', caption: 'Product Details' },
    { id: 4, url: '/image/Oikkora2.png', caption: 'Shopping Cart' },
    { id: 5, url: '/image/Oikkora2.png', caption: 'Checkout' },
    { id: 6, url: '/image/Oikkora2.png', caption: 'Order Tracking' },
  ];

  const faqs = [
    {
      q: "Is the app free to download?",
      a: "Yes, the Daraz app is completely free to download on both iOS and Android platforms."
    },
    {
      q: "What are the minimum requirements?",
      a: "iOS 12.0 or later for iPhone, Android 5.0 (Lollipop) or later for Android devices."
    },
    {
      q: "Can I use the same account on multiple devices?",
      a: "Yes, you can log in to your account on multiple devices. Your data syncs automatically."
    },
    {
      q: "Is it safe to make payments through the app?",
      a: "Absolutely! We use bank-grade encryption and support biometric authentication for secure payments."
    }
  ];

  const handleCopyLink = () => {
    navigator.clipboard.writeText('https://daraz.app/download');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Download Daraz App',
          text: 'Shop millions of products on the Daraz app!',
          url: 'https://daraz.app/download',
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${currentTheme.bg}`}>
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute top-0 right-0 w-64 h-64 translate-x-32 -translate-y-32 rounded-full bg-white/10"></div>
        <div className="absolute bottom-0 left-0 -translate-x-48 translate-y-48 rounded-full w-96 h-96 bg-white/10"></div>
        
        <div className="relative px-4 py-16 mx-auto max-w-7xl sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <h1 className="mb-4 text-4xl font-bold text-white sm:text-5xl md:text-6xl">
                Download the <br />
                <span className="text-yellow-300">App</span>
              </h1>
              <p className="max-w-lg mx-auto mb-8 text-xl text-white/90 lg:mx-0">
                Shop smarter, faster, and better with our mobile app. Get exclusive deals and real-time updates.
              </p>

              {/* Stats */}
              <div className="flex flex-wrap justify-center gap-6 mb-8 lg:justify-start">
                {appStats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-sm text-white/80">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Download Buttons */}
              <div className="flex flex-wrap justify-center gap-4 lg:justify-start">
                <a
                  href="#"
                  className="flex items-center gap-3 px-6 py-3 text-white transition-colors bg-black rounded-xl hover:bg-gray-900"
                >
                  <FaApple size={28} />
                  <div className="text-left">
                    <div className="text-xs">Download on the</div>
                    <div className="text-lg font-semibold">App Store</div>
                  </div>
                </a>
                <a
                  href="#"
                  className="flex items-center gap-3 px-6 py-3 text-white transition-colors bg-black rounded-xl hover:bg-gray-900"
                >
                  <FaGooglePlay size={24} />
                  <div className="text-left">
                    <div className="text-xs">Get it on</div>
                    <div className="text-lg font-semibold">Google Play</div>
                  </div>
                </a>
              </div>

              {/* QR Code Toggle */}
              <div className="flex items-center justify-center gap-4 mt-6 lg:justify-start">
                <button
                  onClick={() => setShowQR(!showQR)}
                  className="flex items-center gap-2 text-white/90 hover:text-white"
                >
                  <IoQrCodeOutline size={20} />
                  <span>Scan QR Code</span>
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 text-white/90 hover:text-white"
                >
                  <Share2 size={18} />
                  <span>Share</span>
                </button>
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-2 text-white/90 hover:text-white"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>

              {/* QR Code Modal */}
              {showQR && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute p-4 mt-4 transform -translate-x-1/2 bg-white shadow-xl left-1/2 rounded-xl"
                >
                  <QRCode value="https://daraz.app/download" size={150} />
                  <p className="mt-2 text-sm text-gray-600">Scan to download</p>
                </motion.div>
              )}
            </motion.div>

            {/* Right - App Mockup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative mx-auto w-64 h-[500px] bg-gray-900 rounded-[40px] border-8 border-gray-800 shadow-2xl overflow-hidden">
                <div className="absolute top-0 w-24 h-6 transform -translate-x-1/2 bg-black left-1/2 rounded-b-xl"></div>
                <div className="absolute w-8 h-8 bg-orange-500 rounded-full top-8 left-4"></div>
                <div className="absolute w-16 h-4 bg-gray-700 rounded-full top-8 right-4"></div>
                <div className="absolute h-32 top-20 left-4 right-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl"></div>
                <div className="absolute grid grid-cols-2 gap-2 top-40 left-4 right-4">
                  <div className="h-20 bg-gray-800 rounded-lg"></div>
                  <div className="h-20 bg-gray-800 rounded-lg"></div>
                  <div className="h-20 bg-gray-800 rounded-lg"></div>
                  <div className="h-20 bg-gray-800 rounded-lg"></div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="px-4 py-16 mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h2 className={`text-3xl font-bold mb-4 ${currentTheme.text.primary}`}>
            Why Choose Our App?
          </h2>
          <p className={`text-lg ${currentTheme.text.secondary} max-w-2xl mx-auto`}>
            Experience shopping like never before with these amazing features
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {appFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className={`p-6 rounded-xl border transition-all hover:shadow-lg ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-700 hover:border-gray-600' 
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className={`inline-flex p-3 mb-4 rounded-lg ${currentTheme.iconBg}`}>
                <feature.icon className={`w-6 h-6 ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`} />
              </div>
              <h3 className={`text-lg font-semibold mb-2 ${currentTheme.text.primary}`}>
                {feature.title}
              </h3>
              <p className={`text-sm ${currentTheme.text.secondary}`}>{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Platform Tabs */}
      <div className={`max-w-7xl mx-auto px-4 py-16 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <div className="mb-8 text-center">
          <h2 className={`text-3xl font-bold mb-4 ${currentTheme.text.primary}`}>
            Available on All Platforms
          </h2>
          <p className={`text-lg ${currentTheme.text.secondary}`}>
            Choose your preferred platform
          </p>
        </div>

        <div className="flex justify-center gap-4 mb-8">
          {[
            { id: 'ios', label: 'iOS', icon: FaApple },
            { id: 'android', label: 'Android', icon: FaAndroid },
            { id: 'windows', label: 'Windows', icon: FaWindows },
          ].map((platform) => (
            <button
              key={platform.id}
              onClick={() => setActiveTab(platform.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                activeTab === platform.id
                  ? 'bg-orange-500 text-white'
                  : theme === 'dark'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <platform.icon size={20} />
              {platform.label}
            </button>
          ))}
        </div>

        <div className={`p-8 rounded-xl border ${
          theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <h3 className={`text-2xl font-bold mb-4 ${currentTheme.text.primary}`}>
                {activeTab === 'ios' && 'Download for iPhone'}
                {activeTab === 'android' && 'Download for Android'}
                {activeTab === 'windows' && 'Download for Windows'}
              </h3>
              <ul className="mb-6 space-y-3">
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span className={currentTheme.text.secondary}>Version 3.2.1</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span className={currentTheme.text.secondary}>Size: 45 MB</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span className={currentTheme.text.secondary}>Updated: March 2024</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span className={currentTheme.text.secondary}>Languages: English, বাংলা</span>
                </li>
              </ul>
              <a
                href="#"
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold ${currentTheme.button.primary}`}
              >
                <Download size={20} />
                Download Now
              </a>
            </div>
            <div className="text-center">
              
              <p className={`mt-4 text-sm ${currentTheme.text.secondary}`}>
                Scan to download for {activeTab}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* App Screenshots */}
      <div className="px-4 py-16 mx-auto max-w-7xl">
        <h2 className={`text-3xl font-bold mb-8 text-center ${currentTheme.text.primary}`}>
          App Screenshots
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {screenshots.map((screenshot) => (
            <div
              key={screenshot.id}
              className={`aspect-[9/19] rounded-xl border overflow-hidden ${
                theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-100 border-gray-200'
              }`}
            >
              <div className="flex items-center justify-center w-full h-full p-2 text-xs text-center text-white bg-gradient-to-b from-orange-500 to-orange-600">
                {screenshot.caption}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div className={`max-w-3xl mx-auto px-4 py-16 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-3xl font-bold mb-8 text-center ${currentTheme.text.primary}`}>
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`p-6 rounded-xl border ${
                theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'
              }`}
            >
              <h3 className={`text-lg font-semibold mb-2 ${currentTheme.text.primary}`}>
                {faq.q}
              </h3>
              <p className={currentTheme.text.secondary}>{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="px-4 py-16 mx-auto max-w-7xl">
        <div className="p-8 text-center bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl md:p-12">
          <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
            Ready to Start Shopping?
          </h2>
          <p className="max-w-2xl mx-auto mb-8 text-xl text-white/90">
            Download the app now and get exclusive app-only offers!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="#"
              className="flex items-center gap-3 px-8 py-4 text-white transition-colors bg-black rounded-xl hover:bg-gray-900"
            >
              <FaApple size={28} />
              <div className="text-left">
                <div className="text-xs">Download on the</div>
                <div className="text-lg font-semibold">App Store</div>
              </div>
            </a>
            <a
              href="#"
              className="flex items-center gap-3 px-8 py-4 text-white transition-colors bg-black rounded-xl hover:bg-gray-900"
            >
              <FaGooglePlay size={24} />
              <div className="text-left">
                <div className="text-xs">Get it on</div>
                <div className="text-lg font-semibold">Google Play</div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DownloadApp;