import React, { useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { 
  Download, 
  Filter, 
  Calendar, 
  RefreshCw, 
  TrendingUp, 
  Users, 
  Package, 
  DollarSign, 
  ChevronDown, 
  ChevronUp, 
  Eye, 
  EyeOff, 
  ShoppingCart,
  Target,
  Award,
  Clock,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  Smartphone,
  Globe,
  Zap,
  Sparkles,
  Crown,
  Star,
  TrendingDown,
  MoreHorizontal,
  Share2,
  Printer,
  Mail,
  MessageCircle,
  Bell,
  Settings,
  Search,
  Grid,
  List,
  RotateCcw
} from 'lucide-react';

/* ---------- Enhanced Components ---------- */
const Card = ({ children, className = '', hover = true, onClick }) => (
  <div 
    className={`rounded-3xl border border-gray-100 bg-white/90 backdrop-blur shadow-xs hover:shadow-md transition-all duration-300 ${
      hover ? 'hover:scale-[1.02] hover:border-gray-200' : ''
    } ${className}`}
    onClick={onClick}
  >
    {children}
  </div>
);

const StatCard = ({ label, value, hint, icon, trend, trendValue, onClick, color = 'indigo' }) => {
  const TrendIcon = trend > 0 ? TrendingUp : TrendingDown;
  const trendColor = trend > 0 ? 'text-green-500' : 'text-red-500';
  const colorClasses = {
    indigo: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100',
    green: 'bg-green-50 text-green-600 group-hover:bg-green-100',
    purple: 'bg-purple-50 text-purple-600 group-hover:bg-purple-100',
    amber: 'bg-amber-50 text-amber-600 group-hover:bg-amber-100',
  };
  
  return (
    <Card 
      className="relative p-6 overflow-hidden cursor-pointer group" 
      onClick={onClick}
    >
      {/* Background accent */}
      <div className={`absolute top-0 right-0 w-20 h-20 -translate-y-4 translate-x-4 rounded-full opacity-10 bg-gradient-to-br from-${color}-400 to-${color}-600`}></div>
      
      <div className="relative z-10 flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">{label}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
        </div>
        <div className={`p-3 transition-colors rounded-2xl ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      
      {(trend !== undefined || trendValue !== undefined) && (
        <div className={`flex items-center mt-4 text-sm font-medium ${trendColor}`}>
          <TrendIcon size={16} className="mr-2" />
          <span>
            {trendValue || `${Math.abs(trend)}%`} {trendValue ? '' : 'from last period'}
          </span>
        </div>
      )}
    </Card>
  );
};

const EmptyState = ({ title, subtitle, icon, action }) => (
  <div className="flex h-[260px] w-full items-center justify-center">
    <div className="text-center">
      <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 ring-1 ring-gray-200">
        {icon || <BarChart3 className="text-gray-400" size={24} />}
      </div>
      <p className="text-sm font-semibold text-gray-800">{title}</p>
      <p className="mt-1 text-xs text-gray-500 max-w-[200px] mx-auto">{subtitle}</p>
      {action && (
        <button className="px-4 py-2 mt-4 text-xs font-medium text-indigo-600 transition-colors bg-indigo-50 rounded-xl hover:bg-indigo-100">
          {action}
        </button>
      )}
    </div>
  </div>
);

const Skeleton = ({ lines = 1 }) => (
  <Card className="p-6">
    <div className="w-32 h-6 bg-gray-100 rounded-lg animate-pulse" />
    <div className="mt-4 h-[240px] w-full animate-pulse rounded-2xl bg-gray-100" />
    {lines > 1 && (
      <>
        <div className="h-4 mt-4 bg-gray-100 rounded animate-pulse" />
        <div className="w-3/4 h-4 mt-2 bg-gray-100 rounded animate-pulse" />
      </>
    )}
  </Card>
);

const ChartSkeleton = () => (
  <div className="h-[300px] w-full animate-pulse rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100" />
);

/* Enhanced Tooltip */
const ModernTooltip = ({ active, payload, label, valueLabel = 'count', currency = false }) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    const color = payload[0].fill || payload[0].color;
    return (
      <div className="px-4 py-3 text-sm border border-gray-100 shadow-xl rounded-2xl bg-white/95 backdrop-blur-sm">
        <div className="mb-2 font-semibold text-gray-800">{label}</div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="w-3 h-3 mr-2 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-gray-600 capitalize">{valueLabel}:</span>
          </div>
          <span className="font-bold text-gray-900">
            {currency ? `$${value.toLocaleString()}` : value}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

/* Enhanced Date Range Selector */
const DateRangeSelector = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const options = [
    { label: 'Today', value: 1, icon: Clock },
    { label: 'Last 7 days', value: 7, icon: Calendar },
    { label: 'Last 30 days', value: 30, icon: BarChart3 },
    { label: 'Last 90 days', value: 90, icon: TrendingUp },
    { label: 'Year to date', value: 'ytd', icon: Target },
    { label: 'Custom range', value: 'custom', icon: Settings },
  ];

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="relative">
      <button 
        className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-200 shadow-xs rounded-2xl hover:border-indigo-300 hover:text-indigo-700 hover:shadow-md"
        onClick={() => setIsOpen(!isOpen)}
      >
        {selectedOption && <selectedOption.icon size={16} />}
        <span>{selectedOption?.label || 'Select range'}</span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      
      {isOpen && (
        <div className="absolute right-0 z-20 w-56 mt-2 bg-white border border-gray-100 shadow-xl rounded-2xl top-full backdrop-blur-sm">
          {options.map(option => {
            const IconComponent = option.icon;
            return (
              <button
                key={option.value}
                className={`w-full text-left px-4 py-3 text-sm transition-colors flex items-center gap-3 first:rounded-t-2xl last:rounded-b-2xl hover:bg-indigo-50 ${
                  value === option.value ? 'text-indigo-700 bg-indigo-50' : 'text-gray-700'
                }`}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                <IconComponent size={16} />
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* Chart Type Selector */
const ChartTypeSelector = ({ value, onChange }) => {
  const options = [
    { value: 'line', label: 'Line', icon: LineChartIcon },
    { value: 'area', label: 'Area', icon: BarChart3 },
    { value: 'bar', label: 'Bar', icon: BarChart3 },
  ];

  return (
    <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl">
      {options.map(option => {
        const IconComponent = option.icon;
        const active = value === option.value;
        return (
          <button
            key={option.value}
            className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl transition-all ${
              active 
                ? 'bg-white text-indigo-700 shadow-xs' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => onChange(option.value)}
          >
            <IconComponent size={14} />
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

/* Quick Metrics Bar */
const QuickMetrics = ({ metrics }) => (
  <div className="flex gap-4 pb-2 overflow-x-auto scrollbar-hide">
    {metrics.map((metric, index) => (
      <div key={index} className="flex items-center gap-2 px-3 py-2 text-xs font-medium bg-white border border-gray-200 rounded-xl whitespace-nowrap">
        <div className={`w-2 h-2 rounded-full ${metric.trend > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
        <span className="text-gray-600">{metric.label}:</span>
        <span className="font-semibold text-gray-900">{metric.value}</span>
      </div>
    ))}
  </div>
);

const SalesDashboard = () => {
  const { backendUrl, token, products } = useContext(ShopContext);
  const [dailySales, setDailySales] = useState([]);
  const [regions, setRegions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState(30);
  const [refreshing, setRefreshing] = useState(false);
  const [showRevenue, setShowRevenue] = useState(false);
  const [timeFilter, setTimeFilter] = useState('30d');
  const [chartType, setChartType] = useState('line');
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMetric, setSelectedMetric] = useState(null);

  /* -------- Enhanced Data Fetching -------- */
  const fetchData = async () => {
    setLoading(true);
    setRefreshing(true);
    try {
      const res = await axios.post(
        `${backendUrl}/api/order/userorders`,
        {},
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (res.data.success) {
        const orders = res.data.orders || [];
        processOrderData(orders);
      }
    } catch (err) {
      console.error('Failed to load dashboard', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const processOrderData = (orders) => {
    const dateMap = {};
    const regionMap = {};
    const categoryMap = {};
    const revenueMap = {};
    const deviceMap = {};

    orders.forEach((order) => {
      const dateStr = new Date(order.date).toISOString().slice(0, 10);
      dateMap[dateStr] = (dateMap[dateStr] || 0) + 1;
      revenueMap[dateStr] = (revenueMap[dateStr] || 0) + (order.total || 0);

      const region = order.address?.city || order.address?.state || 'Unknown';
      regionMap[region] = (regionMap[region] || 0) + 1;

      const device = order.userAgent?.includes('Mobile') ? 'Mobile' : 
                    order.userAgent?.includes('Tablet') ? 'Tablet' : 'Desktop';
      deviceMap[device] = (deviceMap[device] || 0) + 1;

      order.items.forEach((it) => {
        const product = products.find((p) => p._id === it.productId);
        const cat = product?.category || 'Other';
        categoryMap[cat] = (categoryMap[cat] || 0) + it.quantity;
      });
    });

    const sortedDates = Object.keys(dateMap).sort().slice(-dateRange);
    const dailyData = sortedDates.map((date) => ({ 
      date, 
      count: dateMap[date],
      revenue: revenueMap[date] || 0
    }));

    setDailySales(dailyData);
    setRegions(
      Object.entries(regionMap)
        .map(([region, count]) => ({ region, count }))
        .sort((a, b) => b.count - a.count)
    );
    setCategories(
      Object.entries(categoryMap)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count)
    );
  };

  useEffect(() => {
    fetchData();
  }, [backendUrl, token, products, dateRange]);

  /* -------- Enhanced KPIs -------- */
  const totalOrders = useMemo(
    () => dailySales.reduce((acc, d) => acc + (d.count || 0), 0),
    [dailySales]
  );

  const totalRevenue = useMemo(
    () => dailySales.reduce((acc, d) => acc + (d.revenue || 0), 0),
    [dailySales]
  );

  const averageOrderValue = useMemo(
    () => totalOrders > 0 ? totalRevenue / totalOrders : 0,
    [totalRevenue, totalOrders]
  );

  const bestDay = useMemo(() => {
    if (!dailySales.length) return { date: '—', count: 0 };
    return dailySales.reduce((max, d) => (d.count > max.count ? d : max), dailySales[0]);
  }, [dailySales]);

  const topRegion = useMemo(() => (regions[0]?.region ? regions[0].region : '—'), [regions]);
  const topCategory = useMemo(() => (categories[0]?.category ? categories[0].category : '—'), [categories]);

  // Enhanced trend data with more metrics
  const trends = {
    orders: 12.5,
    revenue: 18.3,
    aov: 5.2,
    bestDay: -2.1,
    regions: 5.7,
    conversion: 8.9
  };

  // Quick metrics for the top bar
  const quickMetrics = [
    { label: 'Avg Order', value: `$${averageOrderValue.toFixed(2)}`, trend: trends.aov },
    { label: 'Conversion', value: `${trends.conversion}%`, trend: trends.conversion },
    { label: 'Peak Hour', value: '2-4 PM', trend: 2.1 },
    { label: 'Return Rate', value: '4.2%', trend: -1.2 },
  ];

  /* -------- Enhanced Charts Data -------- */
  const topRegionsData = regions.slice(0, 5).map((region, index) => ({
    ...region,
    fill: ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#10b981'][index]
  }));

  const categoryData = categories.slice(0, 6).map((cat, index) => ({
    ...cat,
    fill: '#8b5cf6',
    gradient: `url(#categoryGradient${index})`
  }));

  /* -------- Enhanced Export -------- */
  const exportData = (format = 'csv') => {
    const rows = [
      ['Section', 'Label', 'Count', 'Revenue', 'Date'],
      ...dailySales.map((d) => ['Daily', d.date, d.count, d.revenue, d.date]),
      ...regions.map((r) => ['Region', r.region, r.count, '', '']),
      ...categories.map((c) => ['Category', c.category, c.count, '', '']),
    ];
    
    if (format === 'csv') {
      const csv = rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      downloadBlob(blob, `sales_dashboard_${new Date().toISOString().slice(0,10)}.csv`);
    } else {
      const json = JSON.stringify({ dailySales, regions, categories }, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      downloadBlob(blob, `sales_dashboard_${new Date().toISOString().slice(0,10)}.json`);
    }
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const shareDashboard = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sales Dashboard',
          text: `Check out my sales performance: ${totalOrders} orders, $${totalRevenue} revenue`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Dashboard link copied to clipboard!');
    }
  };

  /* -------- Enhanced Time Filters -------- */
  const timeFilterOptions = [
    { label: '24H', value: '24h', icon: Clock },
    { label: '7D', value: '7d', icon: Calendar },
    { label: '30D', value: '30d', icon: BarChart3 },
    { label: '90D', value: '90d', icon: TrendingUp },
    { label: 'YTD', value: 'ytd', icon: Target },
  ];

  /* -------- Render Chart Based on Type -------- */
  const renderMainChart = () => {
    if (loading) return <ChartSkeleton />;
    if (dailySales.length === 0) return <EmptyState title="No data available" subtitle="Start selling to see your performance metrics" />;

    const chartProps = {
      data: dailySales,
      margin: { top: 8, right: 12, left: 0, bottom: 0 }
    };

    switch (chartType) {
      case 'area':
        return (
          <AreaChart {...chartProps}>
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={showRevenue ? "#10b981" : "#6366f1"} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={showRevenue ? "#10b981" : "#6366f1"} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={50} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip content={<ModernTooltip valueLabel={showRevenue ? 'revenue' : 'orders'} currency={showRevenue} />} />
            <Area 
              type="monotone" 
              dataKey={showRevenue ? "revenue" : "count"} 
              stroke={showRevenue ? "#10b981" : "#6366f1"}
              fill="url(#areaGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        );
      
      case 'bar':
        return (
          <BarChart {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={50} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip content={<ModernTooltip valueLabel={showRevenue ? 'revenue' : 'orders'} currency={showRevenue} />} />
            <Bar 
              dataKey={showRevenue ? "revenue" : "count"} 
              fill={showRevenue ? "#10b981" : "#6366f1"}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        );
      
      default: // line
        return (
          <LineChart {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={50} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip content={<ModernTooltip valueLabel={showRevenue ? 'revenue' : 'orders'} currency={showRevenue} />} />
            <Line 
              type="monotone" 
              dataKey={showRevenue ? "revenue" : "count"} 
              stroke={showRevenue ? "#10b981" : "#6366f1"} 
              strokeWidth={3}
              dot={{ fill: showRevenue ? "#10b981" : "#6366f1", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: showRevenue ? "#10b981" : "#6366f1" }}
            />
          </LineChart>
        );
    }
  };

  return (
    <div className="relative min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      {/* Enhanced Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute rounded-full opacity-60 -top-40 -right-32 h-80 w-80 bg-gradient-to-br from-indigo-100 to-purple-100 blur-3xl"></div>
        <div className="absolute rounded-full opacity-60 -bottom-40 -left-32 h-80 w-80 bg-gradient-to-br from-amber-100 to-pink-100 blur-3xl"></div>
        <div className="absolute transform -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2">
          <div className="rounded-full opacity-50 h-96 w-96 bg-gradient-to-r from-cyan-50 to-blue-50 blur-3xl"></div>
        </div>
      </div>

      {/* Header Section */}
      <div className="flex flex-col items-start justify-between gap-4 mb-8 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white border border-gray-100 shadow-xs rounded-2xl">
              <BarChart3 className="text-indigo-600" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Sales Dashboard</h1>
              <p className="mt-1 text-sm text-gray-500">Real-time business performance insights</p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute text-gray-400 -translate-y-1/2 left-3 top-1/2" size={16} />
            <input
              type="text"
              placeholder="Search metrics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* View Toggle */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition-all ${
                viewMode === 'grid' ? 'bg-white shadow-xs text-indigo-700' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-xl transition-all ${
                viewMode === 'list' ? 'bg-white shadow-xs text-indigo-700' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List size={16} />
            </button>
          </div>

          <DateRangeSelector value={dateRange} onChange={setDateRange} />
          
          <button
            onClick={fetchData}
            disabled={refreshing}
            className="p-2.5 text-gray-500 transition-all bg-white border border-gray-200 rounded-2xl shadow-xs hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50 hover:shadow-md"
            title="Refresh data"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          </button>

          <div className="relative">
            <button className="p-2.5 text-gray-500 transition-all bg-white border border-gray-200 rounded-2xl shadow-xs hover:border-indigo-300 hover:text-indigo-700 hover:shadow-md">
              <MoreHorizontal size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Metrics Bar */}
      <div className="mb-6">
        <QuickMetrics metrics={quickMetrics} />
      </div>

      {/* Enhanced KPIs */}
      <div className="grid gap-4 mb-8 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          label="Total Orders" 
          value={totalOrders.toLocaleString()} 
          hint={`Last ${dateRange} days`}
          icon={<ShoppingCart size={20} />}
          trend={trends.orders}
          color="indigo"
          onClick={() => setSelectedMetric('orders')}
        />
        <StatCard 
          label={showRevenue ? "Total Revenue" : "Average Orders"} 
          value={showRevenue ? `$${totalRevenue.toLocaleString()}` : Math.round(totalOrders / dateRange)} 
          hint={showRevenue ? `Last ${dateRange} days` : `Per day`}
          icon={showRevenue ? <DollarSign size={20} /> : <TrendingUp size={20} />}
          trend={showRevenue ? trends.revenue : trends.orders}
          color="green"
          onClick={() => setShowRevenue(!showRevenue)}
        />
        <StatCard 
          label="Avg Order Value" 
          value={`$${averageOrderValue.toFixed(2)}`} 
          hint="Across all orders"
          icon={<Award size={20} />}
          trend={trends.aov}
          color="purple"
        />
        <StatCard 
          label="Best Day" 
          value={bestDay.date} 
          hint={`${bestDay.count} orders`}
          icon={<Target size={20} />}
          trend={trends.bestDay}
          color="amber"
        />
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <ChartTypeSelector value={chartType} onChange={setChartType} />
          
          <button
            onClick={() => setShowRevenue(!showRevenue)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-2xl transition-all ${
              showRevenue 
                ? 'bg-green-100 text-green-700 border border-green-200' 
                : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
            }`}
          >
            {showRevenue ? <EyeOff size={16} /> : <Eye size={16} />}
            {showRevenue ? 'Show Orders' : 'Show Revenue'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={shareDashboard}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-200 rounded-2xl shadow-xs hover:border-indigo-300 hover:text-indigo-700 hover:shadow-md"
          >
            <Share2 size={16} />
            Share
          </button>
          
          <div className="relative">
            <button className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-200 rounded-2xl shadow-xs hover:border-indigo-300 hover:text-indigo-700 hover:shadow-md">
              <Download size={16} />
              Export
              <ChevronDown size={14} className="ml-1" />
            </button>
            
            <div className="absolute right-0 z-20 hidden w-48 mt-2 bg-white border border-gray-100 shadow-xl rounded-2xl top-full group-hover:block">
              <button 
                onClick={() => exportData('csv')}
                className="w-full px-4 py-3 text-sm text-left text-gray-700 transition-colors hover:bg-indigo-50 rounded-t-2xl"
              >
                Export as CSV
              </button>
              <button 
                onClick={() => exportData('json')}
                className="w-full px-4 py-3 text-sm text-left text-gray-700 transition-colors hover:bg-indigo-50 rounded-b-2xl"
              >
                Export as JSON
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Charts Grid */}
      <div className="grid gap-6 mb-8 lg:grid-cols-2">
        {/* Main Chart */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:justify-between sm:items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {showRevenue ? 'Revenue Performance' : 'Order Trends'} 
                  <span className="px-2 py-1 ml-2 text-sm font-normal text-indigo-600 rounded-full bg-indigo-50">
                    Last {dateRange} days
                  </span>
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {showRevenue ? 'Total revenue over time' : 'Daily order volume and trends'}
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <div className={`w-3 h-3 rounded-full ${showRevenue ? 'bg-green-500' : 'bg-indigo-500'}`}></div>
                  <span className="font-medium text-gray-700">
                    {showRevenue ? 'Revenue' : 'Orders'}
                  </span>
                </div>
              </div>
            </div>

            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                {renderMainChart()}
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Top Regions */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Top Regions</h3>
              <p className="mt-1 text-sm text-gray-500">Orders by geographic distribution</p>
            </div>
            <Globe className="text-gray-400" size={20} />
          </div>
          
          {loading ? (
            <Skeleton />
          ) : regions.length === 0 ? (
            <EmptyState 
              title="No regional data" 
              subtitle="Region stats appear after orders" 
              icon={<Globe size={24} />}
            />
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topRegionsData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={70}
                    paddingAngle={2}
                    dataKey="count"
                    label={({ region, count }) => `${region}: ${count}`}
                    labelLine={false}
                  >
                    {topRegionsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ModernTooltip valueLabel="orders" />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Orders by Category */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Top Categories</h3>
              <p className="mt-1 text-sm text-gray-500">Most popular product categories</p>
            </div>
            <PieChartIcon className="text-gray-400" size={20} />
          </div>
          
          {loading ? (
            <Skeleton />
          ) : categories.length === 0 ? (
            <EmptyState 
              title="No category data" 
              subtitle="Category stats appear after orders" 
              icon={<Package size={24} />}
            />
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={categoryData} 
                  layout="vertical"
                  margin={{ top: 6, right: 12, left: 100, bottom: 0 }}
                >
                  <defs>
                    {categoryData.map((_, index) => (
                      <linearGradient key={index} id={`categoryGradient${index}`} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.8}/>
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis 
                    type="category" 
                    dataKey="category" 
                    tick={{ fontSize: 11 }}
                    width={90}
                  />
                  <Tooltip content={<ModernTooltip valueLabel="orders" />} />
                  <Bar 
                    dataKey="count" 
                    radius={[0, 6, 6, 0]} 
                    fill="#8b5cf6"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Additional Insights Section */}
      <div className="grid gap-6 mb-8 md:grid-cols-2 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-amber-50 rounded-xl">
              <Zap className="text-amber-600" size={20} />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Peak Performance</h4>
              <p className="text-sm text-gray-500">Best performing hour</p>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">2:00 PM</div>
          <div className="flex items-center mt-2 text-sm text-green-500">
            <TrendingUp size={14} className="mr-1" />
            <span>+15% from average</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 rounded-xl">
              <Smartphone className="text-blue-600" size={20} />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Device Split</h4>
              <p className="text-sm text-gray-500">Orders by device type</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Mobile</span>
              <span className="font-semibold text-gray-900">62%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Desktop</span>
              <span className="font-semibold text-gray-900">35%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tablet</span>
              <span className="font-semibold text-gray-900">3%</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-50 rounded-xl">
              <Crown className="text-purple-600" size={20} />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">VIP Insights</h4>
              <p className="text-sm text-gray-500">Top customer metrics</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Repeat Rate</span>
              <span className="text-sm font-semibold text-green-500">+28%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Avg VIP Spend</span>
              <span className="text-sm font-semibold text-gray-900">$245</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Activity with Enhanced Design */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <p className="mt-1 text-sm text-gray-500">Latest orders and updates</p>
          </div>
          <button className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700">
            View all →
          </button>
        </div>
        
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center justify-between p-4 border rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100/50 border-gray-200/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white shadow-xs rounded-xl">
                  <ShoppingCart size={16} className="text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">New order #ORD-{1000 + i}</p>
                  <p className="text-xs text-gray-500">2 hours ago • ${(i * 45.99).toFixed(2)}</p>
                </div>
              </div>
              <div className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">
                Completed
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default SalesDashboard;