import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { 
  Search, 
  Star, 
  StarHalf, 
  User, 
  Package, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Clock,
  Filter,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Eye,
  MoreVertical,
  AlertCircle,
  TrendingUp,
  Award,
  Shield
} from "lucide-react";
import apiService from "../services/apiService";

const tabs = [
  { key: "pending", label: "Pending", icon: Clock, color: "bg-yellow-100 text-yellow-700" },
  { key: "approved", label: "Approved", icon: CheckCircle, color: "bg-green-100 text-green-700" },
  { key: "rejected", label: "Rejected", icon: XCircle, color: "bg-red-100 text-red-700" },
];

const CustomerReview = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState("");
  const [expandedReview, setExpandedReview] = useState(null);
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [filterRating, setFilterRating] = useState("all");

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchReviews = useCallback(async (status = activeTab) => {
    try {
      setLoading(true);
      const response = await apiService.reviews.getModerationQueue(status);
      const reviewsData = response.reviews || [];
      setReviews(reviewsData);
      
      // Calculate stats
      const allReviews = [...reviewsData];
      setStats({
        pending: allReviews.filter(r => r.moderationStatus === 'pending').length,
        approved: allReviews.filter(r => r.moderationStatus === 'approved').length,
        rejected: allReviews.filter(r => r.moderationStatus === 'rejected').length,
        total: allReviews.length
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchReviews(activeTab);
  }, [activeTab, fetchReviews]);

  const filteredReviews = useMemo(() => {
    let filtered = [...reviews];
    
    // Search filter
    const term = searchTerm.trim().toLowerCase();
    if (term) {
      filtered = filtered.filter((review) => {
        const productName = review.productId?.name?.toLowerCase() || "";
        const reviewerName = review.userId?.name?.toLowerCase() || "";
        const comment = review.comment?.toLowerCase() || "";
        return productName.includes(term) || reviewerName.includes(term) || comment.includes(term);
      });
    }
    
    // Rating filter
    if (filterRating !== "all") {
      filtered = filtered.filter(review => review.rating === parseInt(filterRating));
    }
    
    // Sort
    if (sortBy === "newest") {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "oldest") {
      filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === "highest") {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "lowest") {
      filtered.sort((a, b) => a.rating - b.rating);
    }
    
    return filtered;
  }, [reviews, searchTerm, filterRating, sortBy]);

  const handleModerate = async (reviewId, status) => {
    try {
      setActionLoadingId(reviewId);
      await apiService.reviews.moderate(reviewId, { status });
      toast.success(`Review ${status} successfully`);
      fetchReviews(activeTab);
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to ${status} review`);
    } finally {
      setActionLoadingId("");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />);
    }
    if (hasHalfStar) {
      stars.push(<StarHalf key="half" className="w-4 h-4 text-yellow-400 fill-yellow-400" />);
    }
    while (stars.length < 5) {
      stars.push(<Star key={stars.length} className="w-4 h-4 text-gray-300" />);
    }
    return stars;
  };

  const StatCard = ({ icon: Icon, label, value, color, gradient }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md cursor-pointer`}
      onClick={() => {
        if (label === 'Pending') setActiveTab('pending');
        if (label === 'Approved') setActiveTab('approved');
        if (label === 'Rejected') setActiveTab('rejected');
      }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const ReviewCard = ({ review }) => {
    const isExpanded = expandedReview === review._id;
    const isLoading = actionLoadingId === review._id;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md"
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-full shadow-sm bg-gradient-to-r from-blue-500 to-purple-600">
                  <User size={18} className="text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{review.userId?.name || "Unknown User"}</h3>
                  <p className="text-xs text-gray-500">{review.userId?.email || "No email"}</p>
                </div>
              </div>
              
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-1">
                  <Package size={14} className="text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">Product:</span>
                  <span className="text-sm text-gray-600">{review.productId?.name || "Unknown Product"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-gray-400" />
                  <span className="text-xs text-gray-500">{formatDate(review.createdAt)}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center gap-0.5">
                  {renderStars(review.rating)}
                </div>
                <span className="text-sm font-semibold text-gray-700">({review.rating}/5)</span>
              </div>
              
              <p className="text-sm leading-relaxed text-gray-700">{review.comment || "No comment provided"}</p>
              
              {review.adminResponse && (
                <div className="p-3 mt-3 border border-blue-100 rounded-lg bg-blue-50">
                  <div className="flex items-center gap-2 mb-1">
                    <Shield size={14} className="text-blue-600" />
                    <span className="text-xs font-semibold text-blue-800">Admin Response</span>
                  </div>
                  <p className="text-sm text-blue-700">{review.adminResponse}</p>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-3 mt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
                review.moderationStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                review.moderationStatus === 'approved' ? 'bg-green-100 text-green-800' :
                'bg-red-100 text-red-800'
              }`}>
                {review.moderationStatus === 'pending' && <Clock size={12} />}
                {review.moderationStatus === 'approved' && <CheckCircle size={12} />}
                {review.moderationStatus === 'rejected' && <XCircle size={12} />}
                {review.moderationStatus.charAt(0).toUpperCase() + review.moderationStatus.slice(1)}
              </span>
            </div>
            
            <div className="flex gap-2">
              {review.moderationStatus === "pending" && (
                <>
                  <button
                    disabled={isLoading}
                    onClick={() => handleModerate(review._id, "approved")}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle size={12} />
                    Approve
                  </button>
                  <button
                    disabled={isLoading}
                    onClick={() => handleModerate(review._id, "rejected")}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    <XCircle size={12} />
                    Reject
                  </button>
                </>
              )}
              <button
                onClick={() => setExpandedReview(isExpanded ? null : review._id)}
                className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
          </div>
          
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="pt-3 mt-3 border-t border-gray-100"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2 rounded-lg bg-gray-50">
                    <p className="text-xs text-gray-500">Review ID</p>
                    <p className="font-mono text-xs text-gray-700 break-all">{review._id}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-50">
                    <p className="text-xs text-gray-500">Product ID</p>
                    <p className="font-mono text-xs text-gray-700 break-all">{review.productId?._id || 'N/A'}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-50">
                    <p className="text-xs text-gray-500">User ID</p>
                    <p className="font-mono text-xs text-gray-700 break-all">{review.userId?._id || 'N/A'}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-50">
                    <p className="text-xs text-gray-500">Created At</p>
                    <p className="text-xs text-gray-700">{new Date(review.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  const ReviewTableRow = ({ review }) => {
    const isLoading = actionLoadingId === review._id;
    
    return (
      <tr className="transition-colors border-b border-gray-100 hover:bg-gray-50/50">
        <td className="px-4 py-3">
          <div>
            <p className="font-medium text-gray-900">{review.productId?.name || "Unknown Product"}</p>
            <p className="text-xs text-gray-500 mt-0.5">{review.productId?.category || "No category"}</p>
          </div>
        </td>
        <td className="px-4 py-3">
          <div>
            <p className="font-medium text-gray-900">{review.userId?.name || "Unknown User"}</p>
            <p className="text-xs text-gray-500">{review.userId?.email || "No email"}</p>
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1">
            {renderStars(review.rating)}
            <span className="ml-1 text-sm font-medium">({review.rating})</span>
          </div>
        </td>
        <td className="px-4 py-3">
          <p className="max-w-xs text-sm text-gray-700 truncate">{review.comment || "-"}</p>
        </td>
        <td className="px-4 py-3">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
            review.moderationStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            review.moderationStatus === 'approved' ? 'bg-green-100 text-green-800' :
            'bg-red-100 text-red-800'
          }`}>
            {review.moderationStatus === 'pending' && <Clock size={12} />}
            {review.moderationStatus === 'approved' && <CheckCircle size={12} />}
            {review.moderationStatus === 'rejected' && <XCircle size={12} />}
            {review.moderationStatus.charAt(0).toUpperCase() + review.moderationStatus.slice(1)}
          </span>
        </td>
        <td className="px-4 py-3 text-sm text-gray-500">{formatDate(review.createdAt)}</td>
        <td className="px-4 py-3">
          <div className="flex gap-2">
            {review.moderationStatus === "pending" && (
              <>
                <button
                  disabled={isLoading}
                  onClick={() => handleModerate(review._id, "approved")}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  <CheckCircle size={12} />
                  Approve
                </button>
                <button
                  disabled={isLoading}
                  onClick={() => handleModerate(review._id, "rejected")}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  <XCircle size={12} />
                  Reject
                </button>
              </>
            )}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <MessageSquare className="text-blue-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Review Moderation</h1>
            </div>
            <p className="text-gray-600">Manage and moderate customer product reviews</p>
          </div>
          <button
            onClick={() => fetchReviews(activeTab)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-3">
          <StatCard icon={Clock} label="Pending" value={stats.pending} color="bg-yellow-500" gradient="from-yellow-50 to-amber-50" />
          <StatCard icon={CheckCircle} label="Approved" value={stats.approved} color="bg-green-600" gradient="from-green-50 to-emerald-50" />
          <StatCard icon={XCircle} label="Rejected" value={stats.rejected} color="bg-red-600" gradient="from-red-50 to-rose-50" />
        </div>

        {/* Tabs and Filters */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2 mb-4">
            {tabs.map(({ key, label, icon: Icon, color }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === key
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
          
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={18} />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
                placeholder="Search by product name, reviewer name, or comment..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            
            <div className="flex gap-3">
              <select
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="all">All Ratings</option>
                <option value="5">5 Stars ⭐⭐⭐⭐⭐</option>
                <option value="4">4 Stars ⭐⭐⭐⭐</option>
                <option value="3">3 Stars ⭐⭐⭐</option>
                <option value="2">2 Stars ⭐⭐</option>
                <option value="1">1 Star ⭐</option>
              </select>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Rating</option>
                <option value="lowest">Lowest Rating</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <RefreshCw className="text-blue-500 animate-spin" size={40} />
            <p className="mt-4 text-gray-500">Loading reviews...</p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-200 rounded-2xl">
            <MessageSquare size={48} className="mb-3 text-gray-300" />
            <p className="text-gray-500">No reviews found</p>
            <p className="mt-1 text-sm text-gray-400">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            {/* Mobile View - Cards */}
            {isMobile ? (
              <div className="space-y-3">
                {filteredReviews.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
              </div>
            ) : (
              /* Desktop View - Table */
              <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Product</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Reviewer</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Rating</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Comment</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Status</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Date</th>
                        <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredReviews.map((review) => (
                        <ReviewTableRow key={review._id} review={review} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CustomerReview;