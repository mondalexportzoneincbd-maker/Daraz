import React, { useEffect, useState, useMemo } from 'react';
import axios from '../utils/axiosConfig';
import { toast } from 'react-toastify';
import { BACKEND_URL } from '../constants/appConstants';
import {
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Search,
  Filter,
  RefreshCw,
  Tag,
  Percent,
  DollarSign,
  Calendar,
  Users,
  ShoppingCart,
  Copy,
  Zap,
  Shield,
  ArrowUpDown,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toISOString().split("T")[0];
};

const CouponAdmin = ({ token }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [expandedCoupon, setExpandedCoupon] = useState(null);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discount: '',
    discountType: 'percentage',
    oncePerUser: false,
    expirationDate: '',
    minimumPurchase: ''
  });

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${BACKEND_URL}/api/admin/coupons`);
      setCoupons(res.data.coupons || []);
    } catch (err) {
      toast.error("Failed to fetch coupons");
      setError("Failed to fetch coupons");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        code: newCoupon.code.trim().toUpperCase(),
        discount: Number(newCoupon.discount),
        discountType: newCoupon.discountType,
        oncePerUser: Boolean(newCoupon.oncePerUser),
        expirationDate: newCoupon.expirationDate ? new Date(newCoupon.expirationDate).toISOString() : null,
        minimumPurchase: newCoupon.minimumPurchase ? Number(newCoupon.minimumPurchase) : 0,
      };

      await axios.post(`${BACKEND_URL}/api/admin/coupons`, payload);
      toast.success("🎉 Coupon created successfully!");
      
      setNewCoupon({
        code: '',
        discount: '',
        discountType: 'percentage',
        oncePerUser: false,
        expirationDate: '',
        minimumPurchase: ''
      });
      setShowCreateForm(false);
      fetchCoupons();
    } catch (error) {
      console.error("Create coupon error:", error);
      toast.error(error.response?.data?.message || "Failed to create coupon");
    }
  };

  const handleUpdate = async (coupon) => {
    try {
      setLoading(true);
      const res = await axios.put(
        `${BACKEND_URL}/api/admin/coupons/${coupon._id}`,
        coupon
      );
      if (res.data.success) {
        toast.success("✅ Coupon updated successfully!");
        setExpandedCoupon(null);
        fetchCoupons();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this coupon?")) return;

    try {
      setLoading(true);
      await axios.delete(`${BACKEND_URL}/api/admin/coupons/${id}`);
      toast.success("🗑️ Coupon deleted successfully!");
      fetchCoupons();
    } catch (err) {
      toast.error("Delete failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.info('📋 Coupon code copied!');
  };

  // Filter and sort coupons
  const filteredAndSortedCoupons = useMemo(() => {
    let filtered = coupons.filter(coupon =>
      coupon.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterType !== 'all') {
      filtered = filtered.filter(coupon => coupon.discountType === filterType);
    }

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return filtered;
  }, [coupons, searchTerm, filterType, sortConfig]);

  const stats = useMemo(() => ({
    total: coupons.length,
    active: coupons.filter(c => !c.expirationDate || new Date(c.expirationDate) > new Date()).length,
    expired: coupons.filter(c => c.expirationDate && new Date(c.expirationDate) <= new Date()).length,
    percentage: coupons.filter(c => c.discountType === 'percentage').length,
    fixed: coupons.filter(c => c.discountType === 'amount').length,
  }), [coupons]);

  const StatCard = ({ icon: Icon, label, value, color, description }) => (
    <div className={`p-6 bg-gradient-to-br ${color} rounded-2xl border border-gray-100 shadow-xs`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {description && (
            <p className="mt-1 text-xs text-gray-500">{description}</p>
          )}
        </div>
        <div className="p-3 bg-white/50 rounded-xl backdrop-blur-sm">
          <Icon size={24} className="text-gray-700" />
        </div>
      </div>
    </div>
  );

  const ActionButton = ({ icon: Icon, label, onClick, variant = "primary", size = "md" }) => {
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-xs",
      success: "bg-green-600 text-white hover:bg-green-700 shadow-xs",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-xs",
      secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 shadow-xs"
    };
    
    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-base"
    };
    
    return (
      <button
        onClick={onClick}
        className={`inline-flex items-center gap-2 font-medium transition-all duration-200 rounded-xl ${variants[variant]} ${sizes[size]} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
      >
        <Icon size={16} />
        {label}
      </button>
    );
  };

  const CouponCard = ({ coupon, onEdit, onDelete, onExpand, isExpanded }) => {
    const isExpired = coupon.expirationDate && new Date(coupon.expirationDate) <= new Date();
    const isEditing = isExpanded && onEdit;

    return (
      <div className={`p-6 transition-all duration-200 border border-gray-200 rounded-2xl hover:shadow-xs ${
        isExpanded ? 'bg-blue-50/30 border-blue-200' : 'bg-white'
      } ${isExpired ? 'opacity-60' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center flex-1 gap-4">
            <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${
              coupon.discountType === 'percentage' 
                ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                : 'bg-gradient-to-br from-blue-500 to-indigo-600'
            }`}>
              {coupon.discountType === 'percentage' ? (
                <Percent className="text-white" size={20} />
              ) : (
                <DollarSign className="text-white" size={20} />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => copyToClipboard(coupon.code)}
                  className="relative group"
                >
                  <h4 className="font-mono text-lg font-bold tracking-wide text-gray-900">
                    {coupon.code}
                  </h4>
                  <div className="absolute px-2 py-1 text-xs text-white transition-opacity transform -translate-x-1/2 bg-gray-900 rounded opacity-0 pointer-events-none -top-8 left-1/2 group-hover:opacity-100">
                    Click to copy
                    <div className="absolute bottom-0 w-2 h-2 transform rotate-45 -translate-x-1/2 translate-y-1 bg-gray-900 left-1/2"></div>
                  </div>
                </button>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    coupon.discountType === 'percentage'
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-blue-100 text-blue-700 border border-blue-200'
                  }`}>
                    {coupon.discountType === 'percentage' ? `${coupon.discount}% OFF` : `$${coupon.discount} OFF`}
                  </span>
                  
                  {isExpired && (
                    <span className="px-2 py-1 text-xs font-medium text-red-700 bg-red-100 border border-red-200 rounded-full">
                      Expired
                    </span>
                  )}
                  
                  {coupon.oncePerUser && (
                    <span className="px-2 py-1 text-xs font-medium text-purple-700 bg-purple-100 border border-purple-200 rounded-full">
                      <Users size={10} className="inline mr-1" />
                      Once
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                {coupon.minimumPurchase > 0 && (
                  <span className="flex items-center gap-1">
                    <ShoppingCart size={14} />
                    Min: ${coupon.minimumPurchase}
                  </span>
                )}
                
                {coupon.expirationDate && (
                  <span className={`flex items-center gap-1 ${isExpired ? 'text-red-600' : ''}`}>
                    <Calendar size={14} />
                    {new Date(coupon.expirationDate).toLocaleDateString()}
                  </span>
                )}
                
                {coupon.usageCount !== undefined && (
                  <span className="flex items-center gap-1">
                    <Zap size={14} />
                    Used {coupon.usageCount} times
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ActionButton
              icon={Edit3}
              label="Edit"
              variant="secondary"
              size="sm"
              onClick={() => onExpand(coupon._id)}
            />
            <ActionButton
              icon={Trash2}
              label="Delete"
              variant="danger"
              size="sm"
              onClick={() => onDelete(coupon._id)}
            />
          </div>
        </div>

        {isExpanded && (
          <div className="p-4 mt-6 bg-white border border-gray-200 rounded-xl">
            <h5 className="flex items-center gap-2 mb-4 font-medium text-gray-900">
              <Edit3 size={16} />
              Edit Coupon Details
            </h5>
            
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">Coupon Code</label>
                <input
                  type="text"
                  value={coupon.code}
                  onChange={(e) => onEdit({ ...coupon, code: e.target.value.toUpperCase() })}
                  className="w-full p-3 font-mono border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">Discount Value</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={coupon.discount}
                    onChange={(e) => onEdit({ ...coupon, discount: e.target.value })}
                    className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <select
                    value={coupon.discountType}
                    onChange={(e) => onEdit({ ...coupon, discountType: e.target.value })}
                    className="p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="percentage">%</option>
                    <option value="amount">$</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">Minimum Purchase</label>
                <input
                  type="number"
                  value={coupon.minimumPurchase || ''}
                  onChange={(e) => onEdit({ ...coupon, minimumPurchase: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="No minimum"
                />
              </div>
              
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">Expiration Date</label>
                <input
                  type="date"
                  value={formatDateForInput(coupon.expirationDate)}
                  onChange={(e) => onEdit({ ...coupon, expirationDate: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div className="flex items-center">
                <label className="flex items-center text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={coupon.oncePerUser}
                    onChange={(e) => onEdit({ ...coupon, oncePerUser: e.target.checked })}
                    className="w-4 h-4 mr-2 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  Limit to one use per customer
                </label>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setExpandedCoupon(null)}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors bg-gray-100 rounded-xl hover:bg-gray-200"
              >
                Cancel
              </button>
              <ActionButton
                icon={Check}
                label="Save Changes"
                onClick={() => handleUpdate(coupon)}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-emerald-50/30">
      <div className="px-4 py-8 mx-auto max-w-7xl lg:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 mb-8 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white border border-gray-200 shadow-xs rounded-2xl">
                <Tag className="text-blue-600" size={24} />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 font-display sm:text-4xl">
                Coupon Management
              </h1>
            </div>
            <p className="text-gray-600">Create and manage discount codes for your customers</p>
          </div>
          
          <div className="flex flex-col gap-3 sm:flex-row">
            <ActionButton
              icon={Plus}
              label="New Coupon"
              onClick={() => setShowCreateForm(!showCreateForm)}
            />
            <ActionButton
              icon={RefreshCw}
              label="Refresh"
              variant="secondary"
              onClick={fetchCoupons}
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-6 mb-8 lg:grid-cols-4">
          <StatCard
            icon={Tag}
            label="Total Coupons"
            value={stats.total}
            color="from-blue-50 to-indigo-50"
          />
          <StatCard
            icon={Zap}
            label="Active Coupons"
            value={stats.active}
            color="from-green-50 to-emerald-50"
          />
          <StatCard
            icon={Percent}
            label="Percentage Off"
            value={stats.percentage}
            color="from-purple-50 to-violet-50"
          />
          <StatCard
            icon={DollarSign}
            label="Fixed Amount"
            value={stats.fixed}
            color="from-amber-50 to-orange-50"
          />
        </div>

        {/* Create Coupon Form */}
        {showCreateForm && (
          <div className="p-6 mb-8 bg-white border border-gray-200 shadow-xs rounded-2xl">
            <h3 className="flex items-center gap-2 mb-6 text-xl font-semibold text-gray-900">
              <Plus size={20} />
              Create New Coupon
            </h3>
            
            <form onSubmit={handleCreate} className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  placeholder="SUMMER25"
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                  className="w-full p-3 font-mono border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Discount Value *
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder={newCoupon.discountType === 'percentage' ? '25' : '10.00'}
                    value={newCoupon.discount}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discount: e.target.value })}
                    className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                  <select
                    value={newCoupon.discountType}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                    className="p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="percentage">%</option>
                    <option value="amount">$</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Minimum Purchase
                </label>
                <input
                  type="number"
                  placeholder="50.00"
                  value={newCoupon.minimumPurchase}
                  onChange={(e) => setNewCoupon({ ...newCoupon, minimumPurchase: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Expiration Date
                </label>
                <input
                  type="date"
                  value={newCoupon.expirationDate}
                  onChange={(e) => setNewCoupon({ ...newCoupon, expirationDate: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex items-center md:col-span-2">
                <label className="flex items-center text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={newCoupon.oncePerUser}
                    onChange={(e) => setNewCoupon({ ...newCoupon, oncePerUser: e.target.checked })}
                    className="w-4 h-4 mr-2 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  Limit to one use per customer
                </label>
              </div>

              <div className="flex justify-end gap-3 md:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors bg-gray-100 rounded-xl hover:bg-gray-200"
                >
                  Cancel
                </button>
                <ActionButton
                  icon={Check}
                  label="Create Coupon"
                  type="submit"
                />
              </div>
            </form>
          </div>
        )}

        {/* Search and Filters */}
        <div className="p-6 mb-8 bg-white border border-gray-200 shadow-xs rounded-2xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={18} />
              <input
                type="text"
                placeholder="Search coupons by code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-2.5 pl-10 pr-4 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
            
            <div className="flex gap-3">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Types</option>
                <option value="percentage">Percentage</option>
                <option value="amount">Fixed Amount</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="relative">
              <RefreshCw className="text-blue-500 animate-spin" size={32} />
              <div className="absolute inset-0 border-2 border-blue-200 rounded-full border-t-blue-500 animate-ping"></div>
            </div>
            <p className="mt-4 text-lg font-medium text-gray-600">Loading coupons...</p>
          </div>
        ) : error ? (
          <div className="p-6 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
            <div className="flex items-center gap-3">
              <Shield size={20} />
              <div className="flex-1">
                <p className="font-medium">Unable to load coupons</p>
                <p className="text-sm text-red-600">{error}</p>
              </div>
              <ActionButton
                icon={RefreshCw}
                label="Try Again"
                variant="danger"
                onClick={fetchCoupons}
              />
            </div>
          </div>
        ) : filteredAndSortedCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="p-4 mb-4 bg-gray-100 rounded-2xl">
              <Tag className="text-gray-400" size={48} />
            </div>
            <h3 className="text-xl font-medium text-gray-900">No Coupons Found</h3>
            <p className="max-w-md mt-2 text-gray-600">
              {coupons.length === 0 
                ? "Get started by creating your first discount coupon to attract more customers."
                : "No coupons match your current search criteria. Try adjusting your filters."
              }
            </p>
            {coupons.length === 0 && (
              <ActionButton
                icon={Plus}
                label="Create First Coupon"
                onClick={() => setShowCreateForm(true)}
                className="mt-4"
              />
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Coupons ({filteredAndSortedCoupons.length})
              </h3>
              <div className="text-sm text-gray-600">
                Sorted by {sortConfig.key} ({sortConfig.direction})
              </div>
            </div>
            
            {filteredAndSortedCoupons.map((coupon) => (
              <CouponCard
                key={coupon._id}
                coupon={coupon}
                onEdit={(updatedCoupon) => {
                  const updatedCoupons = coupons.map(c => 
                    c._id === updatedCoupon._id ? updatedCoupon : c
                  );
                  setCoupons(updatedCoupons);
                }}
                onDelete={handleDelete}
                onExpand={setExpandedCoupon}
                isExpanded={expandedCoupon === coupon._id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CouponAdmin;