import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from '../utils/axiosConfig';
import { BACKEND_URL, CURRENCY } from '../constants/appConstants';
import { toast } from 'react-toastify';

// Icons from react-icons (already in your project)
import { 
  AiOutlineShoppingCart, 
  AiOutlineCheckCircle, 
  AiOutlineClockCircle, 
  AiOutlineAppstore, 
  AiOutlineWarning, 
  AiOutlineDollarCircle,
  AiOutlineArrowUp,
  AiOutlineReload,
  AiOutlineFileText,
  AiOutlinePlus,
  AiOutlineEye,
  AiOutlineTruck,
  AiOutlineBarChart,
  AiOutlineBell,
  AiOutlineUser,
  AiOutlineMail,
  AiOutlineCalendar
} from 'react-icons/ai';
import { 
  IoBagHandleOutline, 
  IoCubeOutline, 
  IoTrendingUpOutline,
  IoArrowForwardOutline 
} from 'react-icons/io5';
import { BsGraphUp, BsBoxSeam, BsPeople } from 'react-icons/bs';
import { MdAnalytics, MdInventory, MdWarning } from 'react-icons/md';

const Dashboard = ({ token }) => {
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [recentCustomers, setRecentCustomers] = useState([]);
    const [salesData, setSalesData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchDashboardData();
    }, [token]);

    const fetchDashboardData = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const [ordersRes, productsRes, lowStockRes] = await Promise.all([
                axios.post(`${BACKEND_URL}/api/order/list`, {}, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${BACKEND_URL}/api/admin/product/products`, { 
                    headers: { Authorization: `Bearer ${token}` }, 
                    params: { status: 'all', limit: 100 } 
                }),
                axios.get(`${BACKEND_URL}/api/product/low-stock?threshold=10`, { 
                    headers: { Authorization: `Bearer ${token}` } 
                }),
            ]);

            const ordersData = ordersRes.data?.orders || [];
            const productsData = productsRes.data?.products || [];
            const lowStockData = lowStockRes.data?.products || [];

            setOrders(ordersData);
            setProducts(productsData);
            setLowStockProducts(lowStockData);

            // Extract unique customers from orders
            const customersMap = new Map();
            ordersData.forEach(order => {
                if (order.userId && !customersMap.has(order.userId._id)) {
                    customersMap.set(order.userId._id, {
                        id: order.userId._id,
                        name: order.userId.name || 'Anonymous',
                        email: order.userId.email,
                        lastOrderDate: order.date,
                        totalSpent: order.amount
                    });
                }
            });
            const recentCustomersList = Array.from(customersMap.values())
                .sort((a, b) => new Date(b.lastOrderDate) - new Date(a.lastOrderDate))
                .slice(0, 5);
            setRecentCustomers(recentCustomersList);

            // Process sales data for chart
            const salesByMonth = new Map();
            ordersData.forEach(order => {
                if (order.status === 'Delivered') {
                    const date = new Date(order.date);
                    const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
                    const amount = order.amount || 0;
                    salesByMonth.set(monthKey, (salesByMonth.get(monthKey) || 0) + amount);
                }
            });
            const salesChartData = Array.from(salesByMonth.entries())
                .sort((a, b) => a[0].localeCompare(b[0]))
                .slice(-6)
                .map(([month, amount]) => ({
                    month: new Date(month + '-01').toLocaleDateString(undefined, { month: 'short', year: 'numeric' }),
                    amount
                }));
            setSalesData(salesChartData);

        } catch (error) {
            console.error('Dashboard fetch error:', error);
            toast.error('Failed to load dashboard data');
            setOrders([]);
            setProducts([]);
            setLowStockProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchDashboardData();
        setRefreshing(false);
        toast.success('Dashboard refreshed');
    };

    const orderStats = useMemo(() => {
        const totalRevenue = orders.reduce((sum, order) => sum + (order.amount || 0), 0);
        const delivered = orders.filter((order) => order.status === 'Delivered').length;
        const pending = orders.filter((order) => ['Order Placed', 'Packing', 'Shipped', 'Out for delivery'].includes(order.status)).length;
        const cancelled = orders.filter((order) => order.status === 'Cancelled').length;
        const averageOrderValue = delivered > 0 ? totalRevenue / delivered : 0;
        
        return { totalRevenue, delivered, pending, cancelled, averageOrderValue };
    }, [orders]);

    const inventoryStats = useMemo(() => {
        const totalStock = products.reduce((sum, product) => sum + (product.stock || 0), 0);
        const outOfStock = products.filter(p => (p.stock || 0) === 0).length;
        const activeProducts = products.filter(p => p.isActive !== false).length;
        const totalValue = products.reduce((sum, product) => sum + ((product.price || 0) * (product.stock || 0)), 0);
        
        return { totalStock, outOfStock, activeProducts, totalValue };
    }, [products]);

    const statCards = [
        { 
            label: 'Total Orders', 
            value: orders.length, 
            icon: AiOutlineShoppingCart,
            color: 'from-blue-500 to-blue-600',
            bgLight: 'bg-blue-50',
            iconColor: 'text-blue-600',
            trend: '+12.5%'
        },
        { 
            label: 'Delivered Orders', 
            value: orderStats.delivered, 
            icon: AiOutlineCheckCircle,
            color: 'from-emerald-500 to-emerald-600',
            bgLight: 'bg-emerald-50',
            iconColor: 'text-emerald-600',
            trend: '+8.3%'
        },
        { 
            label: 'Pending Orders', 
            value: orderStats.pending, 
            icon: AiOutlineClockCircle,
            color: 'from-amber-500 to-amber-600',
            bgLight: 'bg-amber-50',
            iconColor: 'text-amber-600',
            trend: '-2.1%'
        },
        { 
            label: 'Total Products', 
            value: products.length, 
            icon: IoCubeOutline,
            color: 'from-violet-500 to-violet-600',
            bgLight: 'bg-violet-50',
            iconColor: 'text-violet-600',
            trend: '+3%'
        },
        { 
            label: 'Low Stock Alerts', 
            value: lowStockProducts.length, 
            icon: AiOutlineWarning,
            color: 'from-rose-500 to-rose-600',
            bgLight: 'bg-rose-50',
            iconColor: 'text-rose-600',
            warning: lowStockProducts.length > 0
        },
        { 
            label: 'Total Revenue', 
            value: `${CURRENCY}${orderStats.totalRevenue.toLocaleString()}`, 
            icon: AiOutlineDollarCircle,
            color: 'from-indigo-500 to-indigo-600',
            bgLight: 'bg-indigo-50',
            iconColor: 'text-indigo-600',
            trend: '+15.2%'
        },
    ];

    const formatDate = (date) => {
        const now = new Date();
        const orderDate = new Date(date);
        const diffDays = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return orderDate.toLocaleDateString();
    };

    const getStatusBadge = (status) => {
        const badges = {
            'Delivered': 'bg-emerald-100 text-emerald-700',
            'Shipped': 'bg-blue-100 text-blue-700',
            'Out for delivery': 'bg-purple-100 text-purple-700',
            'Packing': 'bg-yellow-100 text-yellow-700',
            'Order Placed': 'bg-gray-100 text-gray-700',
            'Cancelled': 'bg-red-100 text-red-700'
        };
        return badges[status] || 'bg-gray-100 text-gray-700';
    };

    const recentOrders = useMemo(() => [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5), [orders]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen px-4">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
                    <p className="text-lg font-medium text-gray-600">Loading dashboard...</p>
                    <p className="mt-1 text-sm text-gray-400">Fetching your latest data</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col justify-between mb-8 md:flex-row md:items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="mt-2 text-gray-600">Track orders, products, inventory risk, and revenue at a glance.</p>
                    </div>
                    <div className="flex gap-3 mt-4 md:mt-0">
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-colors bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                        >
                            <AiOutlineReload className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                        <Link
                            to="/admin/reports"
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white transition-colors bg-gray-900 rounded-lg hover:bg-gray-800"
                        >
                            <AiOutlineFileText className="w-4 h-4" />
                            Generate Report
                        </Link>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    {statCards.map((card, index) => {
                        const Icon = card.icon;
                        return (
                            <motion.div
                                key={card.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="relative overflow-hidden transition-all duration-300 bg-white border border-gray-200 shadow-sm group rounded-2xl hover:shadow-md"
                            >
                                <div className={`absolute top-0 left-0 h-1 w-full bg-gradient-to-r ${card.color}`}></div>
                                <div className="p-5">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className={`rounded-xl ${card.bgLight} p-2.5`}>
                                            <Icon className={`w-5 h-5 ${card.iconColor}`} />
                                        </div>
                                        {card.trend && (
                                            <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600">
                                                <AiOutlineArrowUp className="w-3 h-3" />
                                                {card.trend}
                                            </span>
                                        )}
                                    </div>
                                    <p className={`text-2xl font-bold text-gray-900 ${card.warning ? 'text-rose-600' : ''}`}>
                                        {card.value}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">{card.label}</p>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Charts and Analytics Row */}
                <div className="grid grid-cols-1 gap-6 mb-8 lg:grid-cols-2">
                    {/* Sales Chart */}
                    <div className="p-6 bg-white border border-gray-200 shadow-sm rounded-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">Sales Overview</h2>
                                <p className="text-xs text-gray-500">Last 6 months performance</p>
                            </div>
                            <BsGraphUp className="w-5 h-5 text-gray-400" />
                        </div>
                        {salesData.length === 0 ? (
                            <div className="flex items-center justify-center py-12">
                                <p className="text-sm text-gray-500">No sales data available</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {salesData.map((data, idx) => {
                                    const maxAmount = Math.max(...salesData.map(d => d.amount), 1);
                                    const percentage = (data.amount / maxAmount) * 100;
                                    return (
                                        <div key={idx} className="group">
                                            <div className="flex items-center justify-between mb-1 text-sm">
                                                <span className="text-gray-600">{data.month}</span>
                                                <span className="font-semibold text-gray-900">{CURRENCY}{data.amount.toLocaleString()}</span>
                                            </div>
                                            <div className="relative h-2 overflow-hidden bg-gray-100 rounded-full">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${percentage}%` }}
                                                    transition={{ duration: 0.8, delay: idx * 0.1 }}
                                                    className="absolute h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600"
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Inventory Summary */}
                    <div className="p-6 bg-white border border-gray-200 shadow-sm rounded-2xl">
                        <h2 className="mb-4 text-lg font-semibold text-gray-800">Inventory Overview</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-500">Total Stock</span>
                                    <BsBoxSeam className="w-4 h-4 text-gray-400" />
                                </div>
                                <p className="text-2xl font-bold text-gray-900">{inventoryStats.totalStock.toLocaleString()}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-500">Active Products</span>
                                    <AiOutlineCheckCircle className="w-4 h-4 text-green-500" />
                                </div>
                                <p className="text-2xl font-bold text-gray-900">{inventoryStats.activeProducts}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-500">Out of Stock</span>
                                    <MdWarning className="w-4 h-4 text-red-500" />
                                </div>
                                <p className="text-2xl font-bold text-red-600">{inventoryStats.outOfStock}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-500">Inventory Value</span>
                                    <AiOutlineDollarCircle className="w-4 h-4 text-indigo-500" />
                                </div>
                                <p className="text-2xl font-bold text-indigo-600">{CURRENCY}{inventoryStats.totalValue.toLocaleString()}</p>
                            </div>
                        </div>
                        {lowStockProducts.length > 0 && (
                            <div className="p-3 mt-4 rounded-lg bg-amber-50 border border-amber-200">
                                <div className="flex items-center gap-2">
                                    <AiOutlineBell className="w-4 h-4 text-amber-600" />
                                    <span className="text-sm font-medium text-amber-800">
                                        {lowStockProducts.length} product(s) need restock
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Orders and Quick Actions */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    {/* Recent Orders */}
                    <div className="bg-white border border-gray-200 shadow-sm rounded-2xl xl:col-span-2">
                        <div className="flex items-center justify-between p-5 border-b border-gray-100">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">Recent Orders</h2>
                                <p className="text-xs text-gray-500">Latest customer orders</p>
                            </div>
                            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700">
                                View all
                                <IoArrowForwardOutline className="w-4 h-4" />
                            </Link>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {recentOrders.length === 0 ? (
                                <div className="p-8 text-center">
                                    <IoBagHandleOutline className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                    <p className="text-sm text-gray-500">No recent orders available</p>
                                </div>
                            ) : (
                                recentOrders.map((order, idx) => (
                                    <motion.div
                                        key={order._id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="flex items-center justify-between p-4 transition-colors hover:bg-gray-50"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className="px-2 py-1 text-xs font-mono font-medium bg-gray-100 rounded">
                                                    #{order._id?.slice(-8)}
                                                </span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusBadge(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-gray-500">
                                                <span className="flex items-center gap-1">
                                                    <AiOutlineCalendar className="w-3 h-3" />
                                                    {new Date(order.date).toLocaleDateString()}
                                                </span>
                                                {order.userId?.name && (
                                                    <span className="flex items-center gap-1">
                                                        <AiOutlineUser className="w-3 h-3" />
                                                        {order.userId.name}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-base font-bold text-gray-900">{CURRENCY}{order.amount?.toLocaleString()}</p>
                                            <p className="text-xs text-gray-500 capitalize">{order.paymentMethod === "cod" ? "Cash on Delivery" : order.paymentMethod}</p>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white border border-gray-200 shadow-sm rounded-2xl">
                        <div className="p-5 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-800">Quick Actions</h2>
                            <p className="text-xs text-gray-500">Common administrative tasks</p>
                        </div>
                        <div className="p-4 space-y-2">
                            <Link
                                to="/admin/add"
                                className="flex items-center justify-between p-3 transition-colors border border-gray-200 rounded-xl hover:bg-gray-50 group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-emerald-50">
                                        <AiOutlinePlus className="w-4 h-4 text-emerald-600" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">Add Product</span>
                                </div>
                                <IoArrowForwardOutline className="w-4 h-4 text-gray-400 transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link
                                to="/admin/list"
                                className="flex items-center justify-between p-3 transition-colors border border-gray-200 rounded-xl hover:bg-gray-50 group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-blue-50">
                                        <AiOutlineEye className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">Manage Products</span>
                                </div>
                                <IoArrowForwardOutline className="w-4 h-4 text-gray-400 transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link
                                to="/admin/inventory"
                                className="flex items-center justify-between p-3 transition-colors border border-gray-200 rounded-xl hover:bg-gray-50 group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-purple-50">
                                        <MdInventory className="w-4 h-4 text-purple-600" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">Inventory Management</span>
                                </div>
                                <IoArrowForwardOutline className="w-4 h-4 text-gray-400 transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link
                                to="/admin/low-stock"
                                className={`flex items-center justify-between p-3 transition-colors border rounded-xl group ${lowStockProducts.length > 0 ? 'border-rose-200 bg-rose-50 hover:bg-rose-100' : 'border-gray-200 hover:bg-gray-50'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${lowStockProducts.length > 0 ? 'bg-rose-100' : 'bg-gray-100'}`}>
                                        <AiOutlineWarning className={`w-4 h-4 ${lowStockProducts.length > 0 ? 'text-rose-600' : 'text-gray-600'}`} />
                                    </div>
                                    <span className={`text-sm font-medium ${lowStockProducts.length > 0 ? 'text-rose-700' : 'text-gray-700'}`}>
                                        Low Stock Alerts
                                        {lowStockProducts.length > 0 && (
                                            <span className="ml-2 px-1.5 py-0.5 text-xs bg-rose-200 text-rose-800 rounded-full">
                                                {lowStockProducts.length}
                                            </span>
                                        )}
                                    </span>
                                </div>
                                <IoArrowForwardOutline className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${lowStockProducts.length > 0 ? 'text-rose-400' : 'text-gray-400'}`} />
                            </Link>
                            <Link
                                to="/admin/analytics"
                                className="flex items-center justify-between p-3 transition-colors border border-gray-200 rounded-xl hover:bg-gray-50 group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-indigo-50">
                                        <MdAnalytics className="w-4 h-4 text-indigo-600" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700">Analytics & Reports</span>
                                </div>
                                <IoArrowForwardOutline className="w-4 h-4 text-gray-400 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Recent Customers Section */}
                {recentCustomers.length > 0 && (
                    <div className="mt-6">
                        <div className="bg-white border border-gray-200 shadow-sm rounded-2xl">
                            <div className="flex items-center justify-between p-5 border-b border-gray-100">
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-800">Recent Customers</h2>
                                    <p className="text-xs text-gray-500">Latest customer activity</p>
                                </div>
                                <BsPeople className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="divide-y divide-gray-100">
                                {recentCustomers.map((customer, idx) => (
                                    <motion.div
                                        key={customer.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="flex items-center justify-between p-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200">
                                                <span className="text-sm font-semibold text-gray-600">
                                                    {customer.name?.charAt(0) || 'U'}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{customer.name}</p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <AiOutlineMail className="w-3 h-3 text-gray-400" />
                                                    <p className="text-xs text-gray-500">{customer.email}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-semibold text-gray-900">{CURRENCY}{customer.totalSpent?.toLocaleString()}</p>
                                            <p className="text-xs text-gray-500">Last order: {formatDate(customer.lastOrderDate)}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;