
import React, { useState, useEffect, useRef } from 'react';
import {
  IoMenu,
  IoClose,
  IoLogOut,
  IoNotifications,
  IoPerson,
  IoSearch,
  IoCog,
  IoChevronDown,
  IoMoon,
  IoSunny,
  IoHelpCircle,
  IoShieldCheckmark,
  IoStatsChart,
  IoRocket,
  IoAddCircle,
  IoList,
  IoGift,
  IoAlertCircle,
  IoCalendar,
  IoLockOpen
} from 'react-icons/io5';
import { assets } from '../assets/assets';
import { NavLink, useLocation } from 'react-router-dom';

const Navbar = ({ setToken, toggleSidebar, darkMode, setDarkMode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [hasNotifications, setHasNotifications] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  const notifications = [
    { id: 1, text: "New order received from John Doe", time: "2 min ago", type: "order", unread: true },
    { id: 2, text: "Low stock alert for Product X", time: "15 min ago", type: "alert", unread: false },
    { id: 3, text: "New user registered", time: "1 hour ago", type: "user", unread: false },
    { id: 4, text: "System backup completed", time: "3 hours ago", type: "system", unread: false }
  ];

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isProfileDropdownOpen && profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
      if (isNotificationsOpen && notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isProfileDropdownOpen, isNotificationsOpen]);

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminToken');
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const navLinks = [
    { to: "/admin/add", label: "Add Products", icon: <IoAddCircle size={18} /> },
    { to: "/admin/list", label: "List Products", icon: <IoList size={18} /> },
    { to: "/admin/coupons", label: "Manage Coupons", icon: <IoGift size={18} /> },
    { to: "/admin/low-stock", label: "Low Stock Alerts", icon: <IoAlertCircle size={18} />, badge: "3" },
    { to: "/admin/recent-logins", label: "Recent Logins", icon: <IoLockOpen size={18} /> },
    { to: "/admin/birthdays", label: "Birthdays", icon: <IoCalendar size={18} />, badge: "12" },
  ];

  const NotificationDropdown = () => (
    <div
      ref={notificationsRef}
      className="absolute right-0 z-50 mt-2 bg-white border border-gray-200 shadow-2xl top-full w-80 dark:bg-gray-800 rounded-xl dark:border-gray-700"
    >
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
          <span className="px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full dark:bg-blue-900 dark:text-blue-200">
            {notifications.filter(n => n.unread).length} new
          </span>
        </div>
      </div>
      <div className="overflow-y-auto max-h-96">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 ${notification.unread ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
          >
            <div className="flex gap-3">
              <div className={`flex-shrink-0 w-2 h-2 mt-2 rounded-full ${notification.type === 'order' ? 'bg-green-500' :
                notification.type === 'alert' ? 'bg-red-500' :
                  notification.type === 'user' ? 'bg-blue-500' : 'bg-purple-500'
                }`} />
              <div className="flex-1">
                <p className="text-sm text-gray-900 dark:text-white">{notification.text}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{notification.time}</p>
              </div>
              {notification.unread && (
                <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full" />
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-b-xl">
        <button className="w-full py-2 text-sm font-medium text-blue-600 transition-colors dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
          Mark all as read
        </button>
      </div>
    </div>
  );

  return (
    <>
      <nav className={` sticky top-0 z-50 transition-all duration-300 ${scrolled
        }`}>
        <div className="flex items-center justify-between px-4 md:px-6">
          {/* Left section: Menu toggle and logo */}
          <div className="flex items-center gap-4">
            {/* Sidebar toggle */}
            <button
              onClick={toggleSidebar}
              className="p-2 transition-all rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden"
              aria-label="Toggle sidebar"
            >
              <IoMenu size={24} className="text-gray-600 dark:text-gray-300" />
            </button>

            {/* Logo */}
          </div>

          {/* Right section: Actions */}
          <div className="flex items-center gap-3">

            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 transition-all rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ?
                <IoClose size={24} className="text-gray-600 dark:text-gray-300" /> :
                <IoMenu size={24} className="text-gray-600 dark:text-gray-300" />
              }
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="absolute right-0 top-16 w-80 h-[calc(100vh-4rem)] bg-white dark:bg-gray-800 shadow-2xl overflow-y-auto transform transition-transform duration-300" onClick={e => e.stopPropagation()}>
              {/* Mobile header */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600">
                    <IoPerson className="text-white" size={24} />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-800 dark:text-white">Admin User</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400"></p>
                  </div>
                </div>

                {/* Mobile search */}
                <div className="relative mb-4">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <IoSearch className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-full py-3 pl-10 pr-4 text-gray-900 border border-gray-200 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:text-white"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Quick actions */}
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 text-sm font-medium text-blue-600 transition-colors rounded-lg bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400">
                    <IoRocket className="inline w-4 h-4 mr-1" />
                    Quick Actions
                  </button>
                  <button
                    onClick={toggleTheme}
                    className="p-2 transition-colors bg-gray-100 rounded-lg dark:bg-gray-700"
                  >
                    {darkMode ? <IoSunny size={18} className="text-yellow-500" /> : <IoMoon size={18} className="text-gray-600" />}
                  </button>
                </div>
              </div>

              {/* Mobile navigation */}
              <div className="p-4">
                <h3 className="px-4 mb-3 text-sm font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">Navigation</h3>
                <div className="space-y-1 ">
                  {navLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-all ${isActive
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                          : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`
                      }
                    >
                      <div className="flex items-center gap-3">
                        {link.icon}
                        <span>{link.label}</span>
                      </div>
                      {link.badge && (
                        <span className="px-2 py-1 text-xs font-medium text-red-800 bg-red-100 rounded-full dark:bg-red-900 dark:text-red-200">
                          {link.badge}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;