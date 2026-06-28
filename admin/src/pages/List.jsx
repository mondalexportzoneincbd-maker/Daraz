import axios from '../utils/axiosConfig';
import React, { useEffect, useState, useMemo } from 'react';
import { BACKEND_URL, CURRENCY } from '../constants/appConstants';
import { toast } from 'react-toastify';
import {
  FiSearch, FiTrash2, FiEdit, FiPlus, FiFilter,
  FiChevronDown, FiChevronUp, FiClock, FiRefreshCw,
  FiEye, FiStar, FiTrendingUp, FiPackage, FiCheck, FiX
} from 'react-icons/fi';
import {
  IoSparkles,
  IoFlash,
  IoTime,
  IoStatsChart,
  IoAlertCircle
} from 'react-icons/io5';

const List = ({ token, onEditProduct }) => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [filterOptions, setFilterOptions] = useState({
    category: 'all',
    limitedEdition: 'all',
    status: 'pending'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState(new Set());
  const [bulkAction, setBulkAction] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [quickStats, setQuickStats] = useState({
    total: 0,
    limited: 0,
    active: 0,
    expired: 0
  });

  // Get unique categories for filter dropdown
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(list.map(item => item.category))];
    return uniqueCategories.sort();
  }, [list]);

  // Helper function to safely get image URL
  const getProductImage = (item) => {
    if (!item || !item.image) return null;
    if (Array.isArray(item.image) && item.image.length > 0) {
      return item.image[0];
    }
    if (typeof item.image === 'string') {
      return item.image;
    }
    return null;
  };

  const getCountdownStatus = (product) => {
    if (!product.isLimitedEdition || !product.saleEndTime) return { status: '—', color: 'gray', expired: false };
    const diff = new Date(product.saleEndTime) - new Date();
    if (diff <= 0) return { status: 'Expired', color: 'red', expired: true };
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return { status: `${days}d ${hours}h`, color: 'orange', expired: false };
    if (hours > 0) return { status: `${hours}h ${minutes}m`, color: 'orange', expired: false };
    return { status: `${minutes}m`, color: 'red', expired: false };
  };

  const fetchList = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(BACKEND_URL + '/api/admin/product/products', {
        headers: { Authorization: `Bearer ${token}` },
        params: { status: filterOptions.status }
      });
      if (response.data.success) {
        setList(response.data.products || []);
        updateQuickStats(response.data.products || []);
        toast.success('🎉 Products loaded successfully');
      } else {
        toast.error(response.data.message);
        setError(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message || 'Failed to fetch products');
      setError(error.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const updateQuickStats = (products) => {
    if (!products) return;
    
    const limited = products.filter(item => item.isLimitedEdition).length;
    const active = products.filter(item => 
      item.isLimitedEdition && new Date(item.saleEndTime) > new Date()
    ).length;
    const expired = products.filter(item => 
      item.isLimitedEdition && new Date(item.saleEndTime) <= new Date()
    ).length;

    setQuickStats({
      total: products.length,
      limited,
      active,
      expired
    });
  };

  const removeProduct = async (id) => {
    setLoading(true);
    try {
      const response = await axios.post(
        BACKEND_URL + '/api/product/remove',
        { id },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      if (response.data.success) {
        toast.success('🗑️ Product removed successfully');
        await fetchList();
        setSelectedProducts(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message || 'Failed to remove product');
    } finally {
      setLoading(false);
    }
  };


  const reviewProduct = async (id, approvalStatus) => {
    setLoading(true);
    try {
      const response = await axios.put(
        `${BACKEND_URL}/api/admin/product/products/${id}/review`,
        { approvalStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success(`Product ${approvalStatus} successfully`);
        await fetchList();
      } else {
        toast.error(response.data.message || 'Failed to review product');
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message || 'Failed to review product');
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const handleBulkAction = async () => {
    if (bulkAction === 'delete' && selectedProducts.size > 0) {
      if (window.confirm(`Are you sure you want to delete ${selectedProducts.size} products?`)) {
        setLoading(true);
        try {
          const response = await axios.post(
            BACKEND_URL + '/api/product/bulk-remove',
            { ids: Array.from(selectedProducts) },
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );
          
          if (response.data.success) {
            toast.success(`🗑️ ${selectedProducts.size} products deleted successfully`);
            setSelectedProducts(new Set());
            await fetchList();
          } else {
            toast.error(response.data.message);
          }
        } catch (error) {
          console.log(error);
          toast.error(error.message || 'Failed to delete products');
        } finally {
          setLoading(false);
          setBulkAction('');
        }
      }
    }
  };

  const sortedAndFilteredList = useMemo(() => {
    let filteredList = list.filter((item) =>
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Apply category filter
    if (filterOptions.category !== 'all') {
      filteredList = filteredList.filter(item => item.category === filterOptions.category);
    }

    // Apply limited edition filter
    if (filterOptions.limitedEdition !== 'all') {
      const isLimited = filterOptions.limitedEdition === 'yes';
      filteredList = filteredList.filter(item => item.isLimitedEdition === isLimited);
    }

    // Apply sorting
    if (sortConfig.key) {
      filteredList.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return filteredList;
  }, [list, searchTerm, sortConfig, filterOptions]);

  const toggleProductSelection = (id) => {
    setSelectedProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (selectedProducts.size === sortedAndFilteredList.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(sortedAndFilteredList.map(item => item._id)));
    }
  };

  useEffect(() => {
    fetchList();
  }, [filterOptions.status]);

  const StatCard = ({ icon, value, label, trend, color }) => (
    <div className="relative p-6 transition-all duration-300 bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-md group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="mt-1 text-sm font-medium text-gray-500">{label}</p>
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${
              trend > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              <FiTrendingUp className={trend > 0 ? '' : 'rotate-180'} />
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${color} text-white group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const ProductCard = ({ item }) => {
    const countdown = getCountdownStatus(item);
    const isSelected = selectedProducts.has(item._id);
    const productImage = getProductImage(item);
    
    return (
      <div className={`relative p-6 bg-white rounded-2xl shadow-sm border-2 transition-all duration-300 group hover:shadow-lg ${
        isSelected ? 'border-blue-500 bg-blue-50/50' : 'border-gray-100 hover:border-gray-200'
      }`}>
        {/* Selection Checkbox */}
        <div className="absolute top-4 right-4">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => toggleProductSelection(item._id)}
            className="w-5 h-5 text-blue-600 transition-all duration-200 bg-white border-2 border-gray-300 rounded-lg focus:ring-blue-500 focus:ring-2"
          />
        </div>

        {/* Product Image */}
        <div className="relative flex items-center justify-center mb-4 overflow-hidden bg-gray-100 rounded-xl" style={{ minHeight: '192px' }}>
          {productImage ? (
            <img
              className="object-cover w-full h-48 transition-transform duration-500 group-hover:scale-105"
              src={productImage}
              alt={item.name || 'Product'}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://placehold.co/400x300?text=No+Image';
              }}
            />
          ) : (
            <div className="flex items-center justify-center w-full h-48 bg-gray-100">
              <FiPackage size={48} className="text-gray-400" />
            </div>
          )}
          {item.isLimitedEdition && (
            <div className="absolute top-3 left-3">
              <span className="flex items-center gap-1 px-3 py-1 text-xs font-bold text-white rounded-full shadow-lg bg-gradient-to-r from-orange-500 to-red-500">
                <IoSparkles size={12} />
                LIMITED
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-gray-900 transition-colors line-clamp-2 group-hover:text-blue-600">
              {item.name || 'Unnamed Product'}
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full">
                {item.category || 'Uncategorized'}
              </span>
              {countdown.expired && item.isLimitedEdition && (
                <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-full">
                  <IoAlertCircle size={12} />
                  Expired
                </span>
              )}
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                item.approvalStatus === 'approved' ? 'text-green-700 bg-green-100' : item.approvalStatus === 'rejected' ? 'text-red-700 bg-red-100' : 'text-amber-700 bg-amber-100'
              }`}>
                {(item.approvalStatus || 'pending').toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-900">{CURRENCY}{item.price || 0}</p>
              {item.isLimitedEdition && (
                <div className="flex items-center gap-1 mt-1">
                  <IoTime size={14} className={`${
                    countdown.color === 'red' ? 'text-red-500' : 'text-orange-500'
                  }`} />
                  <span className={`text-sm font-medium ${
                    countdown.color === 'red' ? 'text-red-600' : 'text-orange-600'
                  }`}>
                    {countdown.status}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-3 border-t border-gray-100">
            <button
              onClick={() => onEditProduct && onEditProduct(item)}
              className="flex items-center justify-center flex-1 gap-2 px-3 py-2 text-sm font-medium text-blue-600 transition-colors rounded-lg bg-blue-50 hover:bg-blue-100 group/btn"
            >
              <FiEdit size={16} className="transition-transform group-hover/btn:scale-110" />
              Edit
            </button>
            <button
              onClick={() => reviewProduct(item._id, 'approved')}
              disabled={loading || item.approvalStatus === 'approved'}
              className="flex items-center justify-center flex-1 gap-2 px-3 py-2 text-sm font-medium text-green-600 transition-colors rounded-lg bg-green-50 hover:bg-green-100 disabled:opacity-50 group/btn"
            >
              <FiCheck size={16} className="transition-transform group-hover/btn:scale-110" />
              Approve
            </button>
            <button
              onClick={() => reviewProduct(item._id, 'rejected')}
              disabled={loading || item.approvalStatus === 'rejected'}
              className="flex items-center justify-center flex-1 gap-2 px-3 py-2 text-sm font-medium transition-colors rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 group/btn"
            >
              <FiX size={16} className="transition-transform group-hover/btn:scale-110" />
              Reject
            </button>
            <button
              onClick={() => removeProduct(item._id)}
              disabled={loading}
              className="flex items-center justify-center flex-1 gap-2 px-3 py-2 text-sm font-medium text-red-600 transition-colors rounded-lg bg-red-50 hover:bg-red-100 disabled:opacity-50 group/btn"
            >
              <FiTrash2 size={16} className="transition-transform group-hover/btn:scale-110" />
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-gray-50 to-blue-50/30">
      <div className="mx-auto max-w-7xl">
        {/* Header Section */}
        <div className="flex flex-col gap-6 mb-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-gray-900 to-blue-600 bg-clip-text">
              Product Inventory
            </h1>
            <p className="mt-2 text-gray-500">Manage your product listings with ease</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {/* View Toggle */}
            <div className="flex p-1 bg-white border border-gray-200 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  viewMode === 'grid' 
                    ? 'bg-blue-500 text-white shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  viewMode === 'list' 
                    ? 'bg-blue-500 text-white shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                List
              </button>
            </div>

            <button
              onClick={fetchList}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 hover:shadow-sm"
            >
              <FiRefreshCw className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<FiPackage size={24} />}
            value={quickStats.total}
            label="Total Products"
            trend={12}
            color="from-blue-500 to-blue-600"
          />
          <StatCard
            icon={<IoSparkles size={24} />}
            value={quickStats.limited}
            label="Limited Editions"
            trend={8}
            color="from-orange-500 to-red-500"
          />
          <StatCard
            icon={<IoFlash size={24} />}
            value={quickStats.active}
            label="Active Countdowns"
            trend={15}
            color="from-green-500 to-emerald-600"
          />
          <StatCard
            icon={<IoTime size={24} />}
            value={quickStats.expired}
            label="Expired Offers"
            trend={-5}
            color="from-gray-500 to-gray-600"
          />
        </div>

        {/* Search and Filter Bar */}
        <div className="p-6 mb-8 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <FiSearch className="absolute text-gray-400 transform -translate-y-1/2 left-4 top-1/2" />
              <input
                type="text"
                placeholder="Search products by name or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-3 pl-12 pr-4 text-sm transition-all duration-200 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/50"
              />
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-3 font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:shadow-sm"
              >
                <FiFilter />
                Filters
                {showFilters ? <FiChevronUp /> : <FiChevronDown />}
              </button>
            </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 gap-6 p-6 mt-6 border border-gray-100 rounded-2xl bg-gray-50/50 md:grid-cols-3">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">Category</label>
                <select
                  value={filterOptions.category}
                  onChange={(e) => setFilterOptions({...filterOptions, category: e.target.value})}
                  className="w-full px-4 py-3 text-sm transition-all duration-200 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">Limited Edition</label>
                <select
                  value={filterOptions.limitedEdition}
                  onChange={(e) => setFilterOptions({...filterOptions, limitedEdition: e.target.value})}
                  className="w-full px-4 py-3 text-sm transition-all duration-200 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Types</option>
                  <option value="yes">Limited Edition</option>
                  <option value="no">Regular Products</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">Status</label>
                <select
                  value={filterOptions.status}
                  onChange={(e) => setFilterOptions({...filterOptions, status: e.target.value})}
                  className="w-full px-4 py-3 text-sm transition-all duration-200 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Approval Status</option>
                  <option value="pending">Pending Approval</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              
              <div className="flex items-end md:col-span-3">
                <button
                  onClick={() => setFilterOptions({category: 'all', limitedEdition: 'all', status: 'pending'})}
                  className="px-6 py-3 font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:shadow-sm"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bulk Actions */}
        {selectedProducts.size > 0 && (
          <div className="flex flex-wrap items-center gap-4 p-6 mb-6 border border-blue-200 rounded-2xl bg-gradient-to-r from-blue-50 to-blue-100/50">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-lg">
                <FiPackage className="text-white" size={16} />
              </div>
              <span className="font-semibold text-blue-800">
                {selectedProducts.size} product{selectedProducts.size !== 1 ? 's' : ''} selected
              </span>
            </div>
            
            <div className="flex flex-wrap gap-3 ml-auto">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="px-4 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Bulk Actions</option>
                <option value="delete">Delete Selected</option>
              </select>
              
              <button
                onClick={handleBulkAction}
                disabled={!bulkAction}
                className="px-6 py-2 font-medium text-white transition-all duration-200 bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm"
              >
                Apply
              </button>
              
              <button
                onClick={() => setSelectedProducts(new Set())}
                className="px-6 py-2 font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:shadow-sm"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-blue-200 rounded-full border-t-transparent"></div>
            </div>
            <p className="mt-4 font-medium text-gray-600">Loading products...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6 mb-6 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <IoAlertCircle size={24} className="text-red-500" />
                <div>
                  <p className="font-medium">Error loading products</p>
                  <p className="text-sm text-red-600/80">{error}</p>
                </div>
              </div>
              <button
                onClick={fetchList}
                className="px-4 py-2 text-sm font-medium text-white transition-colors bg-red-500 rounded-lg hover:bg-red-600"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Grid View */}
        {!loading && sortedAndFilteredList.length > 0 && viewMode === 'grid' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedAndFilteredList.map((item) => (
              <ProductCard key={item._id} item={item} />
            ))}
          </div>
        )}

        {/* List View */}
        {!loading && sortedAndFilteredList.length > 0 && viewMode === 'list' && (
          <div className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
            <table className="w-full">
              <thead>
                <tr className="text-sm font-medium text-left text-gray-500 border-b border-gray-100 bg-gray-50/50">
                  <th className="w-12 px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedProducts.size === sortedAndFilteredList.length && sortedAndFilteredList.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 text-blue-600 transition-all duration-200 bg-white border-2 border-gray-300 rounded-lg focus:ring-blue-500 focus:ring-2"
                    />
                  </th>
                  <th className="px-6 py-4">Product</th>
                  <th 
                    className="px-6 py-4 transition-colors cursor-pointer hover:bg-gray-100/50"
                    onClick={() => handleSort('category')}
                  >
                    <div className="flex items-center gap-1">
                      Category
                      {sortConfig.key === 'category' && (
                        sortConfig.direction === 'ascending' ? <FiChevronUp /> : <FiChevronDown />
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 transition-colors cursor-pointer hover:bg-gray-100/50"
                    onClick={() => handleSort('price')}
                  >
                    <div className="flex items-center gap-1">
                      Price
                      {sortConfig.key === 'price' && (
                        sortConfig.direction === 'ascending' ? <FiChevronUp /> : <FiChevronDown />
                      )}
                    </div>
                  </th>
                  <th className="px-6 py-4">Countdown</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sortedAndFilteredList.map((item) => {
                  const isSelected = selectedProducts.has(item._id);
                  const countdown = getCountdownStatus(item);
                  const productImage = getProductImage(item);
                  
                  return (
                    <tr 
                      key={item._id} 
                      className={`hover:bg-gray-50/50 transition-all duration-200 ${
                        isSelected ? 'bg-blue-50/30' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleProductSelection(item._id)}
                          className="w-4 h-4 text-blue-600 transition-all duration-200 bg-white border-2 border-gray-300 rounded-lg focus:ring-blue-500 focus:ring-2"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-12 h-12 overflow-hidden bg-gray-100 rounded-xl">
                            {productImage ? (
                              <img
                                className="object-cover w-full h-full"
                                src={productImage}
                                alt={item.name || 'Product'}
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = 'https://placehold.co/100x100?text=No+Image';
                                }}
                              />
                            ) : (
                              <FiPackage size={24} className="text-gray-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">{item.name || 'Unnamed Product'}</p>
                            <p className="text-xs text-gray-500 truncate">ID: {item._id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full">
                          {item.category || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-gray-900">{CURRENCY}{item.price || 0}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {item.isLimitedEdition && <IoTime className={`text-${countdown.color}-500`} />}
                          <span className={`font-medium ${
                            countdown.color === 'red' ? 'text-red-600' : 
                            countdown.color === 'orange' ? 'text-orange-600' : 'text-gray-600'
                          }`}>
                            {countdown.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center justify-center px-3 py-1 text-xs font-medium rounded-full ${
                          item.approvalStatus === 'approved' ? 'text-green-700 bg-green-100' : item.approvalStatus === 'rejected' ? 'text-red-700 bg-red-100' : 'text-amber-700 bg-amber-100'
                        }`}>
                          {(item.approvalStatus || 'pending').toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => onEditProduct && onEditProduct(item)}
                            className="p-2 text-blue-600 transition-all duration-200 rounded-lg hover:bg-blue-50 hover:scale-105"
                            title="Edit product"
                          >
                            <FiEdit size={18} />
                          </button>
                          <button
                            onClick={() => reviewProduct(item._id, 'approved')}
                            disabled={loading || item.approvalStatus === 'approved'}
                            className="p-2 text-green-600 transition-all duration-200 rounded-lg hover:bg-green-50 hover:scale-105 disabled:opacity-50"
                            title="Approve product"
                          >
                            <FiCheck size={18} />
                          </button>
                          <button
                            onClick={() => reviewProduct(item._id, 'rejected')}
                            disabled={loading || item.approvalStatus === 'rejected'}
                            className="p-2 transition-all duration-200 rounded-lg text-amber-700 hover:bg-amber-50 hover:scale-105 disabled:opacity-50"
                            title="Reject product"
                          >
                            <FiX size={18} />
                          </button>
                          <button
                            onClick={() => removeProduct(item._id)}
                            disabled={loading}
                            className="p-2 text-red-600 transition-all duration-200 rounded-lg hover:bg-red-50 hover:scale-105 disabled:opacity-50"
                            title="Delete product"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty State */}
        {!loading && sortedAndFilteredList.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 shadow-sm rounded-2xl">
            <div className="mb-6 text-gray-300">
              <FiPackage size={80} />
            </div>
            <h3 className="mb-3 text-xl font-semibold text-gray-700">No products found</h3>
            <p className="max-w-md mb-6 text-center text-gray-500">
              {searchTerm || filterOptions.category !== 'all' || filterOptions.limitedEdition !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by adding your first product to the inventory.'}
            </p>
            {(searchTerm || filterOptions.category !== 'all' || filterOptions.limitedEdition !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterOptions({category: 'all', limitedEdition: 'all', status: 'pending'});
                }}
                className="px-6 py-3 font-medium text-blue-600 transition-all duration-200 rounded-lg bg-blue-50 hover:bg-blue-100 hover:shadow-sm"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default List;