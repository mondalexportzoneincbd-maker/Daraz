import React, { useEffect, useState, useCallback } from 'react';
import axios from '../utils/axiosConfig';
import { Link } from 'react-router-dom';
import { BACKEND_URL } from '../constants/appConstants';
import { toast } from 'react-toastify';

const LowStockAlerts = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'stock', direction: 'ascending' });
  const [threshold, setThreshold] = useState(10);
  const [showFilters, setShowFilters] = useState(false);

  const fetchLowStock = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${BACKEND_URL}/api/product/low-stock?threshold=${threshold}`);
      if (res.data.success) {
        setProducts(res.data.products);
      } else {
        toast.error(res.data.message || 'Failed to fetch low stock products');
        setError(res.data.message || 'Failed to fetch low stock products');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch low stock products');
      setError(err.response?.data?.message || 'Failed to fetch low stock products');
    } finally {
      setLoading(false);
    }
  }, [threshold]);

  useEffect(() => {
    if (token) {
      fetchLowStock();
    }
  }, [token, fetchLowStock]);

  // Filter and sort products
  const filteredAndSortedProducts = React.useMemo(() => {
    let result = [...products];
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    
    return result;
  }, [products, searchTerm, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'ascending' ? 'descending' : 'ascending'
    }));
  };

  const refreshData = () => {
    fetchLowStock();
    toast.info('Stock data refreshed');
  };

  const getStockLevelConfig = (stock) => {
    if (stock === 0) return { 
      class: 'bg-red-50 text-red-700 border-red-200', 
      text: 'Out of Stock',
      color: 'red',
      progress: 'bg-red-500'
    };
    if (stock <= 3) return { 
      class: 'bg-red-50 text-red-700 border-red-200', 
      text: 'Critical',
      color: 'red',
      progress: 'bg-red-400'
    };
    if (stock <= 5) return { 
      class: 'bg-orange-50 text-orange-700 border-orange-200', 
      text: 'Low',
      color: 'orange',
      progress: 'bg-orange-400'
    };
    return { 
      class: 'bg-amber-50 text-amber-700 border-amber-200', 
      text: 'Moderate',
      color: 'amber',
      progress: 'bg-amber-400'
    };
  };

  const stats = React.useMemo(() => ({
    total: products.length,
    outOfStock: products.filter(p => p.stock === 0).length,
    critical: products.filter(p => p.stock > 0 && p.stock <= 3).length,
    warning: products.filter(p => p.stock > 3 && p.stock <= threshold).length,
  }), [products, threshold]);

  // Icons
  const Icons = {
    Package: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
      </svg>
    ),
    Alert: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    Warning: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    Refresh: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    Filter: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
      </svg>
    ),
    ChevronDown: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    ),
    Download: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
    ),
    More: (props) => (
      <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
      </svg>
    ),
  };

  return (
    <div className="min-h-screen bg-gray-50/30">
      <div className="px-4 py-8 mx-auto max-w-7xl lg:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 mb-8 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 font-display">
              Low Stock Alerts
            </h1>
            <p className="mt-2 text-gray-600">
              Monitor and manage products with insufficient inventory levels
            </p>
          </div>
          
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 transition-all duration-200 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Icons.Filter className="w-4 h-4" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
            <button
              onClick={refreshData}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 bg-blue-600 rounded-xl hover:bg-blue-700 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Icons.Refresh className="w-4 h-4" />
              Refresh Data
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="p-6 mb-8 bg-white border border-gray-200 shadow-xs rounded-2xl">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div>
                <label htmlFor="search" className="block mb-2 text-sm font-medium text-gray-700">
                  Search Products
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="search"
                    placeholder="Search by product name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2.5 pl-10 text-sm border border-gray-300 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>
              
              <div>
                <label htmlFor="threshold" className="block mb-2 text-sm font-medium text-gray-700">
                  Stock Threshold: <span className="font-semibold text-blue-600">{threshold}</span>
                </label>
                <input
                  type="range"
                  id="threshold"
                  min="1"
                  max="50"
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  <span>1</span>
                  <span>25</span>
                  <span>50</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-1 gap-6 mb-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Low Stock', value: stats.total, icon: Icons.Package, color: 'blue' },
            { label: 'Out of Stock', value: stats.outOfStock, icon: Icons.Alert, color: 'red' },
            { label: 'Critical Items', value: stats.critical, icon: Icons.Warning, color: 'orange' },
            { label: 'Warning Items', value: stats.warning, icon: Icons.Alert, color: 'amber' },
          ].map((stat, index) => (
            <div key={index} className="p-6 bg-white border border-gray-200 shadow-xs rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-${stat.color}-50`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 shadow-xs rounded-2xl">
            <div className="w-12 h-12 mb-4 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
            <p className="text-gray-600">Loading low stock products...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6 mb-8 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Icons.Alert className="w-5 h-5 mr-3" />
                <div>
                  <p className="font-medium">Unable to load data</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              </div>
              <button
                onClick={fetchLowStock}
                className="px-4 py-2 text-sm font-medium text-white transition-colors bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Products Table */}
        {!loading && !error && (
          <>
            <div className="hidden overflow-hidden bg-white border border-gray-200 shadow-xs rounded-2xl lg:block">
              <table className="w-full text-sm">
                <thead className="bg-gray-50/80">
                  <tr>
                    <th className="p-6 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                      Product
                    </th>
                    <th 
                      className="p-6 text-xs font-medium tracking-wider text-left text-gray-500 uppercase transition-colors cursor-pointer hover:bg-gray-100/50"
                      onClick={() => handleSort('stock')}
                    >
                      <div className="flex items-center gap-1">
                        <span>Stock Level</span>
                        {sortConfig.key === 'stock' && (
                          <Icons.ChevronDown className={`w-4 h-4 transition-transform ${sortConfig.direction === 'ascending' ? '' : 'rotate-180'}`} />
                        )}
                      </div>
                    </th>
                    <th className="p-6 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="p-6 text-xs font-medium tracking-wider text-right text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/60">
                  {filteredAndSortedProducts.map((product) => {
                    const stockConfig = getStockLevelConfig(product.stock);
                    return (
                      <tr key={product._id} className="transition-colors hover:bg-gray-50/50">
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="object-cover w-12 h-12 shadow-xs rounded-xl"
                              onError={(e) => {
                                e.target.src = 'https://placehold.co/100x100?text=No+Image';
                              }}
                            />
                            <div>
                              <p className="font-medium text-gray-900">{product.name}</p>
                              <p className="text-sm text-gray-500">SKU: {product.sku || 'N/A'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 max-w-32">
                              <div className="w-full h-2 bg-gray-200 rounded-full">
                                <div 
                                  className={`h-2 rounded-full transition-all duration-500 ${stockConfig.progress}`}
                                  style={{ width: `${Math.min((product.stock / threshold) * 100, 100)}%` }}
                                ></div>
                              </div>
                            </div>
                            <span className="font-semibold text-gray-900 min-w-8">{product.stock}</span>
                          </div>
                        </td>
                        <td className="p-6">
                          <span className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full border ${stockConfig.class}`}>
                            {stockConfig.text}
                          </span>
                        </td>
                        <td className="p-6">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/admin/add?productId=${product._id}`}
                              className="px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                            >
                              Restock
                            </Link>
                            <button className="p-2 text-gray-400 transition-colors rounded-lg hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400">
                              <Icons.More className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  
                  {filteredAndSortedProducts.length === 0 && (
                    <tr>
                      <td colSpan="4" className="p-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="p-4 mb-4 bg-gray-100 rounded-2xl">
                            <Icons.Package className="w-8 h-8 text-gray-400" />
                          </div>
                          <h3 className="text-lg font-medium text-gray-900">All stock levels are sufficient</h3>
                          <p className="mt-1 text-gray-500">No products found below your threshold of {threshold} units</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="flex flex-col gap-4 lg:hidden">
              {filteredAndSortedProducts.map((product) => {
                const stockConfig = getStockLevelConfig(product.stock);
                return (
                  <div key={product._id} className="p-5 bg-white border border-gray-200 shadow-xs rounded-2xl">
                    <div className="flex items-start gap-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="object-cover w-16 h-16 shadow-xs rounded-xl"
                        onError={(e) => {
                          e.target.src = 'https://placehold.co/100x100?text=No+Image';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">{product.name}</h3>
                        <p className="text-sm text-gray-500">SKU: {product.sku || 'N/A'}</p>
                        
                        <div className="flex items-center gap-3 mt-3">
                          <div className="flex-1 max-w-24">
                            <div className="w-full h-2 bg-gray-200 rounded-full">
                              <div 
                                className={`h-2 rounded-full ${stockConfig.progress}`}
                                style={{ width: `${Math.min((product.stock / threshold) * 100, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{product.stock} units</span>
                        </div>
                        
                        <div className="flex items-center justify-between mt-4">
                          <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full border ${stockConfig.class}`}>
                            {stockConfig.text}
                          </span>
                          <Link
                            to={`/admin/add?productId=${product._id}`}
                            className="px-3 py-1.5 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                          >
                            Restock
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {filteredAndSortedProducts.length === 0 && (
                <div className="p-8 text-center bg-white border border-gray-200 shadow-xs rounded-2xl">
                  <div className="p-3 mx-auto mb-4 bg-gray-100 rounded-xl w-fit">
                    <Icons.Package className="w-6 h-6 text-gray-400" />
                  </div>
                  <h3 className="font-medium text-gray-900">All stock levels are sufficient</h3>
                  <p className="mt-1 text-sm text-gray-500">No products below {threshold} units</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Export Button */}
        {!loading && filteredAndSortedProducts.length > 0 && (
          <div className="flex justify-center mt-8">
            <button className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <Icons.Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LowStockAlerts;