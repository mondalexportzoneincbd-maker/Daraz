import React, { useContext, useEffect, useMemo, useState, useRef } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import axios from "axios";
import { format, isToday, isYesterday, isThisWeek, isThisYear } from "date-fns";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoClose,
  IoCloudUploadOutline,
  IoShieldCheckmarkOutline,
  IoWarningOutline
} from 'react-icons/io5';

// ---- Local UI constants ----
const STATUS_FILTERS = ["all", "processing", "shipped", "delivered", "cancelled", "returned"];
const VIEW_MODES = { GRID: "grid", LIST: "list", TIMELINE: "timeline" };
const DENSITIES = { COMPACT: "compact", COZY: "cozy", SPACIOUS: "spacious" };

// Loading Spinner Component
const LoadingSpinner = ({ className = "w-4 h-4" }) => (
  <div className={`border-2 border-white rounded-full animate-spin border-t-transparent ${className}`}></div>
);

// Form Field Component
const FormField = ({ label, name, value, error, touched, required, type = "text", min, max, placeholder, onChange, onBlur, theme, readOnly }) => {
  const isDark = theme === 'dark';
  const showError = touched && error;

  const baseInputClass = `
    w-full px-4 py-2.5 text-sm border rounded-lg transition-all duration-200
    focus:ring-2 focus:ring-orange-500 focus:border-transparent
    ${showError ? 'border-red-500' : (isDark ? 'border-gray-600' : 'border-gray-300')}
    ${isDark ? 'bg-gray-700 text-gray-100 placeholder-gray-400' : 'bg-white text-gray-900 placeholder-gray-500'}
    ${readOnly ? 'cursor-not-allowed opacity-75' : ''}
  `;

  if (type === 'textarea') {
    return (
      <div>
        <label className="block mb-1.5 text-sm font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          rows={3}
          className={baseInputClass}
          required={required}
          readOnly={readOnly}
        />
        {showError && (
          <p className="flex items-center gap-1 mt-1 text-xs text-red-500">
            <IoWarningOutline size={12} />
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <label className="block mb-1.5 text-sm font-medium">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        min={min}
        max={max}
        className={baseInputClass}
        required={required}
        readOnly={readOnly}
      />
      {showError && (
        <p className="flex items-center gap-1 mt-1 text-xs text-red-500">
          <IoWarningOutline size={12} />
          {error}
        </p>
      )}
    </div>
  );
};

// ---- Icon Components ----
const SearchIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
  </svg>
);

const ChevronIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
  </svg>
);

const GridIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const ListIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
  </svg>
);

const CalendarIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clipRule="evenodd" />
  </svg>
);

const TruckIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path d="M6.5 3c-1.051 0-2.093.04-3.125.117A1.49 1.49 0 002 4.607V10.5h9V9a2 2 0 012-2h2V4.607a1.5 1.5 0 00-1.375-1.49A41.568 41.568 0 006.5 3z" />
    <path d="M2 12v2.5A1.5 1.5 0 003.5 16H4a1 1 0 001-1v-3H2z" />
    <path d="M6.5 18a1.5 1.5 0 01-1.5-1.5V16h5v.5a1.5 1.5 0 01-1.5 1.5h-2z" />
  </svg>
);

const DownloadIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
    <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
  </svg>
);

const RepeatIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.201 2.466l-.312-.311h2.433a.75.75 0 000-1.5H3.989a.75.75 0 00-.75.75v4.242a.75.75 0 001.5 0v-2.43l.31.31a7 7 0 0011.712-3.138.75.75 0 00-1.449-.39z" />
    <path fillRule="evenodd" d="M17.542 7.651a.75.75 0 00.219-.53V2.929a.75.75 0 00-1.5 0v2.43l-.31-.31A7 7 0 003.239 8.188a.75.75 0 101.448.389A5.5 5.5 0 0113.89 6.11l.311.31h-2.432a.75.75 0 000 1.5h4.243a.75.75 0 00.53-.219z" clipRule="evenodd" />
  </svg>
);

const CreditIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path d="M2.5 3A1.5 1.5 0 001 4.5V5h18v-.5A1.5 1.5 0 0017.5 3h-15z" />
    <path fillRule="evenodd" d="M1 8v7.5A1.5 1.5 0 002.5 17h15a1.5 1.5 0 001.5-1.5V8H1zm12.5 3a1 1 0 01-1-1v-1a1 1 0 112 0v1a1 1 0 01-1 1z" clipRule="evenodd" />
  </svg>
);

const StarIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z" clipRule="evenodd" />
  </svg>
);

const ReceiptIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5z" clipRule="evenodd" />
  </svg>
);

const TrashIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52l.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zM13.32 7.78a.75.75 0 00-1.5-.06l-.3 7.5a.75.75 0 001.5.06l.3-7.5z" clipRule="evenodd" />
  </svg>
);

const MenuIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5" {...props}>
    <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
  </svg>
);

const CloseIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5" {...props}>
    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
  </svg>
);

const ChatIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M10 2c-2.236 0-4.43.18-6.57.524C1.993 2.755 1 4.014 1 5.426v5.148c0 1.413.993 2.67 2.43 2.902.848.137 1.705.248 2.57.331v3.443a.75.75 0 001.28.53l3.58-3.579a.78.78 0 01.527-.224 41.202 41.202 0 005.183-.5c1.437-.232 2.43-1.49 2.43-2.903V5.426c0-1.413-.993-2.67-2.43-2.902A41.289 41.289 0 0010 2z" clipRule="evenodd" />
  </svg>
);

const ReturnIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" {...props}>
    <path fillRule="evenodd" d="M3 8a7 7 0 0110.566-5.94A.75.75 0 0013 3V1.5A.75.75 0 0014.5 1.5V5a.75.75 0 00.75.75h3.5a.75.75 0 000-1.5h-2.32A8.5 8.5 0 112 14.5a.75.75 0 00-1.5 0A10 10 0 103 8z" clipRule="evenodd" />
  </svg>
);

// ---- Helpers ----
const statusTone = (status) => {
  switch ((status || "").toLowerCase()) {
    case "delivered":
      return { dot: "bg-green-500", text: "text-green-700", bg: "bg-green-50", border: "border-green-200", progress: 100 };
    case "shipped":
      return { dot: "bg-blue-500", text: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", progress: 66 };
    case "processing":
      return { dot: "bg-yellow-500", text: "text-yellow-700", bg: "bg-yellow-50", border: "border-yellow-200", progress: 33 };
    case "cancelled":
      return { dot: "bg-red-500", text: "text-red-700", bg: "bg-red-50", border: "border-red-200", progress: 0 };
    case "returned":
      return { dot: "bg-orange-500", text: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200", progress: 0 };
    default:
      return { dot: "bg-gray-500", text: "text-gray-700", bg: "bg-gray-50", border: "border-gray-200", progress: 10 };
  }
};

const formatDate = (date) => {
  const d = new Date(date);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  if (isThisWeek(d)) return format(d, "EEEE");
  if (isThisYear(d)) return format(d, "MMM dd");
  return format(d, "MMM dd, yyyy");
};

// Validation helper
const validateReturnField = (name, value, selectedOrder) => {
  switch (name) {
    case 'name':
      if (!value?.trim()) return 'Name is required';
      if (value.trim().length < 2) return 'Name must be at least 2 characters';
      return '';
    case 'number':
      if (!value?.trim()) return 'Phone number is required';
      if (!/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/.test(value)) return 'Invalid phone number';
      return '';
    case 'address':
      if (!value?.trim()) return 'Address is required';
      return '';
    case 'quantity':
      if (!value) return 'Quantity is required';
      if (value < 1) return 'Quantity must be at least 1';
      if (selectedOrder && value > selectedOrder.quantity) return `Quantity cannot exceed ${selectedOrder.quantity}`;
      return '';
    case 'reason':
      if (!value?.trim()) return 'Return reason is required';
      if (value.trim().length < 10) return 'Please provide more details (min 10 characters)';
      return '';
    default:
      return '';
  }
};

const Orders = () => {
  const { backendUrl, user, currency, token, theme = 'light' } = useContext(ShopContext);
  const [orderData, setOrderData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportMessage, setSupportMessage] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnForm, setReturnForm] = useState({
    name: "",
    address: "",
    orderId: "",
    number: "",
    quantity: 1,
    reason: "",
    image: null,
  });
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);
  const [returnErrors, setReturnErrors] = useState({});
  const [returnTouched, setReturnTouched] = useState({});

  // Delete-related state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // UI-only state
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState(VIEW_MODES.LIST);
  const [density, setDensity] = useState(DENSITIES.COZY);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const navigate = useNavigate();
  const mobileMenuRef = useRef(null);

  const loadOrderData = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post(
        `${backendUrl}/api/order/userorders`,
        {},
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (response.data.success) {
        const allItems = [];
        response.data.orders.forEach((order) => {
          order.items.forEach((item) => {
            allItems.push({
              ...item,
              status: order.status,
              payment: order.payment,
              paymentMethod: order.paymentMethod,
              date: order.date,
              orderId: order.orderId || order._id,
              orderData: order,
            });
          });
        });
        setOrderData(allItems.reverse());
      }
    } catch (err) {
      console.error("Failed to load orders:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && token) loadOrderData();
  }, [user, token]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showMobileMenu &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target) &&
        !event.target.closest('[data-menu-button]')) {
        setShowMobileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showMobileMenu]);

  useEffect(() => {
    if (showMobileMenu) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showMobileMenu]);

  const downloadInvoice = async (id) => {
    try {
      const res = await axios.get(`${backendUrl}/api/order/invoice/${id}`, {
        responseType: "blob",
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `invoice-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Invoice downloaded successfully");
    } catch (err) {
      console.error("Invoice download failed", err);
      toast.error("Failed to download invoice");
    }
  };

  const handlePrintReceipt = (order) => {
    const subtotal = order.orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 120;
    const total = subtotal + shipping;

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - Order #${order.orderId.substring(0, 8)}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .info { margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
          .total { margin-top: 20px; text-align: right; font-size: 18px; font-weight: bold; }
          @media print { body { margin: 0; } .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>Mondal Export Zone</h2>
          <p>Order Receipt</p>
        </div>
        <div class="info">
          <p><strong>Order ID:</strong> #${order.orderId.substring(0, 8)}</p>
          <p><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</p>
          <p><strong>Status:</strong> ${order.status}</p>
          <p><strong>Customer:</strong> ${order.orderData.address.firstName} ${order.orderData.address.lastName}</p>
        </div>
        <table>
          <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
          <tbody>
            ${order.orderData.items.map(item => `
              <tr><td>${item.name}</td><td>${item.quantity}</td><td>${currency}${item.price}</td><td>${currency}${(item.price * item.quantity).toFixed(2)}</td></tr>
            `).join('')}
          </tbody>
        </table>
        <div class="total">Total: ${currency}${total.toFixed(2)}</div>
        <div class="no-print"><button onclick="window.print()">Print</button></div>
      </body>
      </html>
    `);
    printWindow.document.close();
    toast.success('Opening print dialog...');
  };

  const handleReorder = async (orderId) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/order/reorder`,
        { orderId },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success("Order placed again");
        loadOrderData();
      }
    } catch (err) {
      console.error("Reorder failed:", err);
      toast.error("Failed to reorder");
    }
  };

  const handleReturnBlur = (fieldName) => {
    setReturnTouched(prev => ({ ...prev, [fieldName]: true }));
    const error = validateReturnField(fieldName, returnForm[fieldName], selectedOrder);
    if (error) {
      setReturnErrors(prev => ({ ...prev, [fieldName]: error }));
    } else {
      setReturnErrors(prev => ({ ...prev, [fieldName]: '' }));
    }
  };

  const handleReturnRequest = async () => {
    // Validate all fields
    const fields = ['name', 'number', 'address', 'quantity', 'reason'];
    let hasError = false;
    const newErrors = {};

    fields.forEach(field => {
      const error = validateReturnField(field, returnForm[field], selectedOrder);
      if (error) {
        newErrors[field] = error;
        hasError = true;
      }
    });

    if (!returnForm.image) {
      toast.error("Please upload a supporting image");
      return;
    }

    if (hasError || Object.keys(newErrors).length > 0) {
      setReturnErrors(newErrors);
      toast.error('Please fill in all required fields correctly');
      return;
    }

    if (!selectedOrder?._id) {
      toast.error("Order information missing");
      return;
    }

    try {
      setIsSubmittingReturn(true);
      const formData = new FormData();
      formData.append("orderId", returnForm.orderId);
      formData.append("itemId", selectedOrder._id);
      formData.append("name", returnForm.name);
      formData.append("address", returnForm.address);
      formData.append("number", returnForm.number);
      formData.append("quantity", String(returnForm.quantity));
      formData.append("reason", returnForm.reason);
      if (returnForm.image) {
        formData.append("image", returnForm.image);
      }

      const res = await axios.post(`${backendUrl}/api/order/return`, formData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        toast.success("Return request submitted successfully");
        setShowReturnModal(false);
        setReturnForm({
          name: "",
          address: "",
          orderId: "",
          number: "",
          quantity: 1,
          reason: "",
          image: null,
        });
        loadOrderData();
      }
    } catch (err) {
      console.error("Return request failed:", err);
      toast.error(err.response?.data?.message || "Failed to submit return request");
    } finally {
      setIsSubmittingReturn(false);
    }
  };

  const openReturnModal = (item) => {
    const customerName = `${item?.orderData?.address?.firstName || ""} ${item?.orderData?.address?.lastName || ""}`.trim();
    const customerAddress = [
      item?.orderData?.address?.street,
      item?.orderData?.address?.address,
      item?.orderData?.address?.area,
      item?.orderData?.address?.city,
      item?.orderData?.address?.state,
    ].filter(Boolean).join(", ");

    setSelectedOrder(item);
    setReturnForm({
      name: customerName,
      address: customerAddress,
      orderId: item.orderId || "",
      number: item?.orderData?.address?.phone || "",
      quantity: item.quantity || 1,
      reason: "",
      image: null,
    });
    setReturnErrors({});
    setReturnTouched({});
    setShowReturnModal(true);
  };

  const handleSupportRequest = async () => {
    if (!supportMessage.trim()) {
      toast.error("Please enter a message");
      return;
    }
    try {
      const res = await axios.post(
        `${backendUrl}/api/support`,
        {
          orderId: selectedOrder.orderId,
          message: supportMessage,
          subject: `Support request for order #${selectedOrder.orderId}`
        },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success("Support request submitted");
        setShowSupportModal(false);
        setSupportMessage("");
      }
    } catch (err) {
      console.error("Support request failed:", err);
      toast.error("Failed to submit support request");
    }
  };

  const handleReviewSubmit = async () => {
    if (!reviewComment.trim()) {
      toast.error("Please enter a review comment");
      return;
    }
    try {
      const res = await axios.post(
        `${backendUrl}/api/reviews`,
        {
          productId: selectedOrder._id,
          rating: reviewRating,
          comment: reviewComment,
          orderId: selectedOrder.orderId
        },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success("Review submitted successfully");
        setShowReviewModal(false);
        setReviewRating(5);
        setReviewComment("");
      }
    } catch (err) {
      console.error("Review submission failed:", err);
      toast.error("Failed to submit review");
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!orderId) return;
    try {
      setIsDeleting(true);
      const response = await axios.post(
        `${backendUrl}/api/order/${orderId}`,
        {},
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (response.data.success) {
        toast.success("Order deleted successfully");
        await loadOrderData();
        setShowDeleteModal(false);
        setOrderToDelete(null);
      }
    } catch (error) {
      console.error("Delete order failed:", error);
      toast.error(error.response?.data?.message || "Failed to delete order");
    } finally {
      setIsDeleting(false);
    }
  };

  const canDeleteOrder = (orderStatus) => {
    const deletableStatuses = ['delivered', 'cancelled', 'returned'];
    return deletableStatuses.includes(orderStatus.toLowerCase());
  };

  const hasExistingReturnRequest = (item) => {
    const requests = Array.isArray(item?.orderData?.returnRequests) ? item.orderData.returnRequests : [];
    return requests.some((request) => String(request?.itemId) === String(item?._id));
  };

  const confirmDelete = (orderId, orderStatus) => {
    if (!canDeleteOrder(orderStatus)) {
      toast.info(`Cannot delete order with status: ${orderStatus}. Only delivered, cancelled, or returned orders can be deleted.`);
      return;
    }
    setOrderToDelete(orderId);
    setShowDeleteModal(true);
  };

  const filteredSorted = useMemo(() => {
    let list = [...orderData];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((i) =>
        i.name?.toLowerCase().includes(q) ||
        i.orderId?.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      list = list.filter((i) => (i.status || "").toLowerCase() === statusFilter);
    }
    if (dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      list = list.filter((i) => {
        const itemDate = new Date(i.date);
        return itemDate >= startDate && itemDate <= endDate;
      });
    }
    list.sort((a, b) => {
      const da = new Date(a.date).getTime();
      const db = new Date(b.date).getTime();
      return sortBy === "newest" ? db - da : da - db;
    });
    return list;
  }, [orderData, query, statusFilter, sortBy, dateRange]);

  const EmptyState = () => (
    <div className="p-8 text-center bg-white border border-gray-200 rounded-xl">
      <div className="flex items-center justify-center w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full">
        <span className="text-3xl">📦</span>
      </div>
      <h3 className="mb-2 text-xl font-semibold text-gray-900">No orders found</h3>
      <p className="mb-6 text-gray-500">When you place an order, it'll show up here.</p>
      <button
        onClick={() => navigate('/boutiques')}
        className="px-6 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
      >
        Start Shopping
      </button>
    </div>
  );

  const SkeletonCard = () => (
    <div className="p-6 bg-white border border-gray-200 rounded-xl animate-pulse">
      <div className="flex gap-4">
        <div className="w-24 h-24 bg-gray-200 rounded-lg"></div>
        <div className="flex-1">
          <div className="w-3/4 h-4 mb-2 bg-gray-200 rounded"></div>
          <div className="w-1/2 h-3 mb-4 bg-gray-200 rounded"></div>
          <div className="flex gap-2">
            <div className="w-20 h-8 bg-gray-200 rounded"></div>
            <div className="w-20 h-8 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  );

  // Professional List View Order Card
  const OrderCard = ({ item }) => {
    const tone = statusTone(item.status);
    const imgSrc = Array.isArray(item.image) ? item.image[0] : item.image;
    const isReturnDisabled = hasExistingReturnRequest(item);

    return (
      <div className="overflow-hidden transition-all duration-200 bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md">
        <div className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Product Info */}
            <div className="flex flex-1 gap-4">
              <img
                src={imgSrc}
                alt={item.name}
                className="flex-shrink-0 object-cover w-20 h-20 transition-opacity border border-gray-200 rounded-lg cursor-pointer hover:opacity-80"
                onClick={() => navigate(`/products/${item._id}`)}
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3
                    className="flex-1 font-semibold text-gray-900 transition-colors cursor-pointer hover:text-gray-700 line-clamp-2"
                    onClick={() => navigate(`/products/${item._id}`)}
                  >
                    {item.name}
                  </h3>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${tone.bg} ${tone.text} border ${tone.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${tone.dot}`}></span>
                    {item.status}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-gray-500">
                  <code className="px-2 py-0.5 bg-gray-100 rounded font-mono">#{item.orderId?.slice(-8)}</code>
                  <span className="text-gray-300">|</span>
                  <span className="flex items-center gap-1">{formatDate(item.date)}</span>
                  <span className="text-gray-300">|</span>
                  <span className="flex items-center gap-1">
                    <CreditIcon className="w-3 h-3" />
                    {item.paymentMethod === "cod" ? "COD" : item.paymentMethod.toUpperCase()}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <span className="text-sm font-semibold text-gray-900">
                    {currency}{item.price} × {item.quantity}
                  </span>
                  <span className="text-xs text-gray-500">Size: {item.size}</span>
                  {item.color && (
                    <span className="flex items-center gap-1 text-xs">
                      <span className="w-3 h-3 border border-gray-300 rounded-full" style={{ backgroundColor: item.color }}></span>
                      {item.color}
                    </span>
                  )}
                  <span className="text-sm font-bold text-gray-900">
                    = {currency}{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 lg:justify-end">
              <button
                onClick={() => navigate(`/my-orders/${item.orderId}/track`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <TruckIcon className="w-3.5 h-3.5" />
                Track
              </button>
              <button
                onClick={() => downloadInvoice(item.orderId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-gray-700 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <DownloadIcon className="w-3.5 h-3.5" />
                Invoice
              </button>
              <button
                onClick={() => handlePrintReceipt(item)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-gray-600 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <ReceiptIcon className="w-3.5 h-3.5" />
                Receipt
              </button>
              <button
                onClick={() => handleReorder(item.orderId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <RepeatIcon className="w-3.5 h-3.5" />
                Buy Again
              </button>

              {canDeleteOrder(item.status) && (
                <button
                  onClick={() => confirmDelete(item.orderId, item.status)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}

              {item.status === "delivered" && (
                <>
                  <button
                    onClick={() => {
                      setSelectedOrder(item);
                      setShowReviewModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors"
                  >
                    <StarIcon className="w-3.5 h-3.5" />
                    Review
                  </button>
                  <button
                    onClick={() => openReturnModal(item)}
                    disabled={isReturnDisabled}
                    title={isReturnDisabled ? "Return already requested for this product" : "Request a return for this product"}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white rounded-lg transition-colors ${isReturnDisabled
                      ? "bg-orange-300 cursor-not-allowed"
                      : "bg-orange-600 hover:bg-orange-700"
                      }`}
                  >
                    <ReturnIcon className="w-3.5 h-3.5" />
                    {isReturnDisabled ? "Return Requested" : "Return"}
                  </button>
                </>
              )}

              <button
                onClick={() => {
                  setSelectedOrder(item);
                  setShowSupportModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <ChatIcon className="w-3.5 h-3.5" />
                Support
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between mb-1 text-xs text-gray-500">
              <span>Order Progress</span>
              <span>{tone.progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${tone.dot.replace('bg-', 'bg-')}`}
                style={{ width: `${tone.progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SupportModal = () => {
    if (!showSupportModal || !selectedOrder) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="w-full max-w-md mx-4 bg-white shadow-xl rounded-xl">
          <div className="p-6">
            <h2 className="mb-2 text-xl font-bold text-gray-900">Contact Support</h2>
            <p className="mb-4 text-sm text-gray-600">
              Need help with order <span className="font-mono">#{selectedOrder.orderId.slice(-8)}</span>?
            </p>
            <textarea
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              placeholder="Describe your issue or question..."
              className="w-full p-3 border border-gray-300 rounded-lg outline-none h-28 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowSupportModal(false)}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSupportRequest}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ReviewModal = () => {
    if (!showReviewModal || !selectedOrder) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="w-full max-w-md mx-4 bg-white shadow-xl rounded-xl">
          <div className="p-6">
            <h2 className="mb-2 text-xl font-bold text-gray-900">Rate Your Product</h2>
            <p className="mb-4 text-sm text-gray-600">How would you rate {selectedOrder.name}?</p>
            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setReviewRating(star)}
                  className="transition-transform focus:outline-none hover:scale-110"
                >
                  <StarIcon className={`w-8 h-8 ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience with this product..."
              className="w-full p-3 border border-gray-300 rounded-lg outline-none h-28 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowReviewModal(false)}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleReviewSubmit}
                className="flex-1 px-4 py-2 text-sm font-medium text-white rounded-lg bg-amber-600 hover:bg-amber-700"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const DeleteConfirmationModal = () => {
    if (!showDeleteModal || !orderToDelete) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="w-full max-w-md mx-4 bg-white shadow-xl rounded-xl">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 bg-red-100 rounded-full">
                <TrashIcon className="w-5 h-5 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Delete Order</h2>
            </div>
            <p className="mb-4 text-gray-600">
              Are you sure you want to delete this order? This action cannot be undone.
            </p>
            <p className="p-3 mb-4 text-sm text-gray-500 bg-gray-100 rounded-lg">
              Order ID: <span className="font-mono font-medium">#{orderToDelete.slice(-8)}</span>
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setOrderToDelete(null);
                }}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteOrder(orderToDelete)}
                disabled={isDeleting}
                className="flex items-center justify-center flex-1 gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? <LoadingSpinner /> : <TrashIcon className="w-4 h-4" />}
                {isDeleting ? "Deleting..." : "Delete Order"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ReturnRequestModal = () => {
    if (!showReturnModal || !selectedOrder) return null;

    const isDark = theme === 'dark';
    const modalTheme = isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900';

    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/50 backdrop-blur-sm"
          onClick={() => setShowReturnModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.3 }}
            className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl ${modalTheme}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b bg-inherit backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-xl dark:bg-orange-900/30">
                  <ReturnIcon className="text-xl text-orange-600 dark:text-orange-400" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Return Request</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Order #{selectedOrder.orderId?.slice(-8) || 'N/A'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReturnModal(false)}
                className="p-2 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="Close modal"
              >
                <IoClose size={24} />
              </button>
            </div>

            {/* Two Column Layout - Horizontal */}
            <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
              {/* Left Column - Product Info & Image Upload */}
              <div className="space-y-5">
                {/* Product Info Card */}
                <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'} border ${isDark ? 'border-gray-600' : 'border-gray-200'}`}>
                  <div className="flex gap-4">
                    <img
                      src={Array.isArray(selectedOrder.image) ? selectedOrder.image[0] : selectedOrder.image}
                      alt={selectedOrder.name}
                      className="object-cover w-24 h-24 border border-gray-200 rounded-lg dark:border-gray-600"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 dark:text-white line-clamp-2">
                        {selectedOrder.name}
                      </h4>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Quantity: {selectedOrder.quantity} × {currency}{selectedOrder.price}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        Order Date: {new Date(selectedOrder.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Image Upload Section */}
                <div>
                  <label className="block mb-1.5 text-sm font-medium">
                    Supporting Image <span className="text-red-500">*</span>
                  </label>
                  <div className={`
                  flex items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer
                  transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-200
                  ${isDark ? 'border-gray-600' : 'border-gray-300'}
                `}>
                    <label className="flex flex-col items-center gap-2 cursor-pointer">
                      <IoCloudUploadOutline size={32} className="text-gray-400" />
                      <span className="text-sm text-gray-500">
                        {returnForm.image ? returnForm.image.name : 'Click to upload image'}
                      </span>
                      <span className="text-xs text-gray-400">JPG, PNG (Max 2MB)</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/jpg"
                        onChange={(e) => setReturnForm({ ...returnForm, image: e.target.files?.[0] || null })}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {!returnForm.image && (
                    <p className="flex items-center gap-1 mt-2 text-xs text-red-500">
                      <IoWarningOutline size={12} />
                      Supporting image is required
                    </p>
                  )}
                </div>

                {/* Info Box */}
                <div className={`p-4 rounded-xl ${isDark ? 'bg-blue-900/20' : 'bg-blue-50'}`}>
                  <p className="flex items-start gap-2 text-sm text-blue-600 dark:text-blue-400">
                    <IoShieldCheckmarkOutline className="mt-0.5 flex-shrink-0" size={18} />
                    <span>Your return request will be reviewed within 2-3 business days. We'll notify you via email once processed.</span>
                  </p>
                </div>
              </div>

              {/* Right Column - Form Fields */}
              <div className="space-y-4">
                <FormField
                  label="Full Name"
                  name="name"
                  value={returnForm.name}
                  error={returnErrors.name}
                  touched={returnTouched.name}
                  required
                  placeholder="Enter your full name"
                  onChange={(e) => setReturnForm({ ...returnForm, name: e.target.value })}
                  onBlur={() => handleReturnBlur('name')}
                  theme={theme}
                />

                <FormField
                  label="Phone Number"
                  name="number"
                  type="tel"
                  value={returnForm.number}
                  error={returnErrors.number}
                  touched={returnTouched.number}
                  required
                  placeholder="Enter your phone number"
                  onChange={(e) => setReturnForm({ ...returnForm, number: e.target.value })}
                  onBlur={() => handleReturnBlur('number')}
                  theme={theme}
                />

                <FormField
                  label="Return Address"
                  name="address"
                  type="textarea"
                  value={returnForm.address}
                  error={returnErrors.address}
                  touched={returnTouched.address}
                  required
                  placeholder="Enter your full return address"
                  onChange={(e) => setReturnForm({ ...returnForm, address: e.target.value })}
                  onBlur={() => handleReturnBlur('address')}
                  theme={theme}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    max={selectedOrder.quantity}
                    value={returnForm.quantity}
                    error={returnErrors.quantity}
                    touched={returnTouched.quantity}
                    required
                    placeholder="Qty"
                    onChange={(e) => setReturnForm({ ...returnForm, quantity: e.target.value })}
                    onBlur={() => handleReturnBlur('quantity')}
                    theme={theme}
                  />

                  <FormField
                    label="Order ID"
                    name="orderId"
                    value={returnForm.orderId}
                    readOnly
                    theme={theme}
                  />
                </div>

                <FormField
                  label="Return Reason"
                  name="reason"
                  type="textarea"
                  value={returnForm.reason}
                  error={returnErrors.reason}
                  touched={returnTouched.reason}
                  required
                  placeholder="Please explain why you're returning this item"
                  onChange={(e) => setReturnForm({ ...returnForm, reason: e.target.value })}
                  onBlur={() => handleReturnBlur('reason')}
                  theme={theme}
                />
              </div>
            </div>

            {/* Action Buttons - Full Width */}
            <div className="sticky bottom-0 flex gap-3 p-6 border-t bg-inherit">
              <button
                type="button"
                onClick={() => setShowReturnModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReturnRequest}
                disabled={isSubmittingReturn}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white transition-all bg-orange-500 rounded-lg hover:bg-orange-600 disabled:opacity-50 shadow-sm hover:shadow-md"
              >
                {isSubmittingReturn ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <ReturnIcon size={16} />
                    Submit Return Request
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  };

  const MobileFiltersMenu = () => {
    if (!showMobileMenu) return null;
    return (
      <div className="fixed inset-0 z-50 bg-black/50 md:hidden">
        <div ref={mobileMenuRef} className="absolute top-0 right-0 h-full overflow-y-auto bg-white shadow-xl w-80">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Filters</h3>
            <button onClick={() => setShowMobileMenu(false)} className="p-2 rounded-lg hover:bg-gray-100">
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 space-y-6">
            <div>
              <h4 className="mb-3 text-sm font-medium text-gray-900">Status</h4>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_FILTERS.map((s) => (
                  <button
                    key={s}
                    onClick={() => { setStatusFilter(s); setShowMobileMenu(false); }}
                    className={`px-3 py-2 text-sm rounded-lg border ${statusFilter === s ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-medium text-gray-900">Sort By</h4>
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setShowMobileMenu(false); }}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
            <button
              onClick={() => { setQuery(""); setStatusFilter("all"); setDateRange({ start: "", end: "" }); setShowMobileMenu(false); }}
              className="w-full py-2 text-sm font-medium text-white bg-gray-900 rounded-lg"
            >
              Clear All
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="mb-6">
          <Title text1="MY" text2="ORDERS" />
          <p className="mt-2 text-sm text-gray-600">View and manage all your orders in one place</p>
        </div>

        {/* Toolbar */}
        <div className="mb-6">
          <div className="flex flex-col gap-4">
            {/* Search and Menu */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <SearchIcon className="w-4 h-4 text-gray-400" />
                </div>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search orders by product or order ID..."
                  className="w-full py-2.5 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-gray-400 outline-none"
                />
              </div>
              <button
                data-menu-button
                onClick={() => setShowMobileMenu(true)}
                className="md:hidden p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <MenuIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Desktop Filters */}
            <div className="hidden md:flex md:items-center md:justify-between">
              <div className="flex flex-wrap gap-2">
                {STATUS_FILTERS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${statusFilter === s ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="pl-4 pr-10 py-1.5 text-sm border border-gray-300 rounded-lg appearance-none bg-white cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <ChevronIcon className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Mobile Quick Filters */}
            <div className="flex gap-2 pb-1 overflow-x-auto md:hidden">
              {STATUS_FILTERS.slice(0, 4).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 text-xs rounded-lg border whitespace-nowrap ${statusFilter === s ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-300 text-gray-700'}`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">{filteredSorted.length} {filteredSorted.length === 1 ? 'order' : 'orders'} found</p>
          {(query || statusFilter !== "all") && (
            <button
              onClick={() => { setQuery(""); setStatusFilter("all"); setDateRange({ start: "", end: "" }); }}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Order List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredSorted.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {filteredSorted.map((item, idx) => (
              <OrderCard key={idx} item={item} />
            ))}
          </div>
        )}

        {/* Info Notice */}
        <div className="p-3 mt-6 text-center border rounded-lg bg-amber-50 border-amber-200">
          <p className="text-sm text-amber-700">
            Orders can only be deleted after they are delivered, cancelled, or returned.
          </p>
        </div>
      </div>

      {/* Modals */}
      <SupportModal />
      <ReviewModal />
      <DeleteConfirmationModal />
      <ReturnRequestModal />
      <MobileFiltersMenu />
    </div>
  );
};

export default Orders;