import React, { useEffect, useState, useMemo } from 'react';
import axios from '../utils/axiosConfig';
import { BACKEND_URL, CURRENCY } from '../constants/appConstants';
import { toast } from 'react-toastify';
import { assets } from '../assets/assets';
import { useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiFilter,
  FiDownload,
  FiEye,
  FiEdit,
  FiTruck,
  FiPackage,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiUser,
  FiMapPin,
  FiDollarSign,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiChevronUp,
  FiShoppingBag,
  FiTrendingUp,
  FiBarChart2,
  FiRefreshCw
} from 'react-icons/fi';
import {
  IoSparkles,
  IoFlash,
  IoTime,
  IoStatsChart,
  IoAlertCircle,
  IoPrint,
  IoShareSocial,
  IoEllipsisVertical
} from 'react-icons/io5';
import { motion, AnimatePresence } from 'framer-motion';

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'descending' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [stats, setStats] = useState({
    total: 0,
    placed: 0,
    packing: 0,
    shipped: 0,
    outForDelivery: 0,
    delivered: 0,
    canceled: 0
  });
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const getDisplayOrderId = (order) => order?.orderId || order?._id || '';
  const getShortOrderId = (order) => {
    const displayOrderId = getDisplayOrderId(order);
    return displayOrderId.startsWith('MEZ-') ? displayOrderId : displayOrderId.slice(-8);
  };

  const fetchAllOrders = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        BACKEND_URL + '/api/order/list',
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      if (response.data.success) {
        const reversed = response.data.orders.reverse();
        setOrders(reversed);
        setFilteredOrders(reversed);
        calculateStats(reversed);
        toast.success('🎉 Orders loaded successfully');
      } else {
        toast.error(response.data.message);
        setError(response.data.message);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch orders');
      setError(error.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (orders) => {
    const stats = {
      total: orders.length,
      placed: orders.filter(order => order.status === 'Order Placed').length,
      packing: orders.filter(order => order.status === 'Packing').length,
      shipped: orders.filter(order => order.status === 'Shipped').length,
      outForDelivery: orders.filter(order => order.status === 'Out for delivery').length,
      delivered: orders.filter(order => order.status === 'Delivered').length,
      canceled: orders.filter(order => order.status === 'Canceled').length
    };
    setStats(stats);
  };

  const statusHandler = async (event, orderId) => {
    setLoading(true);
    try {
      const response = await axios.post(
        BACKEND_URL + '/api/order/status',
        { orderId, status: event.target.value },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      if (response.data.success) {
        toast.success('✅ Status updated successfully');
        await fetchAllOrders();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Error updating status');
    } finally {
      setLoading(false);
    }
  };

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const closeOrderDetails = () => {
    setShowOrderDetails(false);
    setSelectedOrder(null);
  };

  const handlePrintReceipt = (order) => {
    const receiptContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - Order #${getDisplayOrderId(order)}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Inter', sans-serif; 
            margin: 0;
            padding: 40px 30px;
            line-height: 1.6;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
          }
          .receipt-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
            overflow: hidden;
          }
          .receipt-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
          }
          .company-name { font-size: 32px; font-weight: 700; margin-bottom: 8px; }
          .company-tagline { font-size: 16px; opacity: 0.9; margin-bottom: 20px; }
          .receipt-title { 
            font-size: 20px; font-weight: 600;
            background: rgba(255,255,255,0.1);
            padding: 12px 24px;
            border-radius: 12px;
            display: inline-block;
          }
          .receipt-content { padding: 40px; }
          .order-info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 30px;
            margin-bottom: 40px;
          }
          .info-card {
            background: #f8fafc;
            border-radius: 16px;
            padding: 24px;
            border: 1px solid #e2e8f0;
          }
          .section-title {
            font-size: 18px;
            font-weight: 600;
            color: #1e293b;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .info-row { 
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid #f1f5f9;
          }
          .info-label { font-weight: 500; color: #64748b; }
          .info-value { font-weight: 600; color: #1e293b; text-align: right; }
          .status-badge {
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
          }
          .items-table { 
            width: 100%;
            border-collapse: collapse;
            border-radius: 16px;
            overflow: hidden;
          }
          .items-table th { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 16px 20px;
            text-align: left;
          }
          .items-table td { 
            padding: 16px 20px;
            border-bottom: 1px solid #f1f5f9;
          }
          .total-section {
            background: #f8fafc;
            border-radius: 16px;
            padding: 24px;
            margin-top: 30px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
          }
          .receipt-footer {
            background: #1e293b;
            color: white;
            padding: 30px 40px;
            text-align: center;
          }
          .thank-you { font-size: 18px; font-weight: 600; margin-bottom: 12px; }
          @media print {
            body { background: white !important; padding: 0; }
            .receipt-container { box-shadow: none; border-radius: 0; }
            .print-controls { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="receipt-header">
            <div class="company-name">Mondal Export Zone</div>
            <div class="company-tagline">Premium Quality Products Worldwide</div>
            <div class="receipt-title">ORDER RECEIPT</div>
          </div>
          <div class="receipt-content">
            <div class="order-info-grid">
              <div class="info-card">
                <div class="section-title">Order Information</div>
                <div class="info-row"><span class="info-label">Order ID</span><span class="info-value">#${order._id.substring(0, 8)}</span></div>
                <div class="info-row"><span class="info-label">Order Date</span><span class="info-value">${new Date(order.date).toLocaleString()}</span></div>
                <div class="info-row"><span class="info-label">Status</span><span class="info-value">${order.status}</span></div>
                <div class="info-row"><span class="info-label">Payment Method</span><span class="info-value">${order.paymentMethod.toUpperCase()}</span></div>
              </div>
              <div class="info-card">
                <div class="section-title">Customer Information</div>
                <div class="info-row"><span class="info-label">Name</span><span class="info-value">${order.address.firstName} ${order.address.lastName}</span></div>
                <div class="info-row"><span class="info-label">Email</span><span class="info-value">${order.address.email}</span></div>
                <div class="info-row"><span class="info-label">Phone</span><span class="info-value">${order.address.phone}</span></div>
                <div class="info-row"><span class="info-label">Address</span><span class="info-value">${order.address.street}, ${order.address.city}, ${order.address.state}, ${order.address.zipcode}</span></div>
              </div>
            </div>
            <div class="section-title">Order Items</div>
            <table class="items-table">
              <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
              <tbody>
                ${order.items.map(item => `
                  <tr>
                    <td>${item.name}</td>
                    <td>${item.quantity}</td>
                    <td>${CURRENCY}${item.price}</td>
                    <td><strong>${CURRENCY}${(item.price * item.quantity).toFixed(2)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="total-section">
              <div class="total-row"><span class="info-label">Subtotal</span><span class="info-value">${CURRENCY}${order.amount}</span></div>
              <div class="total-row"><span class="info-label">Shipping</span><span class="info-value">${CURRENCY}0.00</span></div>
              <div class="total-row" style="border-top: 2px solid #cbd5e1; margin-top: 16px; padding-top: 16px;">
                <span class="info-label" style="font-size: 18px;">Total</span>
                <span class="info-value" style="font-size: 24px; font-weight: 700;">${CURRENCY}${order.amount}</span>
              </div>
            </div>
          </div>
          <div class="receipt-footer">
            <div class="thank-you">Thank you for your purchase!</div>
            <div>📧 support@mondalexport.com • 📞 +1 (555) 123-4567</div>
            <div style="margin-top: 8px;">🌐 www.mondalexportzone.com</div>
          </div>
        </div>
        <div class="print-controls" style="position: fixed; bottom: 20px; right: 20px;">
          <button onclick="window.print()" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 12px; cursor: pointer;">🖨️ Print</button>
          <button onclick="window.close()" style="padding: 12px 24px; background: #64748b; color: white; border: none; border-radius: 12px; cursor: pointer;">Close</button>
        </div>
        <script>setTimeout(() => window.print(), 500);</script>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    printWindow.document.write(receiptContent);
    printWindow.document.close();
    toast.success('🖨️ Opening print dialog...');
  };

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedOrders = useMemo(() => {
    let sortableItems = [...filteredOrders];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredOrders, sortConfig]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedOrders.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedOrders.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  useEffect(() => {
    let filtered = [...orders];

    if (searchQuery.trim() !== '') {
      filtered = filtered.filter((order) =>
        order.items.some((item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
        ) ||
        order._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.address.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.address.lastName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    if (dateFilter !== 'all') {
      const today = new Date();
      filtered = filtered.filter((order) => {
        const orderDate = new Date(order.date);
        switch (dateFilter) {
          case 'today':
            return orderDate.toDateString() === today.toDateString();
          case 'week':
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(today.getDate() - 7);
            return orderDate >= oneWeekAgo;
          case 'month':
            const oneMonthAgo = new Date();
            oneMonthAgo.setMonth(today.getMonth() - 1);
            return orderDate >= oneMonthAgo;
          default:
            return true;
        }
      });
    }

    setFilteredOrders(filtered);
    setCurrentPage(1);
  }, [searchQuery, statusFilter, dateFilter, orders]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Order Placed': return 'from-blue-500 to-blue-600';
      case 'Packing': return 'from-yellow-500 to-orange-500';
      case 'Shipped': return 'from-indigo-500 to-purple-500';
      case 'Out for delivery': return 'from-purple-500 to-pink-500';
      case 'Delivered': return 'from-green-500 to-emerald-600';
      case 'Canceled': return 'from-red-500 to-red-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Order Placed': return <FiShoppingBag size={16} />;
      case 'Packing': return <FiPackage size={16} />;
      case 'Shipped': return <FiTruck size={16} />;
      case 'Out for delivery': return <IoFlash size={16} />;
      case 'Delivered': return <FiCheckCircle size={16} />;
      case 'Canceled': return <FiXCircle size={16} />;
      default: return <FiClock size={16} />;
    }
  };

  const exportToCSV = () => {
    const headers = ['Order ID', 'Customer', 'Items', 'Amount', 'Status', 'Date', 'Payment Method', 'Payment Status'];
    const csvData = filteredOrders.map(order => [
      order._id,
      `${order.address.firstName} ${order.address.lastName}`,
      order.items.map(item => `${item.name} (x${item.quantity})`).join('; '),
      `${CURRENCY}${order.amount}`,
      order.status,
      new Date(order.date).toLocaleDateString(),
      order.paymentMethod,
      order.payment ? 'Done' : 'Pending'
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `orders_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    URL.revokeObjectURL(url);
    toast.success('📊 CSV exported successfully');
  };

  const StatCard = ({ icon, value, label, trend, color, subtitle }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className="relative p-6 transition-all duration-300 bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-md group"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="mt-1 text-sm font-medium text-gray-500">{label}</p>
          {subtitle && <p className="mt-1 text-xs text-gray-400">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              <FiTrendingUp className={trend > 0 ? '' : 'rotate-180'} />
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${color} text-white group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );

  const OrderCard = ({ order }) => {
    const statusColor = getStatusColor(order.status);
    const statusIcon = getStatusIcon(order.status);

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 transition-all duration-300 bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-lg group"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Order ID</p>
            <p className="font-mono text-sm font-bold text-gray-900">#{order._id.slice(-8)}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white rounded-full bg-gradient-to-r ${statusColor}`}>
              {statusIcon}
              {order.status}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600">
            <FiUser className="text-white" size={16} />
          </div>
          <div>
            <p className="font-medium text-gray-900">{order.address.firstName} {order.address.lastName}</p>
            <p className="text-sm text-gray-500">{order.address.email}</p>
          </div>
        </div>

        <div className="mb-4">
          <p className="mb-2 text-sm font-medium text-gray-500">Items ({order.items.length})</p>
          <div className="space-y-2">
            {order.items.slice(0, 2).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 overflow-hidden bg-gray-200 rounded-lg">
                    <img
                      src={item.image || 'https://placehold.co/100x100?text=No+Image'}
                      alt={item.name}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                </div>
                <p className="text-sm font-medium text-gray-900">{CURRENCY}{item.price * item.quantity}</p>
              </div>
            ))}
            {order.items.length > 2 && (
              <p className="text-xs text-center text-gray-500">+{order.items.length - 2} more items</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div>
            <p className="text-sm text-gray-500">Total Amount</p>
            <p className="text-lg font-bold text-gray-900">{CURRENCY}{order.amount}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => viewOrderDetails(order)}
              className="p-2 text-blue-600 transition-colors rounded-lg cursor-pointer bg-blue-50 hover:bg-blue-100 group/btn"
              title="View details"
            >
              <FiEye size={16} className="transition-transform group-hover/btn:scale-110" />
            </button>
            <select
              onChange={(event) => statusHandler(event, order._id)}
              value={order.status}
              disabled={loading}
              className="text-xs transition-all duration-200 border-gray-200 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Order Placed">Order Placed</option>
              <option value="Packing">Packing</option>
              <option value="Shipped">Shipped</option>
              <option value="Out for delivery">Out for delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Canceled">Canceled</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <FiCalendar size={12} />
            {new Date(order.date).toLocaleDateString()}
          </div>
          <div className="flex items-center gap-1">
            <FiDollarSign size={12} />
            {order.payment ? 'Paid' : 'Pending'}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-gray-50 to-blue-50/30">
      <div className="mx-auto max-w-7xl">
        {/* Header Section */}
        <div className="flex flex-col gap-6 mb-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-gray-900 to-blue-600 bg-clip-text">
              Orders Management
            </h1>
            <p className="mt-2 text-gray-500">Track and manage all customer orders</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex p-1 bg-white border border-gray-200 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 cursor-pointer ${viewMode === 'grid'
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 cursor-pointer ${viewMode === 'list'
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                List
              </button>
            </div>

            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 cursor-pointer rounded-xl hover:bg-gray-50 hover:shadow-sm"
            >
              <FiDownload size={16} />
              Export CSV
            </button>

            <button
              onClick={fetchAllOrders}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 cursor-pointer rounded-xl hover:bg-gray-50 disabled:opacity-50 hover:shadow-sm"
            >
              <FiRefreshCw className={loading ? 'animate-spin' : ''} size={16} />
              Refresh
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<FiShoppingBag size={24} />}
            value={stats.total}
            label="Total Orders"
            trend={12}
            color="from-blue-500 to-blue-600"
            subtitle="All time"
          />
          <StatCard
            icon={<FiPackage size={24} />}
            value={stats.placed + stats.packing}
            label="To Process"
            trend={8}
            color="from-yellow-500 to-orange-500"
            subtitle="Ready for action"
          />
          <StatCard
            icon={<FiTruck size={24} />}
            value={stats.shipped + stats.outForDelivery}
            label="In Transit"
            trend={15}
            color="from-indigo-500 to-purple-500"
            subtitle="On the way"
          />
          <StatCard
            icon={<FiCheckCircle size={24} />}
            value={stats.delivered}
            label="Delivered"
            trend={-5}
            color="from-green-500 to-emerald-600"
            subtitle="Completed"
          />
        </div>

        {/* Search and Filter Bar */}
        <div className="p-6 mb-8 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <FiSearch className="absolute text-gray-400 transform -translate-y-1/2 left-4 top-1/2" />
              <input
                type="text"
                placeholder="Search by product, order ID, or customer name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-3 pl-12 pr-4 text-sm transition-all duration-200 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50 cursor-text"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-3 font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 cursor-pointer rounded-xl hover:bg-gray-50 hover:shadow-sm"
              >
                <FiFilter />
                Filters
                {showFilters ? <FiChevronUp /> : <FiChevronDown />}
              </button>
            </div>
          </div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 gap-6 p-6 mt-6 border border-gray-100 rounded-2xl bg-gray-50/50 md:grid-cols-3">
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-4 py-3 text-sm transition-all duration-200 bg-white border border-gray-200 cursor-pointer rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Order Placed">Order Placed</option>
                      <option value="Packing">Packing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out for delivery">Out for delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Canceled">Canceled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">Date Range</label>
                    <select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="w-full px-4 py-3 text-sm transition-all duration-200 bg-white border border-gray-200 cursor-pointer rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Dates</option>
                      <option value="today">Today</option>
                      <option value="week">Last 7 Days</option>
                      <option value="month">Last 30 Days</option>
                    </select>
                  </div>

                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">Items Per Page</label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(parseInt(e.target.value))}
                      className="w-full px-4 py-3 text-sm transition-all duration-200 bg-white border border-gray-200 cursor-pointer rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="5">5 per page</option>
                      <option value="10">10 per page</option>
                      <option value="25">25 per page</option>
                      <option value="50">50 per page</option>
                    </select>
                  </div>

                  <div className="flex items-end md:col-span-3">
                    <button
                      onClick={() => {
                        setStatusFilter('All');
                        setDateFilter('all');
                        setSearchQuery('');
                      }}
                      className="px-6 py-3 font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 cursor-pointer rounded-xl hover:bg-gray-50 hover:shadow-sm"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-blue-200 rounded-full border-t-transparent"></div>
            </div>
            <p className="mt-4 font-medium text-gray-600">Loading orders...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-6 mb-6 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <IoAlertCircle size={24} className="text-red-500" />
                <div>
                  <p className="font-medium">Error loading orders</p>
                  <p className="text-sm text-red-600/80">{error}</p>
                </div>
              </div>
              <button
                onClick={fetchAllOrders}
                className="px-4 py-2 text-sm font-medium text-white transition-colors bg-red-500 rounded-lg cursor-pointer hover:bg-red-600"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Grid View */}
        {!loading && currentItems.length > 0 && viewMode === 'grid' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {currentItems.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
        )}

        {/* List View */}
        {!loading && currentItems.length > 0 && viewMode === 'list' && (
          <div className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-100 bg-gray-50/50">
                  <tr>
                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-left text-gray-500 uppercase cursor-pointer hover:bg-gray-100/50" onClick={() => handleSort('_id')}>
                      <div className="flex items-center gap-1">Order ID</div>
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-left text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-left text-gray-500 uppercase">Items</th>
                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-left text-gray-500 uppercase cursor-pointer hover:bg-gray-100/50" onClick={() => handleSort('amount')}>
                      <div className="flex items-center gap-1">Amount</div>
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-left text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-left text-gray-500 uppercase cursor-pointer hover:bg-gray-100/50" onClick={() => handleSort('date')}>
                      <div className="flex items-center gap-1">Date</div>
                    </th>
                    <th className="px-6 py-4 text-sm font-semibold tracking-wider text-left text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {currentItems.map((order) => {
                    const statusColor = getStatusColor(order.status);
                    const statusIcon = getStatusIcon(order.status);

                    return (
                      <tr key={order._id} className="transition-all duration-200 hover:bg-gray-50/50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">
                          <div className="font-mono">#{order._id.slice(-8)}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                          <div>
                            <p className="font-medium text-gray-900">{order.address.firstName} {order.address.lastName}</p>
                            <p className="text-xs text-gray-400">{order.address.email}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          <div className="flex flex-wrap gap-1">
                            {order.items.slice(0, 2).map((item, idx) => (
                              <span key={idx} className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-800 bg-gray-100 rounded-lg">
                                {item.name} (x{item.quantity})
                              </span>
                            ))}
                            {order.items.length > 2 && (
                              <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-800 bg-gray-100 rounded-lg">
                                +{order.items.length - 2} more
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-gray-900 whitespace-nowrap">
                          {CURRENCY}{order.amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white rounded-full bg-gradient-to-r ${statusColor}`}>
                            {statusIcon}
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                          {new Date(order.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => viewOrderDetails(order)}
                              className="p-2 text-blue-600 transition-all duration-200 rounded-lg cursor-pointer hover:bg-blue-50 hover:scale-105"
                              title="View details"
                            >
                              <FiEye size={16} />
                            </button>
                            <select
                              onChange={(event) => statusHandler(event, order._id)}
                              value={order.status}
                              disabled={loading}
                              className="text-xs transition-all duration-200 border-gray-200 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="Order Placed">Order Placed</option>
                              <option value="Packing">Packing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Out for delivery">Out for delivery</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Canceled">Canceled</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && currentItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <div className="mb-6 text-gray-300">
              <FiShoppingBag size={80} />
            </div>
            <h3 className="mb-3 text-xl font-semibold text-gray-700">No orders found</h3>
            <p className="max-w-md mb-6 text-center text-gray-500">
              {searchQuery || statusFilter !== 'All' || dateFilter !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'No orders have been placed yet.'}
            </p>
            {(searchQuery || statusFilter !== 'All' || dateFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                  setDateFilter('all');
                }}
                className="px-6 py-3 font-medium text-blue-600 transition-all duration-200 rounded-lg cursor-pointer bg-blue-50 hover:bg-blue-100 hover:shadow-sm"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 mt-8 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span className="font-medium">Showing</span>
              <span className="font-bold text-blue-600">{indexOfFirstItem + 1}-{Math.min(indexOfLastItem, sortedOrders.length)}</span>
              <span className="font-medium">of</span>
              <span className="font-bold text-gray-900">{sortedOrders.length}</span>
              <span className="font-medium">results</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiChevronLeft size={16} />
                Previous
              </button>

              <div className="flex gap-1 mx-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNumber;
                  if (totalPages <= 5) {
                    pageNumber = i + 1;
                  } else if (currentPage <= 3) {
                    pageNumber = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNumber = totalPages - 4 + i;
                  } else {
                    pageNumber = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => paginate(pageNumber)}
                      className={`w-8 h-8 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${currentPage === pageNumber
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Order Details Modal */}
        {showOrderDetails && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
            <div
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between p-6 bg-white border-b border-gray-100 rounded-t-2xl">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Order Details</h3>
                  <p className="mt-1 text-sm text-gray-500 ">Order #{selectedOrder._id.substring(0, 8)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="p-2 text-gray-400 transition-colors rounded-lg cursor-pointer hover:bg-gray-100 hover:text-gray-600"
                    onClick={() => handlePrintReceipt(selectedOrder)}
                    title="Print Receipt"
                  >
                    <IoPrint size={18} />
                  </button>
                  <button
                    type="button"
                    className="p-2 text-gray-400 transition-colors rounded-lg cursor-pointer hover:bg-gray-100 hover:text-red-500"
                    onClick={closeOrderDetails}
                    title="Close"
                  >
                    <FiXCircle size={18} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Order Summary */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl">
                    <h4 className="mb-2 font-semibold text-blue-900">Order Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-blue-700">Date:</span><span>{new Date(selectedOrder.date).toLocaleString()}</span></div>
                      <div className="flex justify-between"><span className="text-blue-700">Status:</span><span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-bold text-white rounded-full bg-gradient-to-r ${getStatusColor(selectedOrder.status)}`}>{getStatusIcon(selectedOrder.status)}{selectedOrder.status}</span></div>
                      <div className="flex justify-between"><span className="text-blue-700">Payment:</span><span className={selectedOrder.payment ? 'text-green-600' : 'text-orange-600'}>{selectedOrder.payment ? 'Completed' : 'Pending'}</span></div>
                      <div className="flex justify-between"><span className="text-blue-700">Method:</span><span>{selectedOrder.paymentMethod}</span></div>
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl">
                    <h4 className="mb-2 font-semibold text-green-900">Amount Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-green-700">Subtotal:</span><span>{CURRENCY}{selectedOrder.amount}</span></div>
                      <div className="flex justify-between"><span className="text-green-700">Shipping:</span><span>{CURRENCY}0.00</span></div>
                      <div className="flex justify-between pt-2 border-t border-green-200"><span className="font-semibold text-green-900">Total:</span><span className="text-lg font-bold text-green-900">{CURRENCY}{selectedOrder.amount}</span></div>
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl">
                    <h4 className="mb-2 font-semibold text-purple-900">Customer Information</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2"><FiUser className="text-purple-600" size={14} /><span>{selectedOrder.address.firstName} {selectedOrder.address.lastName}</span></div>
                      <div className="flex items-center gap-2"><FiMapPin className="text-purple-600" size={14} /><span>{selectedOrder.address.street}, {selectedOrder.address.city}</span></div>
                      <div className="text-purple-700">{selectedOrder.address.state}, {selectedOrder.address.zipcode}</div>
                      <div className="text-purple-700">{selectedOrder.address.country}</div>
                      <div className="text-purple-700">{selectedOrder.address.phone}</div>
                      <div className="text-purple-700">{selectedOrder.address.email}</div>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h4 className="mb-4 font-semibold text-gray-900">Order Items ({selectedOrder.items.length})</h4>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 overflow-hidden bg-white border border-gray-200 rounded-lg">
                            <img src={item.image || 'https://placehold.co/100x100?text=No+Image'} alt={item.name} className="object-cover w-full h-full" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                              <span>Qty: {item.quantity}</span>
                              {item.size && <span>Size: {item.size}</span>}
                              {item.color && <div className="flex items-center gap-1"><span>Color:</span><span className="w-3 h-3 border rounded-full" style={{ backgroundColor: item.color }} /></div>}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-gray-900">{CURRENCY}{item.price * item.quantity}</p>
                          <p className="text-sm text-gray-500">{CURRENCY}{item.price} each</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 p-6 bg-white border-t border-gray-100 rounded-b-2xl">
                <div className="flex gap-3">
                  <button type="button" className="flex-1 px-6 py-3 text-base font-medium text-white transition-all duration-200 bg-blue-600 rounded-xl hover:bg-blue-700" onClick={closeOrderDetails}>Close</button>
                  <button type="button" className="flex-1 px-6 py-3 text-base font-medium text-blue-600 transition-all duration-200 border border-blue-200 rounded-xl bg-blue-50 hover:bg-blue-100" onClick={() => handlePrintReceipt(selectedOrder)}>Print Receipt</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;