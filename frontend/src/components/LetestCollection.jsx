import React, { useContext, useEffect, useState, useRef } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingCart,
  Eye,
  Star,
  Clock,
  Truck,
  RotateCcw,
  Shield,
  ArrowRight,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Filter,
  X,
  ChevronDown,
  Sparkles,
  Zap,
  Package,
  TrendingUp
} from "lucide-react";

const hasSellerDiscount = (product) => {
  const basePrice = Number(product?.price) || 0;
  const finalPrice = Number(product?.finalPrice);
  const discountPrice = Number(product?.discountPrice);
  const discountPercentage = Number(product?.discountPercentage);

  return (
    (Number.isFinite(discountPercentage) && discountPercentage > 0) ||
    (Number.isFinite(discountPrice) && discountPrice > 0 && discountPrice < basePrice) ||
    (Number.isFinite(finalPrice) && finalPrice > 0 && finalPrice < basePrice)
  );
};

const LatestCollection = () => {
  const { products, addToCart, toggleWishlist, wishlist, theme } = useContext(ShopContext);
  const [latestProducts, setLatestProducts] = useState([]);
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [showQuickView, setShowQuickView] = useState(null);
  const [sortBy, setSortBy] = useState("newest");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(10);
  const navigate = useNavigate();

  // Extract unique categories
  const categories = ["all", ...new Set(products.map(p => p.category).filter(Boolean))];

  // Get max price for range
  const maxPrice = Math.max(...products.map(p => p.price), 10000);

  useEffect(() => {
    let filtered = Array.isArray(products) ? products.filter((product) => !hasSellerDiscount(product)) : [];

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Filter by price range
    filtered = filtered.filter(item =>
      item.price >= priceRange.min && item.price <= priceRange.max
    );

    // Sort products
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        filtered.sort((a, b) => b.price - a.price);
        break;
      case "popular":
        filtered.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
        break;
      case "rating":
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "newest":
      default:
        filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
    }

    // Get latest (new arrivals)
    setLatestProducts(filtered.slice(0, 10));
  }, [products, sortBy, selectedCategory, priceRange]);


  const onQuickAdd = (e, item) => {
    e.stopPropagation();

    if (item.stock <= 0) {
      toast.warn("Out of stock");
      return;
    }

    const defaultSize = Array.isArray(item.sizes) && item.sizes.length > 0 ? item.sizes[0] : null;

    if (!defaultSize) {
      toast.warn("Please select a size");
      navigate(`products/${item._id}`);
      return;
    }

    addToCart(item._id, defaultSize, 1);
    toast.success("Added to cart!");
  };

  const QuickViewModal = ({ product, onClose }) => {
    if (!product) return null;

    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className={`relative w-full max-w-4xl rounded-xl shadow-xl overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className={`absolute top-4 right-4 z-10 p-2 rounded-full ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'
                }`}
            >
              <X size={18} />
            </button>

            <div className="grid md:grid-cols-2">
              {/* Image */}
              <div className={`p-8 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="object-contain w-full h-auto"
                />
              </div>

              {/* Details */}
              <div className="p-6">
                {/* Badge */}
                {new Date(product.createdAt || 0) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) && (
                  <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-bold rounded-full mb-3 ${theme === 'dark' ? 'bg-orange-900/30 text-orange-300' : 'bg-orange-100 text-orange-600'
                    }`}>
                    <Sparkles size={12} />
                    NEW ARRIVAL
                  </span>
                )}

                <h2 className={`text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {product.name}
                </h2>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        className={star <= (product.rating || 4) ? 'text-yellow-400' : 'text-gray-300'}
                        fill={star <= (product.rating || 4) ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    ({product.reviews || 0} reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="mb-4">
                  <div className="flex items-baseline gap-3">
                    <span className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      ৳{Number(product.price).toLocaleString()}
                    </span>
                    {product.oldPrice && (
                      <>
                        <span className={`text-lg line-through ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                          ৳{Number(product.oldPrice).toLocaleString()}
                        </span>
                        <span className="px-2 py-1 text-xs font-bold text-white bg-red-500 rounded">
                          -{Math.round((1 - product.price / product.oldPrice) * 100)}%
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Stock Status */}
                <div className={`mb-4 p-3 rounded-lg ${product.stock > 10
                  ? theme === 'dark' ? 'bg-green-900/20 text-green-300' : 'bg-green-50 text-green-600'
                  : product.stock > 0
                    ? theme === 'dark' ? 'bg-orange-900/20 text-orange-300' : 'bg-orange-50 text-orange-600'
                    : theme === 'dark' ? 'bg-red-900/20 text-red-300' : 'bg-red-50 text-red-600'
                  }`}>
                  <div className="flex items-center gap-2">
                    {product.stock > 10 ? (
                      <CheckCircle size={16} />
                    ) : product.stock > 0 ? (
                      <AlertTriangle size={16} />
                    ) : (
                      <XCircle size={16} />
                    )}
                    <span className="text-sm font-medium">
                      {product.stock > 10
                        ? 'In Stock'
                        : product.stock > 0
                          ? `Only ${product.stock} left in stock`
                          : 'Out of Stock'}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className={`text-sm mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {product.description || "Premium quality product with excellent craftsmanship."}
                </p>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => onQuickAdd({ stopPropagation: () => { } }, product)}
                    disabled={product.stock <= 0}
                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium ${theme === 'dark'
                      ? 'bg-orange-600 hover:bg-orange-700 text-white'
                      : 'bg-orange-500 hover:bg-orange-600 text-white'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <ShoppingCart size={18} />
                    {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                  <button
                    onClick={() => navigate(`/products/${product._id}`)}
                    className={`px-6 py-3 rounded-lg font-medium border ${theme === 'dark'
                      ? 'border-gray-700 text-gray-300 hover:bg-gray-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <section className={`py-12 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'
      }`}>
      <div className="px-4 mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className={`inline-flex items-center gap-2 px-4 py-2 mb-4 text-sm font-medium rounded-full ${theme === 'dark' ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'
            }`}>
            <Zap size={16} className={theme === 'dark' ? 'text-orange-400' : 'text-orange-500'} />
            FRESH ARRIVALS
          </div>

          <h2 className={`text-3xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Letest Collection
          </h2>

          <p className={`max-w-2xl mx-auto ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Discover the newest trends and styles added this week
          </p>
        </div>

        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center justify-between w-full p-3 mb-4 border rounded-lg md:hidden"
        >
          <span className="flex items-center gap-2">
            <Filter size={18} />
            <span>Filters & Sorting</span>
          </span>
          <ChevronDown size={18} className={showFilters ? 'rotate-180' : ''} />
        </button>

        {/* Filters Bar */}
        <div className={`${showFilters ? 'block' : 'hidden'} md:block mb-6`}>
          <div className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'
            }`}>
            <div className="flex flex-wrap items-center gap-4">
              {/* Category Filter */}
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Category:
                </span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={`px-3 py-1.5 text-sm rounded-lg border ${theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-gray-200'
                    : 'bg-white border-gray-300 text-gray-700'
                    }`}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Price:
                </span>
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, min: Number(e.target.value) }))}
                  className={`w-20 px-2 py-1.5 text-sm rounded-lg border ${theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-gray-200'
                    : 'bg-white border-gray-300 text-gray-700'
                    }`}
                />
                <span>-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                  className={`w-20 px-2 py-1.5 text-sm rounded-lg border ${theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-gray-200'
                    : 'bg-white border-gray-300 text-gray-700'
                    }`}
                />
              </div>

              {/* Sort By */}
              <div className="flex items-center gap-2 ml-auto">
                <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Sort by:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`px-3 py-1.5 text-sm rounded-lg border ${theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-gray-200'
                    : 'bg-white border-gray-300 text-gray-700'
                    }`}
                >
                  <option value="newest">Newest</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Top Rated</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Showing {Math.min(visibleCount, latestProducts.length)} of {latestProducts.length} products
          </span>
          <span className={`text-sm font-medium ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`}>
            <TrendingUp size={14} className="inline mr-1" />
            {latestProducts.filter(p => p.stock > 0).length} in stock
          </span>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {latestProducts.slice(0, visibleCount).map((item, index) => {
            const isNew = new Date(item.createdAt || 0) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            const wished = wishlist.includes(item._id);
            const discount = item.oldPrice ? Math.round((1 - item.price / item.oldPrice) * 100) : 0;

            return (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onMouseEnter={() => setHoveredProduct(item._id)}
                onMouseLeave={() => setHoveredProduct(null)}
                className={`relative rounded-lg border overflow-hidden group cursor-pointer ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}
                onClick={() => navigate(`/products/${item._id}`)}
              >
                {/* Badges */}
                <div className="absolute z-10 flex flex-col gap-1 top-2 left-2">
                  {isNew && (
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${theme === 'dark' ? 'bg-orange-600 text-white' : 'bg-orange-500 text-white'
                      }`}>
                      NEW
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="px-2 py-0.5 text-xs font-bold text-white bg-red-500 rounded-full">
                      -{discount}%
                    </span>
                  )}
                </div>

                {/* Wishlist Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(item._id);
                  }}
                  className={`absolute top-2 right-2 z-10 p-1.5 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-white'
                    } shadow-sm`}
                >
                  <Heart
                    size={16}
                    className={wished ? 'fill-current text-red-500' : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}
                  />
                </button>

                {/* Image */}
                <div className={`relative aspect-square ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                  }`}>
                  <img
                    src={
                      item.images && item.images.length > 0
                        ? item.images[0].startsWith("http")
                          ? item.images[0]
                          : `${item.images[0]}`
                        : "/image/Oikkora2.png"
                    }
                    alt={item.name}
                    className="object-contain w-full h-full p-4 transition-transform group-hover:scale-105"
                  />

                  {/* Quick Actions */}
                  <AnimatePresence>
                    {hoveredProduct === item._id && item.stock > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute inset-x-0 bottom-0 flex justify-center gap-2 p-2 bg-gradient-to-t from-black/50 to-transparent"
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowQuickView(item);
                          }}
                          className="p-2 text-xs font-medium bg-white rounded-lg hover:bg-gray-100"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={(e) => onQuickAdd(e, item)}
                          className="p-2 text-xs font-medium bg-white rounded-lg hover:bg-gray-100"
                        >
                          <ShoppingCart size={14} />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Product Info */}
                <div className="p-3">
                  <h3 className={`text-sm font-medium line-clamp-2 mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}>
                    {item.name}
                  </h3>

                  <div className="flex items-baseline gap-2 mb-2">
                    <span className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      ৳{Number(item.price).toLocaleString()}
                    </span>
                    {item.oldPrice && (
                      <span className={`text-xs line-through ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                        ৳{Number(item.oldPrice).toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-1">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={12}
                          className={star <= (item.rating || 4) ? 'text-yellow-400' : 'text-gray-300'}
                          fill={star <= (item.rating || 4) ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                    <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                      ({item.reviews || 0})
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Explore all collection */}
        <div className="flex justify-center mt-8">
          <Link
            to="/boutique"
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg border ${theme === 'dark'
              ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
          >
            Explore All Collection
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Trust Badges */}
        <div className={`grid grid-cols-2 gap-4 p-6 mt-12 rounded-lg border md:grid-cols-4 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'
          }`}>
          {[
            { icon: Truck, label: "Free Shipping", desc: "Orders over $50" },
            { icon: Package, label: "Easy Returns", desc: "30-day policy" },
            { icon: Shield, label: "Secure Payment", desc: "100% protected" },
            { icon: Clock, label: "24/7 Support", desc: "Always available" }
          ].map((item, index) => (
            <div key={index} className="text-center">
              <div className={`inline-flex items-center justify-center w-12 h-12 mb-2 rounded-full ${theme === 'dark' ? 'bg-gray-700 text-orange-400' : 'bg-orange-100 text-orange-600'
                }`}>
                <item.icon size={20} />
              </div>
              <h4 className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {item.label}
              </h4>
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal product={showQuickView} onClose={() => setShowQuickView(null)} />
    </section>
  );
};

export default LatestCollection;