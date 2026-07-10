// components/Hero.jsx
import React, { useState, useEffect, useCallback, useMemo, useContext } from 'react';
import { Link } from 'react-router-dom';
import {
  IoFlash,
  IoChevronForward,
  IoChevronBack,
  IoRocketOutline,
  IoMenu
} from 'react-icons/io5';
import { BsTruck, BsShieldCheck, BsArrowRight, BsPercent } from 'react-icons/bs';
import { MdLocalOffer } from 'react-icons/md';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';

const CATEGORY_ICON_MAP = {
  electronics: '📱',
  fashion: '👕',
  'home & living': '🏠',
  home: '🏠',
  beauty: '💄',
  sports: '⚽',
  toys: '🎮',
  groceries: '🛒',
  automotive: '🚗',
  books: '📚',
  default: '🛍️'
};

const Hero = () => {
  const { products = [], categories: availableCategories = [], currency = '৳', backendUrl } = useContext(ShopContext);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [adminBanners, setAdminBanners] = useState([]);
  const [adminPromotions, setAdminPromotions] = useState([]);

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Default fallback slides
  const fallbackBanners = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200",
      mobileImage: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600",
      title: "Big Fashion Sale",
      subtitle: "Up to 70% off",
      description: "On top international brands",
      bgColor: "from-pink-500 to-rose-500",
      textColor: "text-white",
      buttonText: "Shop Now",
      link: "/category/fashion"
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200",
      mobileImage: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600",
      title: "Electronics Mega Deals",
      subtitle: "Flash Sale",
      description: "Save big on smartphones, laptops & more",
      bgColor: "from-blue-500 to-indigo-500",
      textColor: "text-white",
      buttonText: "View Deals",
      link: "/category/electronics"
    }
  ];

  const bannerSlides = useMemo(() => {
    if (!adminBanners.length) return fallbackBanners;

    return adminBanners.map((item) => ({
      id: item._id,
      image: item.imageUrl,
      mobileImage: item.mobileImageUrl || item.imageUrl,
      title: item.title,
      subtitle: item.subtitle,
      description: item.description,
      bgColor: item.bgColor || 'from-orange-500 to-rose-500',
      textColor: item.textColor || 'text-white',
      buttonText: item.buttonText || 'Shop Now',
      link: item.link || '/collections'
    }));
  }, [adminBanners]);

  useEffect(() => {
    const fetchPromotionsAndBanners = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/promotions/public`);
        if (res.data.success) {
          setAdminBanners(res.data.banners || []);
          setAdminPromotions(res.data.promotions || []);
        }
      } catch (error) {
        // Fallback data is already available, so keep this silent
      }
    };

    fetchPromotionsAndBanners();
  }, [backendUrl]);


  const categories = useMemo(() => {
    if (!products.length && !availableCategories.length) {
      return [
        { name: 'Electronics', icon: '📱', count: '0 items', color: 'bg-blue-500' },
        { name: 'Fashion', icon: '👕', count: '0 items', color: 'bg-pink-500' },
        { name: 'Home & Living', icon: '🏠', count: '0 items', color: 'bg-emerald-500' },
        { name: 'Beauty', icon: '💄', count: '0 items', color: 'bg-purple-500' }
      ];
    }

    const productCountByCategory = products.reduce((acc, product) => {
      if (!product?.category) return acc;
      acc[product.category] = (acc[product.category] || 0) + 1;
      return acc;
    }, {});

    const sourceCategories = availableCategories.length
      ? availableCategories.map((item) => item?.name).filter(Boolean)
      : Object.keys(productCountByCategory);

    return sourceCategories
      .map((name, index) => {
        const count = productCountByCategory[name] || 0;
        const key = name.toLowerCase();
        return {
          name,
          icon: CATEGORY_ICON_MAP[key] || CATEGORY_ICON_MAP.default,
          count: `${count} item${count === 1 ? '' : 's'}`,
          color: index % 2 === 0 ? 'bg-blue-500' : 'bg-pink-500'
        };
      })
      .sort((a, b) => parseInt(b.count, 10) - parseInt(a.count, 10))
      .slice(0, 8);
  }, [availableCategories, products]);

  const flashSaleProducts = useMemo(() => {
    return products
      .filter((product) => {
        const originalPrice = Number(product?.price) || 0;
        const finalPrice = Number(product?.finalPrice) || Number(product?.discountPrice) || originalPrice;
        const hasDiscountPrice = Number(product?.discountPrice) > 0 && Number(product?.discountPrice) < originalPrice;
        const hasDiscountPercentage = Number(product?.discountPercentage) > 0;
        return hasDiscountPrice || hasDiscountPercentage || finalPrice < originalPrice;
      })
      .map((product) => {
        const originalPrice = Number(product.price) || 0;
        const finalPrice = Number(product.finalPrice) || Number(product.discountPrice) || originalPrice;
        const discountFromPercent = Number(product.discountPercentage) || 0;
        const discountCalculated = originalPrice > finalPrice
          ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
          : 0;

        return {
          id: product._id,
          name: product.name,
          price: finalPrice,
          originalPrice,
          discount: discountFromPercent || discountCalculated,
          image: product?.images?.[0] || 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=200',
          sold: Number(product.soldCount) || 0
        };
      })
      .filter((product) => product.discount > 0)
      .sort((a, b) => b.discount - a.discount);
  }, [products]);

  const specialOfferProducts = useMemo(() => {
    if (adminPromotions.length) {
      return adminPromotions.slice(0, 2).map((promo) => ({
        id: promo._id,
        name: promo.title,
        price: promo.discountText || promo.subtitle || 'Special offer',
        originalPrice: promo.description || '',
        discount: promo.promoCode || '',
        link: promo.link || '/collections'
      }));
    }

    return flashSaleProducts.filter((product) => product.discount > 0).slice(0, 2);
  }, [adminPromotions, flashSaleProducts]);

  // Auto slide

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getCategoryLink = (categoryName) => `/category/${encodeURIComponent(categoryName.toLowerCase())}`;

  const nextSlide = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
      setIsTransitioning(false);
    }, 300);
  }, [bannerSlides.length]);

  const prevSlide = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentSlide((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length);
      setIsTransitioning(false);
    }, 300);
  }, [bannerSlides.length]);


  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const formatNumber = (num) => {
    return num.toString().padStart(2, '0');
  };

  // Theme styles - FORCED LIGHT MODE
  const themeStyles = {
    bg: 'bg-white',
    card: 'bg-white',
    text: {
      primary: 'text-gray-900',
      secondary: 'text-gray-600',
      accent: 'text-orange-600',
      muted: 'text-gray-500'
    },
    border: 'border-gray-200',
    hover: 'hover:bg-orange-50',
    categoryBg: 'bg-orange-50'
  };

  return (
    <div className={`w-full ${themeStyles.bg} transition-colors duration-300`}>
      {/* Main Hero Container - Daraz Layout */}
      <div className="px-3 py-3 mx-auto sm:px-4 sm:py-4 max-w-7xl">
        {/* Top Row - Responsive Layout */}
        <div className="flex flex-col gap-3 lg:flex-row sm:gap-4">
          {/* Mobile Category Menu Button */}
          <div className="flex items-center justify-between lg:hidden">
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${themeStyles.border} ${themeStyles.hover}`}
            >
              <IoMenu className="w-5 h-5" />
              <span className={`text-sm font-medium ${themeStyles.text.primary}`}>Categories</span>
            </button>
            <div className="flex gap-2">
              <span className={`text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-600`}>
                {categories.length} Categories
              </span>
            </div>
          </div>

          {/* Mobile Categories Dropdown */}
          <AnimatePresence>
            {showMobileMenu && (
              <Motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden lg:hidden"
              >
                <div className={`grid grid-cols-2 gap-2 p-4 mb-3 rounded-lg border ${themeStyles.border} ${themeStyles.card}`}>
                  {categories.map((cat, index) => (
                    <Link
                      key={index}
                      to={getCategoryLink(cat.name)}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-orange-50"
                      onClick={() => setShowMobileMenu(false)}
                    >
                      <span className="text-xl">{cat.icon}</span>
                      <div>
                        <span className={`text-sm font-medium block ${themeStyles.text.primary}`}>{cat.name}</span>
                        <span className={`text-xs ${themeStyles.text.secondary}`}>{cat.count}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </Motion.div>
            )}
          </AnimatePresence>

          {/* Categories Sidebar - Desktop Only */}
          <div className={`hidden lg:block lg:w-64 xl:w-72 ${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border}`}>
            <div className="p-3">
              <h3 className={`font-semibold mb-2 px-3 ${themeStyles.text.primary}`}>Shop by Category</h3>
              {categories.map((cat, index) => (
                <Link
                  key={index}
                  to={getCategoryLink(cat.name)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg ${themeStyles.hover} group transition-all`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{cat.icon}</span>
                    <span className={`text-sm ${themeStyles.text.primary} group-hover:text-orange-600`}>
                      {cat.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs ${themeStyles.text.secondary}`}>{cat.count}</span>
                    <IoChevronForward className={`w-4 h-4 ${themeStyles.text.secondary} group-hover:text-orange-600`} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Main Banner Carousel - Responsive */}
          <div className="relative flex-1 overflow-hidden rounded-lg shadow-lg sm:rounded-xl">
            <div className="relative h-[200px] sm:h-[280px] md:h-[350px] lg:h-[400px] xl:h-[450px]">
              {bannerSlides.map((slide, index) => (
                <Motion.div
                  key={slide.id}
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: index === currentSlide ? 1 : 0,
                    x: index === currentSlide ? 0 : '100%'
                  }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0"
                >
                  {/* Background Image with Gradient Overlay */}
                  <div className="absolute inset-0">
                    <img
                      src={isMobile ? slide.mobileImage : slide.image}
                      alt={slide.title}
                      className="object-cover w-full h-full"
                      loading={index === 0 ? 'eager' : 'lazy'}
                    />
                    <div className={`absolute inset-0 bg-gradient-to-r ${slide.bgColor} opacity-80 sm:opacity-90`}></div>
                  </div>

                  {/* Content - Responsive */}
                  <div className="relative flex items-center h-full px-4 sm:px-6 md:px-8 lg:px-12">
                    <div className="max-w-xl text-white">
                      <p className="mb-1 text-xs font-medium sm:text-sm md:text-base opacity-90">
                        {slide.subtitle}
                      </p>
                      <h2 className="mb-2 text-lg font-bold sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl">
                        {slide.title}
                      </h2>
                      <p className="hidden mb-4 text-sm sm:block md:text-base lg:text-lg opacity-90">
                        {slide.description}
                      </p>
                      <Link
                        to={slide.link}
                        className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-gray-900 transition-colors bg-white rounded-lg sm:gap-2 sm:px-6 sm:py-3 sm:text-sm hover:bg-gray-100"
                      >
                        {slide.buttonText}
                        <BsArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                      </Link>
                    </div>
                  </div>
                </Motion.div>
              ))}

              {/* Navigation Arrows - Hidden on mobile */}
              <button
                onClick={prevSlide}
                disabled={isTransitioning}
                className={`absolute z-10 items-center justify-center hidden w-8 h-8 transition-colors -translate-y-1/2 rounded-full shadow-lg sm:flex left-2 sm:left-4 top-1/2 bg-white/90 hover:bg-white ${isTransitioning ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <IoChevronBack className="w-4 h-4 text-gray-700 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={nextSlide}
                disabled={isTransitioning}
                className={`absolute z-10 items-center justify-center hidden w-8 h-8 transition-colors -translate-y-1/2 rounded-full shadow-lg sm:flex right-2 sm:right-4 top-1/2 bg-white/90 hover:bg-white ${isTransitioning ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <IoChevronForward className="w-4 h-4 text-gray-700 sm:w-5 sm:h-5" />
              </button>

              {/* Indicators - Responsive */}
              <div className="absolute z-10 flex gap-1.5 sm:gap-2 -translate-x-1/2 bottom-2 sm:bottom-4 left-1/2">
                {bannerSlides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`transition-all duration-300 rounded-full ${index === currentSlide
                      ? 'w-4 sm:w-8 h-1.5 sm:h-2 bg-white'
                      : 'w-1.5 sm:w-2 h-1.5 sm:h-2 bg-white/50 hover:bg-white/80'
                      }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Side Promo Cards - Desktop Only */}
          <div className="hidden space-y-4 xl:block xl:w-80">
            {flashSaleProducts.length > 0 && (
              <div className={`${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-4`}>
                <div className="flex items-center gap-2 mb-3">
                  <IoFlash className="w-5 h-5 text-orange-500" />
                  <h3 className={`font-semibold ${themeStyles.text.primary}`}>Flash Sale</h3>
                </div>
                <div className="space-y-3">
                  {flashSaleProducts.slice(0, 2).map(product => (
                    <Link
                      key={product.id}
                      to={`/products/${product.id}`}
                      className={`flex gap-3 p-2 transition-colors rounded-lg ${themeStyles.hover}`}
                    >
                      <div className="flex-shrink-0 w-16 h-16 overflow-hidden bg-gray-200 rounded-lg">
                        <img src={product.image} alt={product.name} className="object-cover w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className={`text-sm font-medium line-clamp-2 ${themeStyles.text.primary}`}>
                          {product.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-bold text-orange-600">{currency}{product.price}</span>
                          <span className={`text-xs line-through ${themeStyles.text.secondary}`}>
                            {currency}{product.originalPrice}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <div className="flex-1 h-1 overflow-hidden bg-gray-200 rounded-full">
                            <div
                              className="h-full bg-orange-500 rounded-full"
                              style={{ width: `${Math.min((product.sold / 1000) * 100, 100)}%` }}
                            ></div>
                          </div>
                          <span className={`text-xs ${themeStyles.text.secondary}`}>{product.sold} sold</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className={`${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-4`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <MdLocalOffer className="w-5 h-5 text-orange-500" />
                  <h3 className={`font-semibold ${themeStyles.text.primary}`}>Special Offers</h3>
                </div>
                <span className="text-xs font-medium text-orange-600">View All</span>
              </div>
              <div className="space-y-2">
                {specialOfferProducts.length ? specialOfferProducts.map((offer, index) => (
                  <Link
                    key={offer.id}
                    to={offer.link || `/products/${offer.id}`}
                    className={`block p-3 rounded-lg ${index === 0 ? 'bg-gradient-to-r from-purple-50 to-pink-50' : 'bg-gradient-to-r from-blue-50 to-cyan-50'}`}
                  >
                    <p className={`text-sm font-medium ${index === 0 ? 'text-purple-600' : 'text-blue-600'}`}>{offer.name}</p>
                    <p className={`text-xs mt-1 ${themeStyles.text.secondary}`}>
                      {offer.link ? `${offer.price}${offer.discount ? ` · Code: ${offer.discount}` : ''}` : `Save ${offer.discount}% · ${currency}${offer.price}`}
                    </p>
                  </Link>
                )) : (
                  <div className="p-3 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                    <p className="text-sm font-medium text-purple-600">Special Offers</p>
                    <p className={`text-xs mt-1 ${themeStyles.text.secondary}`}>Admin & seller discounts will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Flash Sale Section - Responsive */}
        {flashSaleProducts.length > 0 && (
          <div className={`mt-4 sm:mt-6 ${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-3 sm:p-4`}>
            <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <IoFlash className="w-5 h-5 text-orange-500 sm:w-6 sm:h-6" />
                  <h2 className={`text-lg font-bold sm:text-xl ${themeStyles.text.primary}`}>Flash Sale</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>Ends in</span>
                  <div className="flex gap-1">
                    <div className="px-1.5 py-1 font-mono text-xs text-white bg-gray-800 rounded sm:px-2 sm:py-1 sm:text-sm">
                      {formatNumber(timeLeft.hours)}
                    </div>
                    <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>:</span>
                    <div className="px-1.5 py-1 font-mono text-xs text-white bg-gray-800 rounded sm:px-2 sm:py-1 sm:text-sm">
                      {formatNumber(timeLeft.minutes)}
                    </div>
                    <span className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>:</span>
                    <div className="px-1.5 py-1 font-mono text-xs text-white bg-gray-800 rounded sm:px-2 sm:py-1 sm:text-sm">
                      {formatNumber(timeLeft.seconds)}
                    </div>
                  </div>
                </div>
              </div>
              <Link to="/flash-sales" className="flex items-center gap-1 text-xs font-medium text-orange-600 sm:text-sm hover:text-orange-700">
                View All <IoChevronForward className="w-3 h-3 sm:w-4 sm:h-4" />
              </Link>
            </div>

            {/* Flash Sale Products Grid - Responsive */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {flashSaleProducts.slice(0, isMobile ? 4 : 6).map(product => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="group"
                >
                  <div className="relative">
                    <div className="absolute z-10 px-1.5 py-0.5 text-[10px] font-bold text-white bg-red-500 rounded sm:px-2 sm:py-1 sm:text-xs top-2 left-2">
                      -{product.discount}%
                    </div>
                    <div className="mb-2 overflow-hidden bg-gray-200 rounded-lg aspect-square">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <h3 className={`text-xs font-medium line-clamp-2 mb-1 sm:text-sm ${themeStyles.text.primary}`}>
                      {product.name}
                    </h3>
                    <div className="flex items-baseline gap-1 mb-1 sm:gap-2">
                      <span className="text-xs font-bold text-orange-600 sm:text-sm">{currency}{product.price}</span>
                      <span className={`text-[10px] line-through sm:text-xs ${themeStyles.text.secondary}`}>
                        {currency}{product.originalPrice}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="flex-1 h-1 overflow-hidden bg-gray-200 rounded-full">
                        <div
                          className="h-full bg-orange-500 rounded-full"
                          style={{ width: `${Math.min((product.sold / 1000) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <span className={`text-[10px] ${themeStyles.text.secondary}`}>{product.sold} sold</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Category Grid - Desktop */}
        <div className={`hidden mt-6 lg:block ${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-4`}>
          <h2 className={`text-xl font-bold mb-4 ${themeStyles.text.primary}`}>Shop by Category</h2>
          <div className="grid grid-cols-4 gap-4 xl:grid-cols-8">
            {categories.map((cat, index) => (
              <Link
                key={index}
                to={getCategoryLink(cat.name)}
                className="text-center group"
              >
                <div className={`w-16 h-16 mx-auto rounded-full ${themeStyles.categoryBg} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                  <span className="text-3xl">{cat.icon}</span>
                </div>
                <span className={`text-sm font-medium block ${themeStyles.text.primary}`}>{cat.name}</span>
                <span className={`text-xs ${themeStyles.text.secondary}`}>{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Service Features - Responsive Grid */}
        <div className="grid grid-cols-2 gap-2 mt-4 sm:gap-3 md:grid-cols-4 sm:mt-6">
          <div className={`${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-2 sm:p-4 flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-center sm:gap-3`}>
            <BsTruck className="w-6 h-6 mb-1 text-orange-500 sm:w-8 sm:h-8 sm:mb-0" />
            <div>
              <h4 className={`text-xs font-semibold sm:text-sm ${themeStyles.text.primary}`}>Free Shipping</h4>
              <p className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>On orders above ₹499</p>
            </div>
          </div>
          <div className={`${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-2 sm:p-4 flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-center sm:gap-3`}>
            <BsShieldCheck className="w-6 h-6 mb-1 text-orange-500 sm:w-8 sm:h-8 sm:mb-0" />
            <div>
              <h4 className={`text-xs font-semibold sm:text-sm ${themeStyles.text.primary}`}>100% Authentic</h4>
              <p className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>Genuine products</p>
            </div>
          </div>
          <div className={`${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-2 sm:p-4 flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-center sm:gap-3`}>
            <IoRocketOutline className="w-6 h-6 mb-1 text-orange-500 sm:w-8 sm:h-8 sm:mb-0" />
            <div>
              <h4 className={`text-xs font-semibold sm:text-sm ${themeStyles.text.primary}`}>Fast Delivery</h4>
              <p className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>Within 3-5 days</p>
            </div>
          </div>
          <div className={`${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-2 sm:p-4 flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-center sm:gap-3`}>
            <BsPercent className="w-6 h-6 mb-1 text-orange-500 sm:w-8 sm:h-8 sm:mb-0" />
            <div>
              <h4 className={`text-xs font-semibold sm:text-sm ${themeStyles.text.primary}`}>Best Prices</h4>
              <p className={`text-[10px] sm:text-xs ${themeStyles.text.secondary}`}>Price match guarantee</p>
            </div>
          </div>
        </div>

        {/* Mobile Categories Row - Horizontal Scroll */}
        <div className="mt-4 overflow-x-auto lg:hidden">
          <div className="flex gap-4 pb-2">
            {categories.map((cat, index) => (
              <Link
                key={index}
                to={getCategoryLink(cat.name)}
                className="flex-shrink-0 text-center"
              >
                <div className={`flex items-center justify-center w-14 h-14 mb-1 ${themeStyles.categoryBg} rounded-full`}>
                  <span className="text-2xl">{cat.icon}</span>
                </div>
                <span className={`text-xs font-medium ${themeStyles.text.primary}`}>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile Promo Cards - Hidden on desktop */}
        <div className="grid grid-cols-2 gap-2 mt-4 xl:hidden">
          {flashSaleProducts.length > 0 && (
            <div className={`${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-3`}>
              <div className="flex items-center gap-2 mb-2">
                <IoFlash className="w-4 h-4 text-orange-500" />
                <h3 className={`text-sm font-semibold ${themeStyles.text.primary}`}>Flash Sale</h3>
              </div>
              <div className="space-y-2">
                {flashSaleProducts.slice(0, 1).map(product => (
                  <Link key={product.id} to={`/products/${product.id}`} className="flex gap-2">
                    <div className="flex-shrink-0 w-12 h-12 bg-gray-200 rounded-lg">
                      <img src={product.image} alt={product.name} className="object-cover w-full h-full rounded-lg" />
                    </div>
                    <div>
                      <h4 className={`text-xs font-medium line-clamp-2 ${themeStyles.text.primary}`}>{product.name}</h4>
                      <span className="text-xs font-bold text-orange-600">{currency}{product.price}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          <div className={`${themeStyles.card} rounded-lg shadow-sm border ${themeStyles.border} p-3`}>
            <div className="flex items-center gap-2 mb-2">
              <MdLocalOffer className="w-4 h-4 text-orange-500" />
              <h3 className={`text-sm font-semibold ${themeStyles.text.primary}`}>Special Offers</h3>
            </div>
            {specialOfferProducts.length ? (
              <div className="space-y-2">
                {specialOfferProducts.map((offer) => (
                  <Link key={offer.id} to={offer.link || `/products/${offer.id}`} className="block p-2 text-xs rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                    <p className="font-medium text-purple-600 line-clamp-1">{offer.name}</p>
                    <p className={`text-[10px] ${themeStyles.text.secondary}`}>Save {offer.discount}% · {currency}{offer.price}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-2 text-xs rounded-lg bg-gradient-to-r from-purple-50 to-pink-50">
                <p className="font-medium text-purple-600">No active offers</p>
                <p className={`text-[10px] ${themeStyles.text.secondary}`}>Seller and admin offers show here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;