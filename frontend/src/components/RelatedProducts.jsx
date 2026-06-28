import React, { useContext, useEffect, useState, useMemo } from 'react';
import { ShopContext } from '../context/ShopContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Heart, ShoppingCart, Star, Eye, Zap, TrendingUp, Clock, CheckCircle, Truck, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RelatedProducts = ({ 
  category, 
  subCategory, 
  currentProductId, 
  theme = 'light',
  maxProducts = 4,
  showViewAll = true 
}) => {
  const { products, wishlist, toggleWishlist, addToCart, cartItems } = useContext(ShopContext);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const navigate = useNavigate();

  // Enhanced theme styles
  const themeStyles = {
    dark: {
      bg: 'bg-gray-900',
      card: 'bg-gray-800/90 backdrop-blur-sm',
      border: 'border-gray-700/50',
      text: {
        primary: 'text-gray-100',
        secondary: 'text-gray-400',
        muted: 'text-gray-500',
        accent: 'text-orange-400'
      },
      button: {
        primary: 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white',
        secondary: 'border-gray-600/50 hover:bg-gray-700/50 text-gray-300 backdrop-blur-sm',
        accent: 'bg-gradient-to-r from-orange-700 to-orange-800 hover:from-orange-800 hover:to-orange-900 text-white'
      },
      hover: 'hover:bg-gray-700/30',
      gradient: {
        from: 'from-gray-900/95',
        via: 'via-gray-900/50',
        to: 'to-gray-900/95'
      },
      overlay: 'bg-black/40',
      shimmer: 'from-gray-800 via-gray-700 to-gray-800'
    },
    light: {
      bg: 'bg-gradient-to-b from-white to-gray-50/50',
      card: 'bg-white/90 backdrop-blur-sm',
      border: 'border-gray-200/50',
      text: {
        primary: 'text-gray-900',
        secondary: 'text-gray-600',
        muted: 'text-gray-500',
        accent: 'text-orange-600'
      },
      button: {
        primary: 'bg-gradient-to-r from-gray-900 to-black hover:from-gray-800 hover:to-gray-900 text-white',
        secondary: 'border-gray-300/50 hover:bg-gray-50/80 text-gray-700 backdrop-blur-sm',
        accent: 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white'
      },
      hover: 'hover:bg-gray-50/50',
      gradient: {
        from: 'from-white/95',
        via: 'via-white/30',
        to: 'to-white/95'
      },
      overlay: 'bg-white/90',
      shimmer: 'from-gray-100 via-gray-50 to-gray-100'
    }
  };

  const currentTheme = themeStyles[theme];

  // Safely check if product is in cart
  const isInCart = (productId) => {
    if (!cartItems || !Array.isArray(cartItems)) return false;
    return cartItems.some(item => item && item.productId === productId);
  };

  // Safely get cart quantity for a product
  const getCartQuantity = (productId) => {
    try {
      if (!cartItems || !Array.isArray(cartItems)) return 0;
      const cartItem = cartItems.find(item => item && item.productId === productId);
      return cartItem ? (cartItem.quantity || 0) : 0;
    } catch (error) {
      console.error('Error getting cart quantity:', error);
      return 0;
    }
  };

  // Enhanced product filtering algorithm
  useEffect(() => {
    if (products && Array.isArray(products) && products.length > 0) {
      setLoading(true);
      
      try {
        // Calculate relevance score for each product
        const scoredProducts = products
          .filter(item => item && item._id !== currentProductId)
          .map(item => {
            let score = 0;
            
            // Category match (highest priority)
            if (item.category === category) score += 3;
            if (item.subCategory === subCategory) score += 2;
            
            // Brand similarity
            const currentProduct = products.find(p => p && p._id === currentProductId);
            if (currentProduct && item.brand === currentProduct.brand) score += 1;
            
            // Price range similarity
            if (currentProduct && item.price && currentProduct.price) {
              const priceDiff = Math.abs(item.price - currentProduct.price);
              const maxPrice = Math.max(item.price, currentProduct.price);
              if (maxPrice > 0) {
                const priceSimilarity = 1 - (priceDiff / maxPrice);
                score += priceSimilarity;
              }
            }
            
            // Popularity boost
            if (item.isPopular) score += 0.5;
            if (item.isNew) score += 0.3;
            if (item.rating >= 4) score += 0.2;
            
            return { ...item, relevanceScore: score };
          })
          .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))
          .slice(0, maxProducts);
        
        // Add fallback if not enough products
        if (scoredProducts.length < maxProducts) {
          const remaining = products
            .filter(item => item && item._id !== currentProductId && !scoredProducts.some(p => p._id === item._id))
            .sort(() => Math.random() - 0.5)
            .slice(0, maxProducts - scoredProducts.length)
            .map(item => ({ ...item, relevanceScore: 0 }));
          
          setRelated([...scoredProducts, ...remaining]);
        } else {
          setRelated(scoredProducts);
        }
      } catch (error) {
        console.error('Error filtering related products:', error);
        setRelated([]);
      } finally {
        setTimeout(() => setLoading(false), 500);
      }
    } else {
      setLoading(false);
    }
  }, [products, category, subCategory, currentProductId, maxProducts]);

  const handleAddToCart = (e, item) => {
    e.stopPropagation();
    
    if (!item || item.stock <= 0) {
      toast.warn('Product out of stock', {
        icon: '⚠️',
        theme: theme === 'dark' ? 'dark' : 'light'
      });
      return;
    }
    
    const defaultSize = Array.isArray(item.sizes) && item.sizes.length > 0 ? item.sizes[0] : null;
    const defaultColor = Array.isArray(item.colors) && item.colors.length > 0 ? item.colors[0] : undefined;
    
    if (Array.isArray(item.sizes) && item.sizes.length > 0 && !defaultSize) {
      toast.warn('Please select a size', {
        icon: '📏',
        theme: theme === 'dark' ? 'dark' : 'light'
      });
      navigate(`/products/${item._id}`);
      return;
    }
    
    if (Array.isArray(item.colors) && item.colors.length > 0 && !defaultColor) {
      toast.warn('Please select a color', {
        icon: '🎨',
        theme: theme === 'dark' ? 'dark' : 'light'
      });
      navigate(`/products/${item._id}`);
      return;
    }
    
    const cartQuantity = getCartQuantity(item._id);
    if (cartQuantity >= item.stock) {
      toast.error(`Only ${item.stock} items available in stock`, {
        icon: '⛔',
        theme: theme === 'dark' ? 'dark' : 'light'
      });
      return;
    }
    
    addToCart(item._id, defaultSize, defaultColor);
    toast.success('Added to cart!', {
      icon: '🛒',
      theme: theme === 'dark' ? 'dark' : 'light',
      position: 'bottom-right'
    });
  };

  const handleQuickView = (e, productId) => {
    e.stopPropagation();
    navigate(`/products/${productId}?quickView=true`);
  };

  const handleWishlistToggle = (e, productId) => {
    e.stopPropagation();
    toggleWishlist(productId);
    const isInWishlist = wishlist && Array.isArray(wishlist) && wishlist.includes(productId);
    toast.success(isInWishlist ? 'Removed from wishlist!' : 'Added to wishlist!', {
      icon: isInWishlist ? '💔' : '❤️',
      theme: theme === 'dark' ? 'dark' : 'light'
    });
  };

  // Safely check if product is in wishlist
  const isInWishlist = (productId) => {
    return wishlist && Array.isArray(wishlist) && wishlist.includes(productId);
  };

  // Enhanced loading skeleton
  if (loading) {
    return (
      <div className={`py-16 transition-all duration-500 bg-gradient-to-b ${currentTheme.gradient.from} ${currentTheme.gradient.via} ${currentTheme.gradient.to}`}>
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className={`h-10 w-48 mx-auto rounded-lg animate-pulse bg-gradient-to-r ${currentTheme.shimmer}`} />
              <div className={`h-4 w-64 mx-auto rounded animate-pulse bg-gradient-to-r ${currentTheme.shimmer}`} />
            </motion.div>
          </div>
          
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(maxProducts)].map((_, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="space-y-4"
              >
                <div className={`aspect-square rounded-2xl animate-pulse bg-gradient-to-r ${currentTheme.shimmer}`} />
                <div className="space-y-3">
                  <div className={`h-4 rounded animate-pulse bg-gradient-to-r ${currentTheme.shimmer}`} />
                  <div className={`h-4 w-3/4 rounded animate-pulse bg-gradient-to-r ${currentTheme.shimmer}`} />
                  <div className={`h-6 w-1/2 rounded animate-pulse bg-gradient-to-r ${currentTheme.shimmer}`} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!loading && (!related || related.length === 0)) {
    return (
      <div className={`py-16 transition-all duration-500 bg-gradient-to-b ${currentTheme.gradient.from} ${currentTheme.gradient.via} ${currentTheme.gradient.to}`}>
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="py-12 text-center">
            <div className="inline-block p-6 rounded-full bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800">
              <ShoppingCart className="w-12 h-12 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className={`mt-6 text-xl font-semibold ${currentTheme.text.primary}`}>
              No related products found
            </h3>
            <p className={`mt-2 ${currentTheme.text.secondary}`}>
              Check back later for new arrivals
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`py-20 transition-all duration-500 bg-gradient-to-b ${currentTheme.gradient.from} ${currentTheme.gradient.via} ${currentTheme.gradient.to}`}>
      <div className="px-4 mx-auto max-w-8xl sm:px-6 lg:px-8">
        {/* Header with decorative elements */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-16 text-center"
        >
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className={`w-32 h-32 rounded-full blur-3xl opacity-10 ${theme === 'dark' ? 'bg-orange-500' : 'bg-orange-400'}`} />
          </div>
          
          <div className="relative">
            <span className={`inline-block px-3 py-1 mb-4 text-xs font-semibold rounded-full ${theme === 'dark' ? 'bg-orange-900/30 text-orange-300' : 'bg-orange-100 text-orange-600'}`}>
              YOU MIGHT ALSO LIKE
            </span>
            <h2 className={`text-4xl font-bold tracking-tight sm:text-5xl bg-clip-text text-transparent bg-gradient-to-r ${theme === 'dark' ? 'from-gray-100 to-gray-400' : 'from-gray-900 to-gray-600'} ${currentTheme.text.primary}`}>
              Related Products
            </h2>
            <p className={`mt-4 text-lg max-w-2xl mx-auto ${currentTheme.text.secondary}`}>
              Discover similar items that complement your style
            </p>
          </div>
        </motion.div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence>
            {related.map((item, index) => {
              if (!item) return null;
              
              const inWishlist = isInWishlist(item._id);
              const inCart = isInCart(item._id);
              const cartQuantity = getCartQuantity(item._id);
              const hasDiscount = item.oldPrice && item.price && item.price < item.oldPrice;
              const discountPercentage = hasDiscount 
                ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)
                : 0;
              const isLowStock = item.stock > 0 && item.stock <= 10;
              
              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 100
                  }}
                  whileHover={{ 
                    y: -8,
                    transition: { duration: 0.2 }
                  }}
                  className="relative group"
                >
                  {/* Product Card */}
                  <div
                    className={`relative overflow-hidden rounded-3xl border ${currentTheme.border} ${currentTheme.card} shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer`}
                    onClick={() => navigate(`/products/${item._id}`)}
                  >
                    {/* Premium Badge */}
                    {item.isPremium && (
                      <div className="absolute z-10 left-4 top-4">
                        <span className="px-3 py-1 text-xs font-bold text-white rounded-full shadow-lg bg-gradient-to-r from-yellow-600 to-amber-600">
                          PREMIUM
                        </span>
                      </div>
                    )}
                    
                    {/* Discount Badge */}
                    {hasDiscount && (
                      <div className="absolute z-10 right-4 top-4">
                        <div className="relative">
                          <div className="absolute inset-0 rounded-full opacity-75 bg-gradient-to-r from-red-500 to-orange-500 blur-sm" />
                          <span className="relative px-3 py-1.5 text-xs font-bold text-white rounded-full">
                            -{discountPercentage}% OFF
                          </span>
                        </div>
                      </div>
                    )}
                    
                    {/* Image Container */}
                    <div className={`relative aspect-square overflow-hidden ${theme === 'dark' ? 'bg-gradient-to-br from-gray-800 to-gray-900' : 'bg-gradient-to-br from-gray-100 to-gray-200'}`}>
                      <motion.img
                        src={item.image || '/image/Oikkora2.png'}
                        alt={item.name || 'Product'}
                        className="object-cover w-full h-full transition-all duration-500 group-hover:scale-110"
                        whileHover={{ scale: 1.05 }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/image/Oikkora2.png';
                        }}
                      />
                      
                      {/* Quick Actions Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center gap-3 transition-all duration-300 opacity-0 group-hover:opacity-100 bg-gradient-to-t from-black/60 via-black/20 to-transparent">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => handleQuickView(e, item._id)}
                          className="p-3 transition-all bg-white rounded-full shadow-lg hover:shadow-xl"
                          title="Quick View"
                        >
                          <Eye className="w-5 h-5 text-gray-800" />
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => handleAddToCart(e, item)}
                          disabled={item.stock <= 0}
                          className={`p-3 rounded-full shadow-lg hover:shadow-xl transition-all ${inCart ? 'bg-green-500 text-white' : 'bg-white text-gray-800'} disabled:opacity-50 disabled:cursor-not-allowed`}
                          title={inCart ? 'Already in Cart' : 'Add to Cart'}
                        >
                          {inCart ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <ShoppingCart className="w-5 h-5" />
                          )}
                        </motion.button>
                      </div>
                      
                      {/* Stock Indicator */}
                      {item.stock > 0 && (
                        <div className="absolute bottom-4 left-4 right-4">
                          <div className={`h-1.5 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min((item.stock / 100) * 100, 100)}%` }}
                              transition={{ duration: 1, delay: 0.5 }}
                              className={`h-full ${isLowStock ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-green-500 to-emerald-500'}`}
                            />
                          </div>
                          {isLowStock && (
                            <p className="mt-1 text-xs font-medium text-white">
                              Only {item.stock} left!
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {/* Product Info */}
                    <div className="p-5">
                      <div className="mb-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className={`font-semibold text-base line-clamp-2 group-hover:${currentTheme.text.accent} transition-colors ${currentTheme.text.primary}`}>
                            {item.name || 'Unnamed Product'}
                          </h3>
                          <button
                            onClick={(e) => handleWishlistToggle(e, item._id)}
                            className="flex-shrink-0 ml-2"
                          >
                            <Heart
                              className={`w-5 h-5 transition-all ${inWishlist ? 'fill-red-500 text-red-500' : currentTheme.text.secondary} hover:scale-110`}
                            />
                          </button>
                        </div>
                        
                        {item.brand && (
                          <p className={`text-sm font-medium ${currentTheme.text.accent} mb-1`}>
                            {item.brand}
                          </p>
                        )}
                        
                        {item.description && (
                          <p className={`text-sm line-clamp-2 ${currentTheme.text.secondary} mb-3`}>
                            {item.description}
                          </p>
                        )}
                      </div>
                      
                      {/* Rating and Reviews */}
                      {item.rating && (
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < Math.floor(item.rating) ? 'fill-yellow-400 text-yellow-400' : currentTheme.text.muted}`}
                                />
                              ))}
                            </div>
                            <span className={`text-sm font-medium ${currentTheme.text.primary}`}>
                              {item.rating.toFixed(1)}
                            </span>
                          </div>
                          <span className={`text-sm ${currentTheme.text.secondary}`}>
                            ({item.reviewCount || 0} reviews)
                          </span>
                        </div>
                      )}
                      
                      {/* Price Section */}
                      <div className="mb-4">
                        <div className="flex items-baseline gap-2">
                          <span className={`text-2xl font-bold ${currentTheme.text.accent}`}>
                            ৳{item.price?.toLocaleString() || '0'}
                          </span>
                          {hasDiscount && (
                            <>
                              <span className={`text-lg line-through ${currentTheme.text.muted}`}>
                                ৳{item.oldPrice?.toLocaleString() || '0'}
                              </span>
                              <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-red-300' : 'text-red-600'}`}>
                                Save ৳{((item.oldPrice - item.price) || 0).toLocaleString()}
                              </span>
                            </>
                          )}
                        </div>
                        {item.shipping && (
                          <div className="flex items-center gap-1 mt-1">
                            <Truck className="w-3 h-3 text-green-500" />
                            <span className={`text-xs ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
                              Free shipping
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* Features */}
                      <div className="flex flex-wrap gap-2">
                        {item.isNew && (
                          <span className="px-2 py-1 text-xs font-medium text-white rounded-full bg-gradient-to-r from-blue-500 to-cyan-500">
                            New Arrival
                          </span>
                        )}
                        {item.isPopular && (
                          <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-white rounded-full bg-gradient-to-r from-purple-500 to-pink-500">
                            <TrendingUp className="w-3 h-3" />
                            Trending
                          </span>
                        )}
                        {item.warranty && (
                          <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                            <Shield className="w-3 h-3" />
                            {item.warranty}
                          </span>
                        )}
                      </div>
                      
                      {/* Cart Status */}
                      {inCart && (
                        <div className={`mt-4 px-3 py-2 rounded-lg ${theme === 'dark' ? 'bg-green-900/30 text-green-300' : 'bg-green-50 text-green-700'}`}>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-1">
                              <CheckCircle className="w-4 h-4" />
                              In Cart
                            </span>
                            <span className="font-semibold">
                              {cartQuantity} {cartQuantity === 1 ? 'item' : 'items'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Hover Effect Glow */}
                  <div className={`absolute inset-0 -z-10 rounded-3xl blur-xl transition-all duration-500 opacity-0 group-hover:opacity-100 ${theme === 'dark' ? 'bg-orange-500/10' : 'bg-orange-400/10'}`} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* View All Button */}
        {showViewAll && related.length >= maxProducts && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-16 text-center"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(`/boutique?cat=${encodeURIComponent(category || '')}`)}
              className={`inline-flex items-center gap-3 px-8 py-4 font-semibold transition-all duration-300 rounded-full shadow-xl hover:shadow-2xl ${currentTheme.button.primary}`}
            >
              <span>Explore All Products</span>
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <Zap className="w-5 h-5" />
              </motion.div>
            </motion.button>
            
            {/* Additional Info */}
            <div className={`mt-6 text-sm ${currentTheme.text.secondary} flex items-center justify-center gap-6`}>
              <span className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Secure Payment
              </span>
              <span className="flex items-center gap-2">
                <Truck className="w-4 h-4" />
                Free Shipping Over ৳2000
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                24/7 Support
              </span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default RelatedProducts;