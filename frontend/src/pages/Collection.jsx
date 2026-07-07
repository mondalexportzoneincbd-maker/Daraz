import React, { useContext, useEffect, useMemo, useState, useRef } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  ShoppingCart,
  Eye,
  Star,
  Filter,
  X,
  Grid,
  List,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Truck,
  RotateCcw,
  Shield
} from 'lucide-react';

const Collection = () => {
  const {
    products,
    search,
    addToCart,
    wishlist,
    toggleWishlist,
    setSearch,
    theme = 'light', // Add theme from context
    categories: dynamicCategories = [],
    backendUrl
  } = useContext(ShopContext);

  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [brands, setBrands] = useState([]);
  const [priceRanges, setPriceRanges] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
  const [sortType, setSortType] = useState('relevant');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedColors, setSelectedColors] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [hoveredProduct, setHoveredProduct] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { categorySlug, subCategorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const normalizeText = (value = '') => String(value).trim().toLowerCase();

  const resolveCategoryName = (value) => {
    if (!value) return '';

    const normalizedValue = normalizeText(value);
    const matchedCategory = dynamicCategories.find((item) => {
      const normalizedName = normalizeText(item.name);
      const normalizedSlug = normalizeText(item.slug);
      const normalizedId = normalizeText(item._id);

      return normalizedName === normalizedValue || normalizedSlug === normalizedValue || normalizedId === normalizedValue;
    });

    return matchedCategory?.name || String(value);
  };

  const resolveSubCategoryName = (value) => {
    if (!value) return '';
    const normalizedValue = normalizeText(value);

    for (const categoryItem of dynamicCategories) {
      const matchedSubCategory = (categoryItem.subcategories || []).find((sub) => {
        const normalizedName = normalizeText(sub.name);
        const normalizedSlug = normalizeText(sub.slug);
        const normalizedId = normalizeText(sub._id);

        return normalizedName === normalizedValue || normalizedSlug === normalizedValue || normalizedId === normalizedValue;
      });

      if (matchedSubCategory) return matchedSubCategory.name;
    }

    return String(value);
  };


  const availableCategories = useMemo(() => {
    if (dynamicCategories.length) {
      return dynamicCategories.map((item) => item.name);
    }
    return Array.from(new Set(products.map((item) => item.category).filter(Boolean)));
  }, [dynamicCategories, products]);

  const availableSubCategories = useMemo(() => {
    if (category.length === 1 && dynamicCategories.length) {
      const selected = dynamicCategories.find(
        (item) => item.name.toLowerCase() === category[0].toLowerCase()
      );
      if (selected) return selected.subcategories.map((sub) => sub.name);
    }

    return Array.from(new Set(products.map((item) => item.subCategory).filter(Boolean)));
  }, [category, dynamicCategories, products]);

  useEffect(() => {
    if (!dynamicCategories.length || !categorySlug) return;

    const selectedCategory = dynamicCategories.find((item) => item.slug === categorySlug);
    if (selectedCategory) {
      setCategory([selectedCategory.name]);

      if (subCategorySlug) {
        const selectedSub = selectedCategory.subcategories.find((sub) => sub.slug === subCategorySlug);
        if (selectedSub) {
          setSubCategory([selectedSub.name]);
        }
      }
    }
  }, [categorySlug, subCategorySlug, dynamicCategories]);

  // Theme styles object matching navbar
  const themeStyles = {
    dark: {
      bg: 'bg-black',
      surface: 'bg-gray-900',
      card: 'bg-gray-800/50',
      border: 'border-gray-900',
      text: {
        primary: 'text-gray-300',
        secondary: 'text-gray-400',
        muted: 'text-gray-500',
        inverse: 'text-gray-900'
      },
      button: {
        primary: 'bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white',
        secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-300',
        selected: 'bg-gradient-to-r from-amber-600 to-orange-500 text-white border-amber-700'
      },
      input: 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500 focus:ring-amber-500 focus:border-amber-500',
      icon: 'text-gray-400',
      badge: {
        success: 'bg-green-900/30 border-green-800 text-green-300',
        error: 'bg-red-900/30 border-red-800 text-red-300',
        warning: 'bg-amber-900/30 border-amber-800 text-amber-300',
        info: 'bg-gray-800 border-gray-700 text-gray-300'
      }
    },
    light: {
      bg: 'bg-white',
      surface: 'bg-white',
      card: 'bg-white',
      border: 'border-gray-200',
      text: {
        primary: 'text-gray-900',
        secondary: 'text-gray-600',
        muted: 'text-gray-500',
        inverse: 'text-white'
      },
      button: {
        primary: 'bg-gray-900 hover:bg-gray-800 text-white',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
        selected: 'bg-gray-900 text-white border-gray-900'
      },
      input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-gray-400 focus:border-gray-400',
      icon: 'text-gray-500',
      badge: {
        success: 'bg-green-50 border-green-200 text-green-700',
        error: 'bg-red-50 border-red-200 text-red-700',
        warning: 'bg-amber-50 border-amber-200 text-amber-700',
        info: 'bg-gray-100 border-gray-200 text-gray-700'
      }
    }
  };

  // Get current theme styles
  const currentTheme = themeStyles[theme];


  const trackSponsoredClick = async (productId) => {
    try {
      await fetch(`${backendUrl}/api/sponsored-ads/click`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
    } catch (_error) {
      // silent by design
    }
  };

  // Stock status helper functions with theme support
  const getStockStatus = (product) => {
    const stock = product.stock || 0;
    if (stock === 0) return "out-of-stock";
    if (stock <= 10) return "low-stock";
    return "in-stock";
  };

  const getStockStatusText = (product) => {
    const stock = product.stock || 0;
    if (stock === 0) return "Out of Stock";
    if (stock <= 10) return `Only ${stock} left`;
    return "In Stock";
  };

  const getProductPricing = (product) => {
    const currentPrice = Number(product?.price);
    const oldPrice = Number(product?.oldPrice);
    const finalPrice = Number(product?.finalPrice);
    const discountPrice = Number(product?.discountPrice);
    const discountPercentage = Number(product?.discountPercentage);

    const hasLegacyDiscount = Number.isFinite(oldPrice) && oldPrice > 0 && Number.isFinite(currentPrice) && currentPrice > 0 && currentPrice < oldPrice;

    if (hasLegacyDiscount) {
      return {
        basePrice: oldPrice,
        effectivePrice: currentPrice,
      };
    }

    const basePrice = Number.isFinite(currentPrice) && currentPrice > 0 ? currentPrice : 0;
    let effectivePrice = basePrice;

    if (Number.isFinite(finalPrice) && finalPrice > 0 && finalPrice < basePrice) {
      effectivePrice = finalPrice;
    } else if (product?.discountType === 'price' && Number.isFinite(discountPrice) && discountPrice > 0 && discountPrice < basePrice) {
      effectivePrice = discountPrice;
    } else if (product?.discountType === 'percentage' && Number.isFinite(discountPercentage) && discountPercentage > 0 && discountPercentage < 100) {
      effectivePrice = Number((basePrice - (basePrice * discountPercentage) / 100).toFixed(2));
    }

    return {
      basePrice,
      effectivePrice,
    };
  };

  const getDiscountPercent = (product) => {
    const { basePrice, effectivePrice } = getProductPricing(product);
    if (!Number.isFinite(basePrice) || !Number.isFinite(effectivePrice) || basePrice <= 0 || effectivePrice >= basePrice) {
      return 0;
    }

    return Math.round(((basePrice - effectivePrice) / basePrice) * 100);
  };

  const getStockStatusColor = (product) => {
    const status = getStockStatus(product);
    switch (status) {
      case "in-stock":
        return theme === 'dark'
          ? "text-green-300 bg-green-900/30 border-green-800"
          : "text-green-700 bg-green-50 border-green-200";
      case "low-stock":
        return theme === 'dark'
          ? "text-amber-300 bg-amber-900/30 border-amber-800"
          : "text-amber-700 bg-amber-50 border-amber-200";
      case "out-of-stock":
        return theme === 'dark'
          ? "text-red-300 bg-red-900/30 border-red-800"
          : "text-red-700 bg-red-50 border-red-200";
      default:
        return theme === 'dark'
          ? "text-gray-400 bg-gray-800 border-gray-700"
          : "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getStockStatusIcon = (product) => {
    const status = getStockStatus(product);
    switch (status) {
      case "in-stock":
        return <CheckCircle size={14} className={theme === 'dark' ? "text-green-400" : "text-green-500"} />;
      case "low-stock":
        return <AlertTriangle size={14} className={theme === 'dark' ? "text-amber-400" : "text-amber-500"} />;
      case "out-of-stock":
        return <XCircle size={14} className={theme === 'dark' ? "text-red-400" : "text-red-500"} />;
      default:
        return null;
    }
  };

  // Smooth transition classes
  const transitionClasses = "transition-all duration-300 ease-in-out";

  // Extract unique options from products
  const sizeOptions = useMemo(
    () => Array.from(new Set(products.flatMap(p => p.sizes || []))).sort(),
    [products]
  );

  const colorOptions = useMemo(
    () => Array.from(new Set(products.flatMap(p => p.colors || []))),
    [products]
  );

  const brandOptions = useMemo(
    () => Array.from(new Set(products.map(p => p.brand).filter(b => b))).sort(),
    [products]
  );

  // Stock summary with theme support
  const stockSummary = useMemo(() => [
    {
      status: "in-stock",
      label: "In Stock",
      count: products.filter(p => getStockStatus(p) === "in-stock").length,
      color: theme === 'dark' ? "border-green-800 bg-green-900/30 text-green-300" : "border-green-200 bg-green-50 text-green-700"
    },
    {
      status: "low-stock",
      label: "Low Stock",
      count: products.filter(p => getStockStatus(p) === "low-stock").length,
      color: theme === 'dark' ? "border-amber-800 bg-amber-900/30 text-amber-300" : "border-amber-200 bg-amber-50 text-amber-700"
    },
    {
      status: "out-of-stock",
      label: "Out of Stock",
      count: products.filter(p => getStockStatus(p) === "out-of-stock").length,
      color: theme === 'dark' ? "border-red-800 bg-red-900/30 text-red-300" : "border-red-200 bg-red-50 text-red-700"
    },
    {
      status: "total",
      label: "Total Products",
      count: products.length,
      color: theme === 'dark' ? "border-gray-700 bg-gray-800 text-gray-300" : "border-gray-200 bg-gray-50 text-gray-700"
    }
  ], [products, theme]);

  // Toggle checkbox values in state arrays
  const toggleCheckbox = (value, stateSetter, stateArray) => {
    if (stateArray.includes(value)) {
      stateSetter(stateArray.filter(item => item !== value));
    } else {
      stateSetter([...stateArray, value]);
    }
  };

  // Apply all filters to products
  const applyFilter = () => {
    let productsCopy = products.slice();

    if (search?.trim()) {
      const normalizedSearch = normalizeText(search);
      productsCopy = productsCopy.filter((item) => {
        const searchableValues = [
          item.name,
          item.description,
          item.brand,
          item.category,
          item.categoryName,
          item.subCategory,
          item.subcategory,
          item.subCategoryName,
          item.tags,
          item.material,
          item.sku,
          item.gender,
          item.occasion,
          item.colors,
          item.sizes
        ]
          .flatMap((value) => (Array.isArray(value) ? value : [value]))
          .filter(Boolean)
          .map((value) => normalizeText(value));

        return searchableValues.some((value) => value.includes(normalizedSearch));
      });
    }

    if (category.length > 0) {
      const normalizedSelectedCategories = category.map(normalizeText);
      productsCopy = productsCopy.filter((item) => {
        const productCategoryCandidates = [
          item.category,
          item.categoryName,
          item.categorySlug,
          resolveCategoryName(item.category)
        ].filter(Boolean).map(normalizeText);

        return productCategoryCandidates.some((candidate) => normalizedSelectedCategories.includes(candidate));
      });
    }

    if (subCategory.length > 0) {
      const normalizedSelectedSubCategories = subCategory.map(normalizeText);
      productsCopy = productsCopy.filter((item) => {
        const productSubCategoryCandidates = [
          item.subCategory,
          item.subcategory,
          item.subCategoryName,
          item.subCategorySlug,
          resolveSubCategoryName(item.subCategory),
          resolveSubCategoryName(item.subcategory)
        ].filter(Boolean).map(normalizeText);

        return productSubCategoryCandidates.some((candidate) => normalizedSelectedSubCategories.includes(candidate));
      });
    }

    if (availability.length > 0) {
      productsCopy = productsCopy.filter(item => {
        const stockStatus = getStockStatus(item);
        return availability.includes(stockStatus === 'out-of-stock' ? 'Out of Stock' : 'In Stock');
      });
    }

    if (brands.length > 0) {
      productsCopy = productsCopy.filter(item => brands.includes(item.brand));
    }

    if (sizes.length > 0) {
      productsCopy = productsCopy.filter(
        item => Array.isArray(item.sizes) && item.sizes.some(s => sizes.includes(s))
      );
    }

    if (colors.length > 0) {
      productsCopy = productsCopy.filter(
        item => Array.isArray(item.colors) && item.colors.some(c => colors.includes(c))
      );
    }

    if (priceRanges.length > 0) {
      productsCopy = productsCopy.filter(item =>
        priceRanges.some(range => {
          if (range === '0-999') return item.price <= 999;
          if (range === '1000-2999') return item.price >= 1000 && item.price <= 2999;
          if (range === '3000-4999') return item.price >= 3000 && item.price <= 4999;
          if (range === '5000+') return item.price >= 5000;
          return true;
        })
      );
    }

    setFilterProducts(productsCopy);
  };

  // Sort products based on selected option
  const sortProduct = () => {
    let fpCopy = [...filterProducts];

    switch (sortType) {
      case 'low-high':
        setFilterProducts(fpCopy.sort((a, b) => a.price - b.price));
        break;
      case 'high-low':
        setFilterProducts(fpCopy.sort((a, b) => b.price - a.price));
        break;
      case 'newest':
        setFilterProducts(fpCopy.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)));
        break;
      case 'rating':
        setFilterProducts(fpCopy.sort((a, b) => (b.rating || 0) - (a.rating || 0)));
        break;
      case 'stock-high':
        setFilterProducts(fpCopy.sort((a, b) => (b.stock || 0) - (a.stock || 0)));
        break;
      case 'stock-low':
        setFilterProducts(fpCopy.sort((a, b) => (a.stock || 0) - (b.stock || 0)));
        break;
      default:
        setFilterProducts(fpCopy.sort((a, b) => {
          const aFeatured = Number(Boolean(a?.sponsoredAd?.isFeatured));
          const bFeatured = Number(Boolean(b?.sponsoredAd?.isFeatured));
          if (aFeatured !== bFeatured) return bFeatured - aFeatured;
          const aSponsored = Number(Boolean(a?.sponsoredAd?.isSponsored));
          const bSponsored = Number(Boolean(b?.sponsoredAd?.isSponsored));
          if (aSponsored !== bSponsored) return bSponsored - aSponsored;
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }));
    }
  };

  // Clear all filters
  const clearAllFilters = () => {
    setCategory([]);
    setSubCategory([]);
    setAvailability([]);
    setBrands([]);
    setPriceRanges([]);
    setSizes([]);
    setColors([]);
    setSearch('');
    setSelectedColors([]);
    toast.success('Filters cleared');
  };

  const searchSyncTimeoutRef = useRef(null);

  // Initialize search from URL query
  useEffect(() => {
    const querySearch = new URLSearchParams(location.search).get('search') || '';
    setSearch((currentSearch) => (querySearch !== currentSearch ? querySearch : currentSearch));
  }, [location.search, setSearch]);

  // Keep URL query in sync with search input (debounced to avoid UI flicker while typing/backspacing)
  useEffect(() => {
    if (searchSyncTimeoutRef.current) {
      clearTimeout(searchSyncTimeoutRef.current);
    }

    searchSyncTimeoutRef.current = setTimeout(() => {
      const trimmedSearch = search.trim();
      const currentSearch = searchParams.get('search') || '';

      if (trimmedSearch === currentSearch) return;

      const nextParams = new URLSearchParams(searchParams);
      if (trimmedSearch) {
        nextParams.set('search', trimmedSearch);
      } else {
        nextParams.delete('search');
      }

      setSearchParams(nextParams, { replace: true });
    }, 150);

    return () => {
      if (searchSyncTimeoutRef.current) {
        clearTimeout(searchSyncTimeoutRef.current);
      }
    };
  }, [search, searchParams, setSearchParams]);

  // Apply filters when dependencies change
  useEffect(() => {
    applyFilter();
  }, [category, subCategory, availability, brands, priceRanges, sizes, colors, search, products]);

  // Sort products when sort type changes
  useEffect(() => {
    sortProduct();
  }, [sortType]);

  // Results count label
  const resultsLabel = useMemo(() => {
    const c = filterProducts.length;
    return c === 0 ? 'No items found' : `${c} ${c === 1 ? 'item' : 'items'}`;
  }, [filterProducts]);

  const isCollectionsPreviewPage = location.pathname === '/collections';
  const displayedProducts = useMemo(() => (
    isCollectionsPreviewPage ? filterProducts.slice(0, 10) : filterProducts
  ), [filterProducts, isCollectionsPreviewPage]);

  // Grid classes based on view mode
  const gridCols = useMemo(() => {
    if (viewMode === 'list') return 'grid-cols-1';
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4';
  }, [viewMode]);

  // Enhanced color selection
  const handleColorSelect = (color) => {
    if (selectedColors.includes(color)) {
      setSelectedColors(selectedColors.filter(c => c !== color));
      setColors(colors.filter(c => c !== color));
    } else {
      setSelectedColors([...selectedColors, color]);
      setColors([...colors, color]);
    }
  };

  // Quick add to cart function
  const onQuickAdd = (e, item) => {
    e.stopPropagation();

    if (item.stock <= 0) {
      toast.warn("Product out of stock");
      return;
    }

    const defaultSize = Array.isArray(item.sizes) && item.sizes.length > 0 ? item.sizes[0] : null;
    const defaultColor = Array.isArray(item.colors) && item.colors.length > 0 ? item.colors[0] : undefined;

    if (!defaultSize) {
      toast.warn("Please select a size");
      navigate(`/products/${item._id}`);
      return;
    }

    addToCart(item._id, defaultSize, defaultColor);
    toast.success("Added to cart!");
  };

  // Quick View Modal with theme support
  const QuickViewModal = ({ product, onClose }) => {
    if (!product) return null;

    const modalBg = theme === 'dark' ? 'bg-gray-900' : 'bg-white';
    const modalText = theme === 'dark' ? 'text-gray-300' : 'text-gray-900';
    const modalBorder = theme === 'dark' ? 'border-gray-700' : 'border-gray-200';
    const inputBg = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
    const buttonBg = theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-900 hover:bg-gray-800';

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
            className={`relative w-full max-w-4xl shadow-xl rounded-xl ${modalBg} ${modalBorder} border`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className={`absolute z-10 p-2 transition-colors top-4 right-4 hover:text-gray-600 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                }`}
            >
              <X size={20} />
            </button>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              <div className={`flex items-center justify-center p-6 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
                }`}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="object-contain w-full h-64"
                />
              </div>

              <div className="space-y-4">
                <h2 className={`text-2xl font-bold ${modalText}`}>{product.name}</h2>

                {/* Stock Status */}
                <div className="flex items-center gap-4">
                  <div className={`flex items-center gap-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                    }`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        fill={star <= (product.rating || 4) ? "currentColor" : "none"}
                        className={theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}
                      />
                    ))}
                    <span className={`ml-1 text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'
                      }`}>
                      ({product.reviews || 24})
                    </span>
                  </div>

                  <div className={`flex items-center gap-2 px-3 py-1 text-xs font-medium border rounded-full ${getStockStatusColor(product)}`}>
                    {getStockStatusIcon(product)}
                    {getStockStatusText(product)}
                  </div>
                </div>

                {(() => {
                  const { basePrice, effectivePrice } = getProductPricing(product);
                  const hasDiscount = getDiscountPercent(product) > 0;

                  return (
                    <div className="flex items-baseline gap-3">
                      <span className={`text-2xl font-bold ${modalText}`}>
                        ৳{Number(effectivePrice).toLocaleString()}
                      </span>
                      {hasDiscount && (
                        <span className={`text-lg line-through ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                          ৳{Number(basePrice).toLocaleString()}
                        </span>
                      )}
                    </div>
                  );
                })()}

                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                  {product.description || "Premium quality product with excellent craftsmanship and materials."}
                </p>

                {/* Stock Progress Bar */}
                {product.stock > 0 && (
                  <div className="pt-2">
                    <div className={`flex justify-between mb-1 text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'
                      }`}>
                      <span>Stock level</span>
                      <span>{product.stock} units available</span>
                    </div>
                    <div className={`w-full h-2 overflow-hidden rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                      }`}>
                      <div
                        className={`h-full rounded-full ${getStockStatus(product) === 'low-stock' ?
                          (theme === 'dark' ? 'bg-amber-500' : 'bg-amber-500') :
                          (theme === 'dark' ? 'bg-green-500' : 'bg-green-500')
                          }`}
                        style={{
                          width: `${Math.min(100, (product.stock / Math.max(product.stock, 50)) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => onQuickAdd({ stopPropagation: () => { } }, product)}
                    disabled={product.stock <= 0}
                    className={`flex items-center justify-center flex-1 gap-2 px-6 py-3 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed ${buttonBg}`}
                  >
                    <ShoppingCart size={18} />
                    {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                  </button>
                  <button
                    onClick={() => {
                      onClose();
                      navigate(`/products/${product._id}`);
                    }}
                    className={`px-6 py-3 border rounded-lg ${theme === 'dark'
                      ? 'border-gray-700 hover:bg-gray-800'
                      : 'border-gray-300 hover:bg-gray-50'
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

  // Render active filters as chips with theme support
  const renderActiveFilters = () => {
    const all = [
      ...category,
      ...subCategory,
      ...availability,
      ...brands,
      ...priceRanges,
      ...sizes,
      ...colors,
    ];

    if (all.length === 0) return null;

    const chipBg = theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100';
    const chipText = theme === 'dark' ? 'text-gray-300' : 'text-gray-700';
    const chipHover = theme === 'dark' ? 'hover:bg-gray-600' : 'hover:bg-gray-200';
    const clearBtnBg = theme === 'dark' ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300';

    return (
      <div className="flex flex-wrap items-center gap-2 px-4 mb-4 sm:px-0">
        <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          Active filters:
        </span>
        {all.map((f, i) => (
          <span key={i} className={`inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded-full ${chipBg} ${chipText}`}>
            {f}
            <button
              onClick={() => {
                if (category.includes(f)) setCategory(category.filter(c => c !== f));
                if (subCategory.includes(f)) setSubCategory(subCategory.filter(s => s !== f));
                if (availability.includes(f)) setAvailability(availability.filter(a => a !== f));
                if (brands.includes(f)) setBrands(brands.filter(b => b !== f));
                if (priceRanges.includes(f)) setPriceRanges(priceRanges.filter(p => p !== f));
                if (sizes.includes(f)) setSizes(sizes.filter(s => s !== f));
                if (colors.includes(f)) {
                  setColors(colors.filter(c => c !== f));
                  setSelectedColors(selectedColors.filter(c => c !== f));
                }
              }}
              className={`ml-1 transition-colors rounded-full ${chipHover}`}
            >
              ×
            </button>
          </span>
        ))}
        <button
          onClick={clearAllFilters}
          className={`inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-full ${clearBtnBg} ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            } transition-colors`}
        >
          Clear all
        </button>
      </div>
    );
  };

  return (
    <div className={`flex flex-col min-h-screen gap-6 px-3 pt-6 pb-10 mx-auto md:px-5 lg:px-8 lg:max-w-[1500px] lg:flex-row lg:gap-8 ${currentTheme.bg} ${transitionClasses}`}>
      {/* Mobile Filter Overlay */}
      <AnimatePresence>
        {showFilter && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setShowFilter(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className={`fixed top-0 left-0 z-50 h-full p-4 shadow-xl w-80 lg:hidden ${currentTheme.surface} ${currentTheme.border} border`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-lg font-semibold ${currentTheme.text.primary}`}>Filters</h2>
                <button
                  onClick={() => setShowFilter(false)}
                  className={`p-2 hover:text-gray-600 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'
                    }`}
                >
                  <X size={20} />
                </button>
              </div>
              <div className="h-full pb-20 overflow-y-auto">
                {/* Mobile filter content - same as desktop but scrollable */}
                <div className="space-y-6">
                  {/* Stock Summary */}
                  <div className={`grid grid-cols-2 gap-3 p-4 border rounded-lg ${currentTheme.border}`}>
                    {stockSummary.map((item) => (
                      <div key={item.status} className={`p-3 border rounded-lg ${item.color}`}>
                        <div className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                          {item.label}
                        </div>
                        <div className="text-lg font-bold">
                          {item.count}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Categories */}
                  <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
                    <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>
                      CATEGORIES
                    </p>
                    <div className="flex flex-col gap-2 text-sm">
                      {availableCategories.map((item) => (
                        <label key={item} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                          }`}>
                          <input
                            className={`w-4 h-4 transition-all cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                              }`}
                            type="checkbox"
                            value={item}
                            checked={category.includes(item)}
                            onChange={() => toggleCheckbox(item, setCategory, category)}
                          />
                          <span className={currentTheme.text.secondary}>{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Type */}
                  <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
                    <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>TYPE</p>
                    <div className="flex flex-col gap-2 pr-1 overflow-auto text-sm max-h-52">
                      {availableSubCategories.map((item) => (
                        <label key={item} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                          }`}>
                          <input
                            className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                              }`}
                            type="checkbox"
                            value={item}
                            checked={subCategory.includes(item)}
                            onChange={() => toggleCheckbox(item, setSubCategory, subCategory)}
                          />
                          <span className={currentTheme.text.secondary}>{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Brands */}
                  <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
                    <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>BRANDS</p>
                    <div className="flex flex-col gap-2 overflow-y-auto text-sm max-h-52">
                      {brandOptions.map((brand) => (
                        <label key={brand} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                          }`}>
                          <input
                            className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                              }`}
                            type="checkbox"
                            value={brand}
                            checked={brands.includes(brand)}
                            onChange={() => toggleCheckbox(brand, setBrands, brands)}
                          />
                          <span className={currentTheme.text.secondary}>{brand}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Size */}
                  <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
                    <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>SIZES</p>
                    <div className="flex flex-wrap gap-2 text-sm">
                      {sizeOptions.map((item) => (
                        <label key={item} className={`flex items-center gap-2 px-3 py-2 transition-all border rounded-lg cursor-pointer ${theme === 'dark'
                          ? 'border-gray-600 hover:bg-gray-700'
                          : 'border-gray-200 hover:bg-gray-50'
                          }`}>
                          <input
                            className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                              }`}
                            type="checkbox"
                            value={item}
                            checked={sizes.includes(item)}
                            onChange={() => toggleCheckbox(item, setSizes, sizes)}
                          />
                          <span className={currentTheme.text.secondary}>{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Colors */}
                  <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
                    <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>COLORS</p>
                    <div className="flex flex-wrap gap-3">
                      {colorOptions.map((c) => (
                        <button
                          key={c}
                          onClick={() => handleColorSelect(c)}
                          style={{ backgroundColor: c }}
                          className={`h-8 w-8 rounded-full border-2 transition-all ${selectedColors.includes(c)
                            ? 'ring-2 ring-offset-2 ring-gray-600'
                            : theme === 'dark' ? 'border-gray-600' : 'border-gray-300'
                            }`}
                          title={c}
                          aria-label={`Color: ${c}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Price */}
                  <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
                    <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>PRICE RANGE</p>
                    <div className="flex flex-col gap-2 text-sm">
                      {['0-999', '1000-2999', '3000-4999', '5000+'].map((item) => (
                        <label key={item} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                          }`}>
                          <input
                            className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                              }`}
                            type="checkbox"
                            value={item}
                            checked={priceRanges.includes(item)}
                            onChange={() => toggleCheckbox(item, setPriceRanges, priceRanges)}
                          />
                          <span className={currentTheme.text.secondary}>৳ {item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Availability */}
                  <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
                    <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>AVAILABILITY</p>
                    <div className="flex flex-col gap-2 text-sm">
                      {['In Stock', 'Out of Stock'].map((item) => (
                        <label key={item} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                          }`}>
                          <input
                            className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                              }`}
                            type="checkbox"
                            value={item}
                            checked={availability.includes(item)}
                            onChange={() => toggleCheckbox(item, setAvailability, availability)}
                          />
                          <span className={currentTheme.text.secondary}>{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Filters sidebar */}
      <aside className={`hidden lg:block lg:w-[300px] lg:flex-shrink-0 transition-all duration-300 ${showFilter ? 'block' : ''}`}>
        <div className="sticky space-y-6 top-20">
          <div className="flex items-center justify-between mb-2">
            <p className={`text-lg font-semibold ${currentTheme.text.primary}`}>Filters</p>
            <button
              onClick={clearAllFilters}
              className={`px-3 py-1 text-sm font-medium transition-all rounded-lg ${theme === 'dark'
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              Clear All
            </button>
          </div>

          {/* Stock Summary */}
          <div className={`grid grid-cols-2 gap-3 p-4 border rounded-lg ${currentTheme.border}`}>
            {stockSummary.map((item) => (
              <div key={item.status} className={`p-3 border rounded-lg ${item.color}`}>
                <div className={`text-xs font-medium ${currentTheme.text.secondary}`}>{item.label}</div>
                <div className="text-lg font-bold">{item.count}</div>
              </div>
            ))}
          </div>

          {/* Categories */}
          <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
            <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>CATEGORIES</p>
            <div className="flex flex-col gap-2 text-sm">
              {availableCategories.map((item) => (
                <label key={item} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                  }`}>
                  <input
                    className={`w-4 h-4 transition-all cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                      }`}
                    type="checkbox"
                    value={item}
                    checked={category.includes(item)}
                    onChange={() => toggleCheckbox(item, setCategory, category)}
                  />
                  <span className={currentTheme.text.secondary}>{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Type */}
          <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
            <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>TYPE</p>
            <div className="flex flex-col gap-2 pr-1 overflow-auto text-sm max-h-52">
              {availableSubCategories.map((item) => (
                <label key={item} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                  }`}>
                  <input
                    className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                      }`}
                    type="checkbox"
                    value={item}
                    checked={subCategory.includes(item)}
                    onChange={() => toggleCheckbox(item, setSubCategory, subCategory)}
                  />
                  <span className={currentTheme.text.secondary}>{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
            <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>BRANDS</p>
            <div className="flex flex-col gap-2 overflow-y-auto text-sm max-h-52">
              {brandOptions.map((brand) => (
                <label key={brand} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                  }`}>
                  <input
                    className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                      }`}
                    type="checkbox"
                    value={brand}
                    checked={brands.includes(brand)}
                    onChange={() => toggleCheckbox(brand, setBrands, brands)}
                  />
                  <span className={currentTheme.text.secondary}>{brand}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
            <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>SIZES</p>
            <div className="flex flex-wrap gap-2 text-sm">
              {sizeOptions.map((item) => (
                <label key={item} className={`flex items-center gap-2 px-3 py-2 transition-all border rounded-lg cursor-pointer ${theme === 'dark'
                  ? 'border-gray-600 hover:bg-gray-700'
                  : 'border-gray-200 hover:bg-gray-50'
                  }`}>
                  <input
                    className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                      }`}
                    type="checkbox"
                    value={item}
                    checked={sizes.includes(item)}
                    onChange={() => toggleCheckbox(item, setSizes, sizes)}
                  />
                  <span className={currentTheme.text.secondary}>{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
            <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>COLORS</p>
            <div className="flex flex-wrap gap-3">
              {colorOptions.map((c) => (
                <button
                  key={c}
                  onClick={() => handleColorSelect(c)}
                  style={{ backgroundColor: c }}
                  className={`h-8 w-8 rounded-full border-2 transition-all ${selectedColors.includes(c)
                    ? 'ring-2 ring-offset-2 ring-gray-600'
                    : theme === 'dark' ? 'border-gray-600' : 'border-gray-300'
                    }`}
                  title={c}
                  aria-label={`Color: ${c}`}
                />
              ))}
            </div>
          </div>

          {/* Price */}
          <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
            <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>PRICE RANGE</p>
            <div className="flex flex-col gap-2 text-sm">
              {['0-999', '1000-2999', '3000-4999', '5000+'].map((item) => (
                <label key={item} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                  }`}>
                  <input
                    className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                      }`}
                    type="checkbox"
                    value={item}
                    checked={priceRanges.includes(item)}
                    onChange={() => toggleCheckbox(item, setPriceRanges, priceRanges)}
                  />
                  <span className={currentTheme.text.secondary}>৳ {item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className={`p-4 border rounded-lg ${currentTheme.border}`}>
            <p className={`mb-3 text-sm font-semibold ${currentTheme.text.primary}`}>AVAILABILITY</p>
            <div className="flex flex-col gap-2 text-sm">
              {['In Stock', 'Out of Stock'].map((item) => (
                <label key={item} className={`flex items-center gap-3 p-2 transition-all rounded-lg cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                  }`}>
                  <input
                    className={`w-4 h-4 cursor-pointer focus:ring-gray-500 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-600'
                      }`}
                    type="checkbox"
                    value={item}
                    checked={availability.includes(item)}
                    onChange={() => toggleCheckbox(item, setAvailability, availability)}
                  />
                  <span className={currentTheme.text.secondary}>{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        {/* Toolbar */}
        <div className={`px-1 py-4 mb-4 border-b sm:px-0 ${currentTheme.border} ${theme === 'dark' ? 'bg-gray-900' : 'bg-white'
          }`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Mobile filter toggle and search */}
            <div className="flex items-center justify-between gap-3 lg:hidden">
              <button
                onClick={() => setShowFilter(!showFilter)}
                className={`flex items-center gap-2 px-4 py-2 text-sm transition-all rounded-lg ${theme === 'dark'
                  ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                <Filter size={16} />
                Filters
              </button>

              <div className="relative flex-1 min-w-0">
                <input
                  type="text"
                  placeholder="Search products…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={`w-full py-2 pl-4 pr-4 text-sm transition-all rounded-lg outline-none ${currentTheme.input}`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Title text1="ALL" text2="COLLECTIONS" />
              <span className={`text-sm lg:hidden ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                {resultsLabel}
              </span>
            </div>

            {/* Desktop search and tools */}
            <div className="flex flex-wrap items-center gap-3 lg:gap-4">
              <div className="relative hidden lg:block">
                <input
                  type="text"
                  placeholder="Search products…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={`w-64 py-2 pl-4 pr-4 text-sm transition-all rounded-lg outline-none ${currentTheme.input}`}
                />
              </div>

              <span className={`hidden text-sm lg:block ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                {resultsLabel}
              </span>

              {/* Sort */}
              <select
                onChange={(e) => setSortType(e.target.value)}
                value={sortType}
                className={`w-full sm:w-auto px-4 py-2 text-sm transition-all rounded-lg focus:outline-none ${currentTheme.input}`}
              >

                <option value="relevant">Sort: Relevant</option>
                <option value="low-high">Price: Low → High</option>
                <option value="high-low">Price: High → Low</option>
                <option value="newest">Newest First</option>
                <option value="rating">Highest Rated</option>
                <option value="stock-high">Stock: High to Low</option>
                <option value="stock-low">Stock: Low to High</option>
              </select>

              {/* View controls */}
              <div className="flex items-center gap-2">
                <div className={`inline-flex p-1 text-xs border rounded-lg ${theme === 'dark'
                  ? 'border-gray-700 bg-gray-800'
                  : 'border-gray-300 bg-gray-50'
                  }`}>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`flex items-center gap-1 rounded px-3 py-1.5 transition-all ${viewMode === 'grid'
                      ? theme === 'dark'
                        ? 'bg-gray-700 text-gray-300'
                        : 'bg-white text-gray-900 shadow-sm'
                      : theme === 'dark'
                        ? 'text-gray-400 hover:text-gray-300'
                        : 'text-gray-600 hover:text-gray-800'
                      }`}
                    title="Grid View"
                  >
                    <Grid size={14} />
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`flex items-center gap-1 rounded px-3 py-1.5 transition-all ${viewMode === 'list'
                      ? theme === 'dark'
                        ? 'bg-gray-700 text-gray-300'
                        : 'bg-white text-gray-900 shadow-sm'
                      : theme === 'dark'
                        ? 'text-gray-400 hover:text-gray-300'
                        : 'text-gray-600 hover:text-gray-800'
                      }`}
                    title="List View"
                  >
                    <List size={14} />
                    List
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active filters */}
        {renderActiveFilters()}

        {/* Results */}
        {displayedProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 py-20 text-center sm:px-0"
          >
            <div className={`flex items-center justify-center w-20 h-20 mx-auto mb-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'
              }`}>
              <span className="text-3xl">🧐</span>
            </div>
            <p className={`text-xl font-semibold ${currentTheme.text.primary}`}>
              No results found
            </p>
            <p className={`mt-2 text-sm ${currentTheme.text.secondary}`}>
              Try adjusting your search or filters to find what you're looking for.
            </p>
            <button
              onClick={clearAllFilters}
              className={`px-6 py-2.5 mt-4 text-sm font-medium text-white transition-all rounded-lg ${theme === 'dark'
                ? 'bg-gray-800 hover:bg-gray-700'
                : 'bg-gray-900 hover:bg-gray-800'
                }`}
            >
              Clear All Filters
            </button>
          </motion.div>
        ) : (
          <>
            <div className={`grid gap-4 px-4 sm:px-0 ${gridCols} ${viewMode === 'list' ? 'gap-6' : ''}`}>
              {filterProducts.map((item, index) => {
                const discountPercent = getDiscountPercent(item);
                const hasDiscount = discountPercent > 0;
                const { basePrice, effectivePrice } = getProductPricing(item);
                const isInWishlist = wishlist.includes(item._id);
                const stockStatus = getStockStatus(item);
                const stockText = getStockStatusText(item);
                const isNew = new Date(item.createdAt || 0) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

                const productBg = theme === 'dark' ? 'bg-gray-800' : 'bg-white';
                const productBorder = theme === 'dark' ? 'border-gray-700' : 'border-gray-200';
                const productHover = theme === 'dark' ? 'hover:border-gray-600' : 'hover:border-gray-300';
                const imageBg = theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50';
                const wishlistBg = theme === 'dark' ? 'bg-gray-700/90' : 'bg-white/90';
                const wishlistText = isInWishlist
                  ? (theme === 'dark' ? "text-gray-300 fill-current" : "text-gray-900 fill-current")
                  : (theme === 'dark' ? "text-gray-400" : "text-gray-600");
                const overlayBg = theme === 'dark' ? 'bg-black/40' : 'bg-black/30';

                return (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`group relative cursor-pointer overflow-hidden rounded-lg border shadow-sm transition-all hover:shadow-md ${productBg} ${productBorder} ${productHover} ${viewMode === 'list' ? 'flex flex-col sm:flex-row sm:gap-6' : ''
                      }`}
                    onMouseEnter={() => setHoveredProduct(item._id)}
                    onMouseLeave={() => setHoveredProduct(null)}
                  >
                    {/* Discount badge */}
                    {hasDiscount && (
                      <span className={`absolute z-10 px-3 py-1 text-xs font-bold rounded shadow-sm left-3 top-3 ${theme === 'dark'
                        ? 'bg-gray-700 text-gray-300'
                        : 'bg-gray-100 text-gray-700'
                        }`}>
                        {discountPercent}% OFF
                      </span>
                    )}

                    {/* New badge */}
                    {isNew && (
                      <span className={`absolute z-10 px-3 py-1 text-xs font-bold rounded shadow-sm left-3 top-3 ${hasDiscount ? 'top-12' : 'top-3'
                        } ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-900 text-white'}`}>
                        NEW
                      </span>
                    )}

                    {/* Sponsored/Featured badges */}
                    {item?.sponsoredAd?.isSponsored && (
                      <div className={`absolute left-3 z-10 px-3 py-1 text-[10px] font-bold tracking-wide text-white rounded ${item?.sponsoredAd?.isFeatured ? 'top-20 bg-amber-600' : 'top-3 bg-slate-700'}`}>
                        {item?.sponsoredAd?.isFeatured ? 'FEATURED SPONSORED' : 'SPONSORED'}
                      </div>
                    )}

                    {/* Stock badge */}
                    <div className={`absolute right-3 top-3 z-10 flex items-center gap-1 px-3 py-1 text-xs font-medium border rounded-full ${getStockStatusColor(item)}`}>
                      {getStockStatusIcon(item)}
                      {stockStatus === 'low-stock' ? 'Low Stock' : stockStatus === 'out-of-stock' ? 'Out of Stock' : ''}
                    </div>

                    {/* Wishlist button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(item._id);
                        toast.success(isInWishlist ? "Removed from wishlist" : "Added to wishlist!");
                      }}
                      className={`absolute z-10 p-2 transition-all rounded-full shadow-sm top-12 right-3 backdrop-blur-sm hover:scale-105 ${wishlistBg}`}
                      aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                    >
                      <Heart
                        size={18}
                        className={wishlistText}
                      />
                    </button>

                    {/* Product image */}
                    <div
                      className={`${viewMode === 'list' ? 'w-full sm:w-1/3' : 'w-full'} h-48 flex items-center justify-center overflow-hidden relative ${imageBg}`}
                      onClick={() => { if (item?.sponsoredAd?.isSponsored) trackSponsoredClick(item._id); navigate(`/products/${item._id}`); }}
                    >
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

                      {/* Out of Stock Overlay */}
                      {item.stock <= 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <div className="px-4 py-2 text-white bg-red-600 rounded-lg">
                            Out of Stock
                          </div>
                        </div>
                      )}

                      {/* Quick actions overlay */}
                      <AnimatePresence>
                        {hoveredProduct === item._id && item.stock > 0 && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className={`absolute inset-0 flex items-center justify-center gap-3 ${overlayBg}`}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setQuickViewProduct(item);
                              }}
                              className={`p-3 transition-transform rounded-full shadow-sm backdrop-blur-sm hover:scale-105 ${theme === 'dark' ? 'bg-gray-700/90' : 'bg-white/90'
                                }`}
                              aria-label="Quick view"
                            >
                              <Eye size={16} className={theme === 'dark' ? "text-gray-300" : "text-gray-700"} />
                            </button>
                            <button
                              onClick={(e) => onQuickAdd(e, item)}
                              className={`p-3 transition-transform rounded-full shadow-sm backdrop-blur-sm hover:scale-105 ${theme === 'dark' ? 'bg-gray-700/90' : 'bg-white/90'
                                }`}
                              aria-label="Add to cart"
                            >
                              <ShoppingCart size={16} className={theme === 'dark' ? "text-gray-300" : "text-gray-700"} />
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Product details */}
                    <div className={`p-4 ${viewMode === 'list' ? 'w-full sm:w-2/3' : ''}`}>
                      <div
                        className="mb-3 cursor-pointer"
                        onClick={() => { if (item?.sponsoredAd?.isSponsored) trackSponsoredClick(item._id); navigate(`/products/${item._id}`); }}
                      >
                        <h3 className={`font-semibold transition-colors line-clamp-2 group-hover:text-gray-700 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                          }`}>
                          {item.name}
                        </h3>
                        {item.brand && (
                          <p className={`mt-1 text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                            }`}>
                            {item.brand}
                          </p>
                        )}
                      </div>

                      {/* Stock Status */}
                      <div className="mb-2">
                        <div className={`flex items-center gap-1 px-2 py-1 text-xs font-medium border rounded-full w-fit ${getStockStatusColor(item)}`}>
                          {getStockStatusIcon(item)}
                          {stockText}
                        </div>
                      </div>

                      {/* Rating */}
                      {item.rating && (
                        <div className="flex items-center mb-3">
                          <div className={`flex ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                            }`}>
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                fill={i < Math.floor(item.rating) ? "currentColor" : "none"}
                                stroke="currentColor"
                              />
                            ))}
                          </div>
                          <span className={`ml-1 text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                            }`}>
                            ({item.rating})
                          </span>
                        </div>
                      )}

                      {/* Price */}
                      <div className="flex items-baseline gap-2 mb-4">
                        <p className={`text-lg font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'
                          }`}>
                          ৳ {Number(effectivePrice).toLocaleString()}
                        </p>
                        {hasDiscount && (
                          <s className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                            }`}>
                            ৳ {Number(basePrice).toLocaleString()}
                          </s>
                        )}
                      </div>

                      {/* Features */}
                      <div className={`flex flex-wrap items-center justify-between gap-2 mb-4 text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'
                        }`}>
                        <span className="flex items-center gap-1">
                          <Truck size={12} />
                          Free shipping
                        </span>
                        <span className="flex items-center gap-1">
                          <RotateCcw size={12} />
                          30-day returns
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-2">
                          {/* Quick view button */}
                          <button
                            className={`p-2.5 rounded-lg transition-all ${theme === 'dark'
                              ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setQuickViewProduct(item);
                            }}
                            title="Quick View"
                          >
                            <Eye size={16} />
                          </button>
                        </div>

                        {/* Add to cart button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickAdd(e, item);
                          }}
                          disabled={item.stock <= 0}
                          className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${item.stock <= 0
                            ? theme === 'dark'
                              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : theme === 'dark'
                              ? 'bg-gray-900 text-white hover:bg-gray-800'
                              : 'bg-gray-900 text-white hover:bg-gray-800'
                            }`}
                        >
                          <ShoppingCart size={16} />
                          {item.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            {isCollectionsPreviewPage && filterProducts.length > 10 && (
              <div className="px-4 mt-8 text-center sm:px-0">
                <Link
                  to="/marketplace"
                  className={`inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${theme === 'dark' ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-900 text-white hover:bg-gray-800'}`}
                >
                  View full collection ({filterProducts.length})
                </Link>
              </div>
            )}
          </>
        )}
      </main>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

export default Collection;