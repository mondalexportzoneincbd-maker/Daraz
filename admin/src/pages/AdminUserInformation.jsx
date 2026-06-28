import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Store,
  Search,
  Filter,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  FileText,
  TrendingUp,
  Globe,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  User,
  Briefcase,
  CreditCard,
  Award,
  Star,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  MoreVertical,
  Shield,
  Activity,
  BarChart3,
  Smartphone,
  Tablet,
  Monitor
} from 'lucide-react';
import apiService from '../services/apiService';

const AdminUserInformation = () => {
  const [customers, setCustomers] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('customers');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState({ customers: 1, sellers: 1 });
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [customerRes, sellerRes] = await Promise.all([
          apiService.users.getAllForAdmin(),
          apiService.seller.admin.getAllApplications(),
        ]);
        setCustomers(Array.isArray(customerRes?.users) ? customerRes.users : []);
        setSellers(Array.isArray(sellerRes?.sellers) ? sellerRes.sellers : []);
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to load customer/seller information');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const normalizedSearch = search.trim().toLowerCase();

  const filteredCustomers = useMemo(() => {
    let filtered = customers.filter((user) => {
      if (String(user?.role || 'user').toLowerCase() === 'seller') return false;
      if (!normalizedSearch) return true;
      return [user?.name, user?.email, user?.phone, user?.customerId, user?.role]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedSearch));
    });
    // Pagination
    const start = (currentPage.customers - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [customers, normalizedSearch, currentPage.customers, itemsPerPage]);

  const filteredSellers = useMemo(() => {
    let filtered = sellers.filter((seller) => {
      if (!normalizedSearch) return true;
      const sellerIdentifier = seller?.sellerId;
      return [
        sellerIdentifier,
        seller?.businessName,
        seller?.ownerName,
        seller?.email,
        seller?.phone,
        seller?.status,
        seller?.userId?.name,
        seller?.userId?.email,
        seller?.city,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedSearch));
    });
    const start = (currentPage.sellers - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [sellers, normalizedSearch, currentPage.sellers, itemsPerPage]);

  const totalCustomers = customers.filter(c => String(c?.role || 'user').toLowerCase() !== 'seller').length;
  const totalSellers = sellers.length;
  const totalPages = {
    customers: Math.ceil(totalCustomers / itemsPerPage),
    sellers: Math.ceil(totalSellers / itemsPerPage)
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      approved: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', label: 'Approved' },
      pending: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Pending' },
      rejected: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100', label: 'Rejected' },
      suspended: { icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-100', label: 'Suspended' }
    };
    const config = statusMap[status?.toLowerCase()] || statusMap.pending;
    const Icon = config.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.color}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  };

  const StatCard = ({ title, value, icon: Icon, color, bgColor, onClick }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      onClick={onClick}
      className={`p-4 rounded-xl shadow-sm cursor-pointer transition-all duration-300 ${bgColor} ${onClick ? 'hover:shadow-md' : ''}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{title}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const CustomerDetailsModal = ({ user, onClose }) => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between p-6 bg-white border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-xl">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Customer Details</h3>
              <p className="text-sm text-gray-500">ID: {user.customerId || user._id?.slice(-8)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 rounded-lg hover:bg-gray-100 hover:text-gray-600">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoCard icon={User} label="Full Name" value={user.name} />
            <InfoCard icon={Mail} label="Email Address" value={user.email} />
            <InfoCard icon={Phone} label="Phone Number" value={user.phone} />
            <InfoCard icon={MapPin} label="Address" value={user.address} />
            <InfoCard icon={Calendar} label="Date of Birth" value={user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'N/A'} />
            <InfoCard icon={Award} label="Role" value={user.role || 'Customer'} />
            <InfoCard icon={Calendar} label="Joined" value={user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'} />
            <InfoCard icon={Activity} label="Status" value={user.isBanned ? 'Banned' : user.isLocked ? 'Locked' : 'Active'} />
          </div>
          {user.orderHistory && user.orderHistory.length > 0 && (
            <div className="p-4 rounded-xl bg-gray-50">
              <h4 className="mb-3 text-sm font-semibold text-gray-900">Order Summary</h4>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div><p className="text-2xl font-bold text-blue-600">{user.orderHistory.length}</p><p className="text-xs text-gray-500">Total Orders</p></div>
                <div><p className="text-2xl font-bold text-green-600">{user.orderHistory.filter(o => o.status === 'delivered').length}</p><p className="text-xs text-gray-500">Delivered</p></div>
                <div><p className="text-2xl font-bold text-purple-600">{user.totalSpent ? `$${user.totalSpent}` : 'N/A'}</p><p className="text-xs text-gray-500">Total Spent</p></div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );

  const SellerDetailsModal = ({ seller, onClose }) => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between p-6 bg-white border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-xl">
              <Store className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Seller Details</h3>
              <p className="text-sm text-gray-500">ID: {seller.sellerId || seller._id?.slice(-8)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 rounded-lg hover:bg-gray-100 hover:text-gray-600">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          {/* Business Information */}
          <div>
            <h4 className="flex items-center gap-2 mb-4 text-lg font-semibold text-gray-900">
              <Building className="w-5 h-5 text-purple-600" />
              Business Information
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoCard icon={Store} label="Business Name" value={seller.businessName} />
              <InfoCard icon={Briefcase} label="Business Type" value={seller.businessType} />
              <InfoCard icon={FileText} label="Tax ID" value={seller.taxId} />
              <InfoCard icon={Award} label="Product Category" value={seller.productCategory} />
              <InfoCard icon={TrendingUp} label="Monthly Sales" value={seller.monthlySales} />
              <InfoCard icon={Globe} label="Website" value={seller.website} />
            </div>
          </div>

          {/* Owner Information */}
          <div>
            <h4 className="flex items-center gap-2 mb-4 text-lg font-semibold text-gray-900">
              <User className="w-5 h-5 text-purple-600" />
              Owner Information
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoCard icon={User} label="Owner Name" value={seller.ownerName || seller.userId?.name} />
              <InfoCard icon={Mail} label="Email" value={seller.email || seller.userId?.email} />
              <InfoCard icon={Phone} label="Phone" value={seller.phone} />
              <InfoCard icon={MapPin} label="Address" value={seller.address} />
              <InfoCard icon={MapPin} label="City" value={seller.city} />
              <InfoCard icon={Calendar} label="Applied Date" value={seller.createdAt ? new Date(seller.createdAt).toLocaleDateString() : 'N/A'} />
            </div>
          </div>

          {/* Status & Documents */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="p-4 rounded-xl bg-gray-50">
              <h4 className="mb-3 text-sm font-semibold text-gray-900">Application Status</h4>
              <div className="flex items-center gap-2">{getStatusBadge(seller.status)}</div>
            </div>
            <div className="p-4 rounded-xl bg-gray-50">
              <h4 className="mb-3 text-sm font-semibold text-gray-900">Documents</h4>
              <p className="text-sm text-gray-600">{Object.values(seller.documents || {}).filter(Boolean).length} documents uploaded</p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );

  const InfoCard = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
      <Icon className="w-4 h-4 mt-0.5 text-gray-500" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
        <p className="mt-1 text-sm font-medium text-gray-900 break-words">{value || 'N/A'}</p>
      </div>
    </div>
  );

  const TableSkeleton = () => (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex gap-4 p-4 bg-white border border-gray-100 rounded-xl animate-pulse">
          <div className="flex-1 space-y-2">
            <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
            <div className="w-1/2 h-3 bg-gray-200 rounded"></div>
          </div>
          <div className="w-20 h-8 bg-gray-200 rounded-lg"></div>
        </div>
      ))}
    </div>
  );

  const Pagination = ({ currentPage, totalPages, onPageChange, type }) => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-center gap-2 mt-6">
        <button
          onClick={() => onPageChange(type, currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 text-gray-600 transition-colors rounded-lg disabled:opacity-50 hover:bg-gray-100"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-1">
          {[...Array(Math.min(5, totalPages))].map((_, i) => {
            let pageNum;
            if (totalPages <= 5) pageNum = i + 1;
            else if (currentPage <= 3) pageNum = i + 1;
            else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
            else pageNum = currentPage - 2 + i;
            
            if (pageNum > totalPages) return null;
            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(type, pageNum)}
                className={`w-8 h-8 text-sm font-medium rounded-lg transition-colors ${
                  currentPage === pageNum
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => onPageChange(type, currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 text-gray-600 transition-colors rounded-lg disabled:opacity-50 hover:bg-gray-100"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
              <p className="mt-1 text-sm text-gray-500">Manage customers and sellers from a single dashboard</p>
            </div>
            <div className="relative">
              <Search className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
              <input
                type="text"
                placeholder="Search by name, email, ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200 md:w-80"
              />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-2">
          <StatCard
            title="Total Customers"
            value={totalCustomers}
            icon={Users}
            color="bg-blue-600"
            bgColor="bg-blue-50/50"
            onClick={() => setActiveTab('customers')}
          />
          <StatCard
            title="Total Sellers"
            value={totalSellers}
            icon={Store}
            color="bg-purple-600"
            bgColor="bg-purple-50/50"
            onClick={() => setActiveTab('sellers')}
          />
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-6 py-3 text-sm font-medium transition-all duration-200 border-b-2 ${
              activeTab === 'customers'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Customers
              <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">{totalCustomers}</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('sellers')}
            className={`px-6 py-3 text-sm font-medium transition-all duration-200 border-b-2 ${
              activeTab === 'sellers'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4" />
              Sellers
              <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">{totalSellers}</span>
            </div>
          </button>
        </div>

        {/* Content Area */}
        {loading ? (
          <TableSkeleton />
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === 'customers' ? (
              <motion.div
                key="customers"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {filteredCustomers.length === 0 ? (
                  <div className="py-12 text-center bg-white rounded-2xl">
                    <Users className="w-12 h-12 mx-auto text-gray-300" />
                    <p className="mt-3 text-gray-500">No customers found</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3">
                      {filteredCustomers.map((user) => (
                        <motion.div
                          key={user._id}
                          layoutId={user._id}
                          onClick={() => {
                            setSelectedUser(user);
                            setShowDetails(true);
                          }}
                          className="p-4 transition-all duration-200 bg-white border border-gray-100 cursor-pointer rounded-xl hover:shadow-md hover:border-gray-200"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-full">
                                <User className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{user.name || 'N/A'}</h4>
                                <p className="text-sm text-gray-500">{user.email || 'No email'}</p>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-gray-500">{user.customerId || 'ID: ' + user._id?.slice(-8)}</span>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                user.isBanned ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                              }`}>
                                {user.isBanned ? 'Banned' : 'Active'}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    <Pagination
                      currentPage={currentPage.customers}
                      totalPages={totalPages.customers}
                      onPageChange={(type, page) => setCurrentPage(prev => ({ ...prev, [type]: page }))}
                      type="customers"
                    />
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="sellers"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {filteredSellers.length === 0 ? (
                  <div className="py-12 text-center bg-white rounded-2xl">
                    <Store className="w-12 h-12 mx-auto text-gray-300" />
                    <p className="mt-3 text-gray-500">No sellers found</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3">
                      {filteredSellers.map((seller) => (
                        <motion.div
                          key={seller._id}
                          layoutId={seller._id}
                          onClick={() => {
                            setSelectedUser(seller);
                            setShowDetails(true);
                          }}
                          className="p-4 transition-all duration-200 bg-white border border-gray-100 cursor-pointer rounded-xl hover:shadow-md hover:border-gray-200"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-full">
                                <Store className="w-5 h-5 text-purple-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{seller.businessName || 'N/A'}</h4>
                                <p className="text-sm text-gray-500">{seller.ownerName || seller.userId?.name || 'No owner'}</p>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-gray-500">{seller.sellerId || 'ID: ' + seller._id?.slice(-8)}</span>
                              {getStatusBadge(seller.status)}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    <Pagination
                      currentPage={currentPage.sellers}
                      totalPages={totalPages.sellers}
                      onPageChange={(type, page) => setCurrentPage(prev => ({ ...prev, [type]: page }))}
                      type="sellers"
                    />
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {showDetails && selectedUser && (
          activeTab === 'customers' ? (
            <CustomerDetailsModal user={selectedUser} onClose={() => setShowDetails(false)} />
          ) : (
            <SellerDetailsModal seller={selectedUser} onClose={() => setShowDetails(false)} />
          )
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUserInformation;