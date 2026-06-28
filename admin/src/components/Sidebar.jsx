import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoClose,
  IoGiftOutline,
  IoPersonCircleOutline,
  IoSearchOutline,
  IoChevronDown,
  IoNotificationsOutline,
  IoLogOutOutline,
  IoSettingsOutline,
  IoHelpCircleOutline,
  IoMoon,
  IoSunny,
  IoStatsChart,
  IoRocket,
  IoShieldCheckmark,
  IoChatbubblesOutline,
  IoCalendarOutline,
  IoTrendingUp,
  IoWalletOutline,
  IoStarOutline,
  IoMegaphoneOutline,
  IoFlashOutline,
  IoShieldHalfOutline,
  IoTimeOutline,
  IoLockClosedOutline,
  IoAnalyticsOutline,
  IoCloudOutline,
  IoDocumentTextOutline,
  IoFolderOpenOutline,
  IoGridOutline,
  IoPeopleOutline,
  IoCartOutline,
  IoCubeOutline,
  IoAlertCircleOutline,
  IoCheckmarkCircleOutline,
  IoHourglassOutline,
  IoBarChartOutline,
  IoPieChartOutline,
  IoMailOutline,
  IoCallOutline,
  IoLocationOutline,
  IoFlagOutline,
  IoBookmarkOutline,
  IoClipboardOutline,
  IoFileTrayStackedOutline,
  IoAppsOutline,
  IoLayersOutline
} from "react-icons/io5";
import {
  MdAddBox,
  MdList,
  MdAnalytics,
  MdLockOpen,
  MdBlock,
  MdVerifiedUser,
  MdInventory,
  MdLogin,
  MdCake,
  MdDashboard,
  MdTrendingUp,
  MdSecurity,
  MdPayments,
  MdReviews,
  MdCampaign,
  MdOutlineVerified,
  MdOutlineSecurity,
  MdOutlineAnalytics,
  MdOutlineShoppingCart,
  MdOutlinePeople,
  MdOutlineCategory,
  MdOutlineStorefront,
  MdOutlineLocalOffer,
  MdOutlineReportProblem,
  MdOutlineSettings,
  MdOutlineHelp,
  MdOutlineLogout
} from "react-icons/md";
import {
  FiUsers,
  FiPackage,
  FiShoppingCart,
  FiAlertCircle,
  FiShield
} from "react-icons/fi";
import { useAdminNotifications } from '../context/AdminNotificationContext';

const Sidebar = ({ isOpen, closeSidebar, setToken }) => {
  const drawerRef = useRef(null);
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const {
    history,
    unreadCount: unreadNotifications,
    markNotificationsSeen,
  } = useAdminNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  // Toggle submenu
  const toggleSubmenu = (menu) => {
    setActiveSubmenu(activeSubmenu === menu ? null : menu);
  };

  // Toggle theme
  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Search menu items
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results = [];

    const searchInItems = (items, parentPath = "") => {
      items.forEach(item => {
        if (item.type === "link" && item.label?.toLowerCase().includes(query)) {
          results.push({ to: item.to, label: item.label, type: "link" });
        }
        if (item.type === "submenu" && item.label?.toLowerCase().includes(query)) {
          results.push({ to: null, label: item.label, type: "submenu", items: item.items });
        }
        if (item.items) {
          item.items.forEach(subItem => {
            if (subItem.label?.toLowerCase().includes(query)) {
              results.push({ to: subItem.to, label: subItem.label, type: "subitem", parent: item.label });
            }
          });
        }
      });
    };

    searchInItems(menuItems);
    setSearchResults(results.slice(0, 8));
  }, [searchQuery]);

  // Lock body scroll + ESC to close + focus trap
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const drawer = drawerRef.current;
    const focusables = drawer?.querySelectorAll(
      "button, a[href], input, [tabindex]:not([tabindex='-1'])"
    );
    focusables?.[0]?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") closeSidebar();

      if (e.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeSidebar]);

  // Close submenus when route changes
  useEffect(() => {
    setActiveSubmenu(null);
    setShowNotifications(false);
  }, [location]);

  const markAllAsRead = () => {
    markNotificationsSeen();
  };

  const activeClass = "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md";
  const inactiveClass = "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800";

  const menuItems = [
    {
      type: "link",
      to: "dashboard",
      icon: <MdDashboard size={20} />,
      label: "Dashboard",
      premium: false,
      description: "Overview & metrics"
    },
    {
      type: "link",
      to: "add",
      icon: <MdAddBox size={20} />,
      label: "Add Products",
      new: true,
      description: "Create new products"
    },
    {
      type: "link",
      to: "list",
      icon: <MdList size={20} />,
      label: "List Products",
      description: "Manage inventory"
    },
    {
      type: "submenu",
      key: "orders",
      icon: <FiShoppingCart size={20} />,
      label: "Orders",
      description: "Manage customer orders",
      items: [
        { to: "orders", label: "All Orders", count: 24, icon: <IoCartOutline size={14} /> },
        { to: "orders/pending", label: "Pending Orders", count: 8, badge: "8", icon: <IoHourglassOutline size={14} /> },
        { to: "orders/completed", label: "Completed Orders", count: 16, icon: <IoCheckmarkCircleOutline size={14} /> },
        { to: "orders/analytics", label: "Order Analytics", premium: true, icon: <IoBarChartOutline size={14} /> },
      ]
    },
    {
      type: "link",
      to: "inventory",
      icon: <MdInventory size={20} />,
      label: "Inventory System",
      description: "Track stock levels"
    },
    {
      type: "link",
      to: "low-stock",
      icon: <FiAlertCircle size={20} />,
      label: "Low Stock Alerts",
      badge: "3",
      urgent: true,
      description: "Items needing restock"
    },
    {
      type: "link",
      to: "job-applications",
      icon: <IoClipboardOutline size={20} />,
      label: "Job Applications",
      description: "Review career submissions"
    },
    {
      type: "link",
      to: "seller-reviews",
      icon: <MdReviews size={20} />,
      label: "Seller Reviews",
      badge: "12",
      urgent: true,
      description: "Pending reviews"
    },
    {
      type: "submenu",
      key: "users",
      icon: <FiUsers size={20} />,
      label: "User Management",
      description: "Manage platform users",
      items: [
        { to: "user-information", label: "User Information", icon: <IoPeopleOutline size={14} /> },
        { to: "verification-requests", label: "Verification Requests", badge: "5", icon: <MdOutlineVerified size={14} /> },
        { to: "ban-unban", label: "Ban / Unban Users", icon: <MdBlock size={14} /> },
        { to: "unlock-users", label: "Unlock Users", icon: <MdLockOpen size={14} /> },
      ]
    },
    {
      type: "link",
      to: "/admin/coupons",
      icon: <IoGiftOutline size={20} />,
      label: "Manage Coupons",
      description: "Create discount codes"
    },
    {
      type: "link",
      to: "/admin/chat",
      icon: <IoChatbubblesOutline size={20} />,
      label: "Live Chat",
      badge: "2",
      description: "Customer support"
    },
    {
      type: "link",
      to: "/admin/notifications",
      icon: <IoNotificationsOutline size={20} />,
      label: "Notifications",
      description: "System alerts"
    },
    {
      type: "link",
      to: "/admin/withdrawals",
      icon: <MdPayments size={20} />,
      label: "Withdrawals",
      description: "Payout requests",
      badge: "4"
    },
    {
      type: "link",
      to: "/admin/customer-review",
      icon: <IoStarOutline size={20} />,
      label: "Customer Reviews",
      description: "Product feedback"
    },
    {
      type: "link",
      to: "/admin/promotions-banners",
      icon: <IoMegaphoneOutline size={20} />,
      label: "Promotions & Banners",
      description: "Marketing campaigns"
    },
    {
      type: "link",
      to: "/admin/sponsored-ads",
      icon: <IoFlashOutline size={20} />,
      label: "Sponsored Ads",
      premium: true,
      description: "Paid promotions"
    },
    {
      type: "link",
      to: "/admin/fraud-detection",
      icon: <FiShield size={20} />,
      label: "Fraud Detection",
      secure: true,
      description: "Security monitoring"
    },
    {
      type: "link",
      to: "/admin/recent-logins",
      icon: <MdLogin size={20} />,
      label: "Recent Logins",
      secure: true,
      description: "Login activity"
    },
    {
      type: "link",
      to: "/admin/security-center",
      icon: <MdSecurity size={20} />,
      label: "Security Center",
      secure: true,
      description: "Security settings"
    },
    {
      type: "link",
      to: "/admin/admin-accounts",
      icon: <IoShieldCheckmark size={20} />,
      label: "Admin Accounts",
      secure: true,
      description: "Super/Sub admin access"
    },
    {
      type: "link",
      to: "/admin/birthdays",
      icon: <MdCake size={20} />,
      label: "Birthdays",
      count: 12,
      description: "Today's birthdays"
    },

    {
      type: "link",
      to: "/admin/system-analytics",
      icon: <IoStatsChart size={20} />,
      label: "System Analytics",
      count: 12,
      description: "Chart of system health and performance"
    },

    {
      type: "submenu",
      key: "reports",
      icon: <IoDocumentTextOutline size={20} />,
      label: "Reports",
      description: "Generate reports",
      items: [
        { to: "reports/sales", label: "Sales Report", icon: <IoBarChartOutline size={14} /> },
        { to: "reports/users", label: "User Report", icon: <IoPeopleOutline size={14} /> },
        { to: "reports/products", label: "Product Report", icon: <IoCubeOutline size={14} /> },
      ]
    },
  ];

  const NotificationDropdown = () => (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="absolute right-0 z-50 mt-2 bg-white border border-gray-200 shadow-2xl top-full w-96 dark:bg-gray-800 rounded-2xl dark:border-gray-700"
    >
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-100 rounded-lg dark:bg-blue-900/30">
              <IoNotificationsOutline className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
          </div>
          <span className="px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full dark:bg-blue-900 dark:text-blue-200">
            {unreadNotifications} new
          </span>
        </div>
      </div>
      <div className="overflow-y-auto max-h-96">
        {history.slice(0, 8).map((notification) => (
          <div
            key={notification._id}
            className="p-4 transition-colors border-b border-gray-100 cursor-pointer dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
          >
            <div className="flex gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">{notification.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(notification.createdAt).toLocaleString()}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${notification.type === 'order' ? 'bg-green-100 text-green-700' :
                    notification.type === 'security' ? 'bg-red-100 text-red-700' :
                      notification.type === 'promotion' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                    }`}>
                    {notification.type}
                  </span>
                </div>
              </div>
              {new Date(notification.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000) && (
                <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full" />
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-b-2xl">
        <button
          onClick={markAllAsRead}
          className="w-full py-2 text-sm font-medium text-blue-600 transition-colors rounded-xl dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
        >
          Mark all as read
        </button>
      </div>
    </motion.div>
  );

  const SearchResultsDropdown = () => {
    if (searchResults.length === 0) return null;
    return (
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute left-0 right-0 z-50 mt-1 bg-white border border-gray-200 shadow-lg top-full rounded-xl dark:bg-gray-800 dark:border-gray-700"
      >
        <div className="p-2">
          {searchResults.map((result, idx) => (
            <NavLink
              key={idx}
              to={result.to || "#"}
              onClick={() => {
                setSearchQuery("");
                if (result.to) closeSidebar();
              }}
              className="flex items-center gap-3 px-3 py-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <IoSearchOutline className="text-gray-400" size={14} />
              <div>
                <p className="text-sm text-gray-900 dark:text-white">{result.label}</p>
                {result.parent && (
                  <p className="text-xs text-gray-500">{result.parent}</p>
                )}
              </div>
            </NavLink>
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <>
      {/* Drawer */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation"
        className={`
          fixed top-0 left-0 z-50 h-[100svh] bg-white dark:bg-gray-900 shadow-2xl
          md:static md:h-auto md:shadow-lg
          transition-all duration-300 ease-in-out
          border-r border-gray-200 dark:border-gray-800
          flex flex-col
          ${collapsed ? "md:w-20" : "md:w-72"}
          ${isOpen ? "translate-x-0 w-[86vw] max-w-[22rem]" : "-translate-x-full md:translate-x-0"}
        `}
        style={{
          paddingLeft: "env(safe-area-inset-left)",
          paddingRight: "env(safe-area-inset-right)",
        }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex flex-col gap-3 px-4 py-4 bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-800 md:hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
            </div>
            <button
              onClick={closeSidebar}
              className="inline-flex items-center justify-center w-10 h-10 text-gray-700 transition-colors rounded-xl dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close sidebar"
            >
              <IoClose size={22} />
            </button>
          </div>

        </div>

        {/* User profile section - Desktop */}
        <div className={`hidden p-4 border-b border-gray-200 dark:border-gray-800 md:block ${collapsed ? 'px-2' : 'px-4'}`}>
          {/* Company Header Section */}
          {!collapsed && (
            <div className="mb-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="flex items-center justify-center w-16 h-16 overflow-hidden rounded-full shadow-md bg-gradient-to-r from-blue-600 to-indigo-600">
                  <img
                    src="/image/Oikkora.png"
                    alt="Oikkora Global"
                    className="object-cover w-full h-full"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<span className="text-2xl font-bold text-white">OG</span>';
                    }}
                  />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Oikkora Global</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Online Managment System</p>
            </div>
          )}

          {/* User Info Section */}

        </div>

        {/* Search - Desktop */}


        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="flex flex-col gap-1">
            {menuItems.map((item, idx) => {
              if (item.type === "submenu") {
                const isActive = activeSubmenu === item.key;
                return (
                  <li key={item.key}>
                    <button
                      onClick={() => toggleSubmenu(item.key)}
                      className={`group flex items-center justify-between w-full gap-3 px-3 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 ${isActive ? activeClass : inactiveClass
                        } ${collapsed ? 'justify-center px-2' : ''}`}
                      title={collapsed ? item.label : ""}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{item.icon}</span>
                        {!collapsed && (
                          <div className="text-left">
                            <span className="text-sm font-medium">{item.label}</span>
                            <p className="text-xs opacity-75">{item.description}</p>
                          </div>
                        )}
                      </div>
                      {!collapsed && (
                        <div className="flex items-center gap-1">
                          {item.premium && (
                            <IoRocket size={14} className="text-yellow-500" />
                          )}
                          <IoChevronDown
                            size={16}
                            className={`transition-transform duration-200 ${isActive ? 'rotate-180' : ''}`}
                          />
                        </div>
                      )}
                    </button>

                    <AnimatePresence>
                      {isActive && !collapsed && (
                        <motion.ul
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="mt-1 space-y-1 overflow-hidden ml-11"
                        >
                          {item.items.map((subItem) => (
                            <li key={subItem.to}>
                              <NavLink
                                to={subItem.to}
                                end
                                onClick={closeSidebar}
                                className={({ isActive }) =>
                                  `flex items-center justify-between w-full px-3 py-2 text-sm rounded-lg transition-all duration-200 ${isActive
                                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                                  }`
                                }
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-400">{subItem.icon}</span>
                                  <span>{subItem.label}</span>
                                  {subItem.premium && (
                                    <IoRocket size={12} className="text-yellow-500" />
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  {subItem.count && (
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      {subItem.count}
                                    </span>
                                  )}
                                  {subItem.badge && (
                                    <span className="px-1.5 py-0.5 text-xs font-medium bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-full">
                                      {subItem.badge}
                                    </span>
                                  )}
                                </div>
                              </NavLink>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </li>
                );
              }

              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${isActive ? activeClass : inactiveClass
                      } ${collapsed ? 'justify-center px-2' : ''}`
                    }
                    title={collapsed ? item.label : ""}
                  >
                    <div className="relative flex items-center gap-3">
                      <span className="text-xl">{item.icon}</span>
                      {!collapsed && (
                        <div className="text-left">
                          <span className="text-sm font-medium">{item.label}</span>
                          <p className="text-xs opacity-75">{item.description}</p>
                        </div>
                      )}
                      {item.new && !collapsed && (
                        <span className="absolute w-2 h-2 bg-green-500 rounded-full -top-1 -right-1 animate-pulse"></span>
                      )}
                    </div>
                    {!collapsed && (
                      <div className="flex items-center gap-1">
                        {item.premium && (
                          <IoRocket size={14} className="text-yellow-500" />
                        )}
                        {item.secure && (
                          <IoShieldHalfOutline size={14} className="text-green-500" />
                        )}
                        {item.count && !item.badge && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {item.count}
                          </span>
                        )}
                        {item.badge && (
                          <span className={`px-1.5 py-0.5 text-xs font-medium rounded-full ${item.urgent
                            ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 animate-pulse'
                            : 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                            }`}>
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className={`sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 ${collapsed ? 'p-2' : 'p-4'}`}>
          <div className="space-y-2">
            <button
              className={`flex items-center w-full gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 transition-colors rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 ${collapsed ? 'justify-center px-2' : ''
                }`}
              title={collapsed ? "Help & Support" : ""}
            >
              <IoHelpCircleOutline size={18} />
              {!collapsed && <span>Help & Support</span>}
            </button>

            <button
              onClick={() => {
                closeSidebar();
                setToken("");
              }}
              className={`flex items-center w-full gap-3 px-3 py-2 text-sm text-red-600 dark:text-red-400 transition-colors rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 focus:outline-none focus:ring-2 focus:ring-red-500 ${collapsed ? 'justify-center px-2' : ''
                }`}
              title={collapsed ? "Logout" : ""}
            >
              <IoLogOutOutline size={18} />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>

          {/* Collapse toggle - Desktop */}
          <div className="hidden mt-4 md:block">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="flex items-center justify-center w-full py-2 text-gray-500 transition-colors rounded-xl dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <IoChevronDown
                size={16}
                className={`transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close sidebar overlay"
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
            onClick={closeSidebar}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;