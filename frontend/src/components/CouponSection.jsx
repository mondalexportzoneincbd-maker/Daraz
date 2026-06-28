// components/CouponSection.js
import React, { useEffect, useState, useContext, useMemo } from 'react';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import {
    CopyIcon,
    TagIcon,
    CalendarIcon,
    DollarSignIcon,
    PercentIcon,
    UserIcon,
    SearchIcon,
    FilterIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    SparklesIcon,
    ClockIcon,
    XIcon,
    ZapIcon,
    FlameIcon,
    CheckCircleIcon,
    RefreshCwIcon,
    TrendingUpIcon,
    InfoIcon,
    ShieldIcon,
    GiftIcon
} from 'lucide-react';
import { toast } from 'react-toastify';

const CouponSection = () => {
    const [coupons, setCoupons] = useState([]);
    const [filteredCoupons, setFilteredCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [sortBy, setSortBy] = useState('expiration');
    const [showFilters, setShowFilters] = useState(false);
    const [copiedCode, setCopiedCode] = useState(null);
    const { backendUrl } = useContext(ShopContext);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await axios.get(`${backendUrl}/api/coupon/public`);
            
            // Backend now handles filtering, so we can use coupons directly
            setCoupons(res.data.coupons || []);
            setFilteredCoupons(res.data.coupons || []);
        } catch (err) {
            console.error("Failed to fetch coupons", err);
            setError("Failed to load coupons");
            toast.error("Failed to fetch coupons");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (code) => {
        navigator.clipboard.writeText(code)
            .then(() => {
                setCopiedCode(code);
                setTimeout(() => setCopiedCode(null), 2000);

                toast.success(
                    <div className="flex items-center">
                        <SparklesIcon size={16} className="mr-2 text-yellow-500" />
                        <span className="font-semibold">{code}</span> copied to clipboard!
                    </div>
                );
            })
            .catch(err => {
                console.error('Failed to copy: ', err);
            });
    };

    const isCouponExpired = (expirationDate) => {
        if (!expirationDate) return false;
        return new Date(expirationDate) < new Date();
    };

    const isCouponExpiringSoon = (expirationDate) => {
        if (!expirationDate) return false;
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
        return new Date(expirationDate) > new Date() && new Date(expirationDate) <= sevenDaysFromNow;
    };

    const formatRemainingTime = (dateString) => {
        if (!dateString) return 'No expiry';
        const now = new Date();
        const expiration = new Date(dateString);
        const diffTime = expiration - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) return 'Expired';
        if (diffDays === 1) return 'Expires today';
        if (diffDays <= 7) return `${diffDays} days left`;

        return `Expires ${new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        })}`;
    };

    const getDiscountBadgeColor = (discount, discountType) => {
        if (discountType === 'percentage') {
            if (discount >= 30) return 'bg-red-100 text-red-800';
            if (discount >= 15) return 'bg-amber-100 text-amber-800';
            return 'bg-green-100 text-green-800';
        } else {
            if (discount >= 50) return 'bg-red-100 text-red-800';
            if (discount >= 25) return 'bg-amber-100 text-amber-800';
            return 'bg-green-100 text-green-800';
        }
    };

    // Filter and sort coupons
    useMemo(() => {
        let result = [...coupons];

        // Filter by search query
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(coupon =>
                coupon.code.toLowerCase().includes(query) ||
                (coupon.description && coupon.description.toLowerCase().includes(query))
            );
        }

        // Filter by type
        if (filterType !== 'all') {
            result = result.filter(coupon => {
                if (filterType === 'active') return !isCouponExpired(coupon.expirationDate);
                if (filterType === 'expired') return isCouponExpired(coupon.expirationDate);
                if (filterType === 'expiring') return isCouponExpiringSoon(coupon.expirationDate);
                if (filterType === 'best') return coupon.discount >= (coupon.discountType === 'percentage' ? 20 : 15);
                return true;
            });
        }

        // Sort coupons
        result.sort((a, b) => {
            if (sortBy === 'expiration') {
                if (!a.expirationDate) return 1;
                if (!b.expirationDate) return -1;
                return new Date(a.expirationDate) - new Date(b.expirationDate);
            }
            if (sortBy === 'discount') {
                return b.discount - a.discount;
            }
            if (sortBy === 'minimum') {
                return (a.minimumPurchase || 0) - (b.minimumPurchase || 0);
            }
            if (sortBy === 'popular') {
                return (b.usageCount || 0) - (a.usageCount || 0);
            }
            return 0;
        });

        setFilteredCoupons(result);
    }, [coupons, searchQuery, filterType, sortBy]);

    useEffect(() => {
        fetchCoupons();
    }, []);

    if (loading) {
        return (
            <div className="py-12 bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="max-w-6xl px-4 mx-auto">
                    <div className="flex flex-col items-center justify-center py-12 space-y-4">
                        <div className="relative">
                            <div className="w-12 h-12 border-2 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                            <GiftIcon className="absolute text-blue-500 transform -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2" size={20} />
                        </div>
                        <p className="text-sm font-medium text-gray-600">Loading exclusive offers...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="py-12 bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="max-w-6xl px-4 mx-auto">
                    <div className="p-6 text-center bg-white border border-gray-200 shadow-sm rounded-xl">
                        <div className="inline-flex items-center justify-center w-16 h-16 mb-4 text-red-500 rounded-full bg-red-50">
                            <XIcon size={28} />
                        </div>
                        <h3 className="mb-2 text-lg font-semibold text-gray-800">Oops! Something went wrong</h3>
                        <p className="mb-4 text-sm text-gray-600">{error}</p>
                        <button
                            onClick={fetchCoupons}
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg shadow-xs hover:bg-blue-700"
                        >
                            <RefreshCwIcon size={16} className="mr-2" />
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="py-12 bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="max-w-6xl px-4 mx-auto">
                <div className="mb-10 text-center">
                    <div className="inline-flex items-center justify-center p-3 mb-4 shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl">
                        <TagIcon size={28} className="text-white" />
                    </div>
                    <h2 className="mb-3 text-3xl font-bold text-gray-900">
                        Exclusive Public Offers & Discounts
                    </h2>
                    <p className="max-w-lg mx-auto text-gray-600">
                        Copy codes and apply at checkout for instant savings on your purchase
                    </p>
                </div>

                {/* Stats Bar */}
                {coupons.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 mb-6 md:grid-cols-4">
                        <div className="p-4 bg-white border border-gray-200 shadow-sm rounded-xl">
                            <div className="flex items-center">
                                <div className="p-2 rounded-lg bg-blue-50">
                                    <TagIcon size={18} className="text-blue-600" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-600">Public Offers</p>
                                    <p className="text-xl font-bold text-gray-900">{coupons.length}</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-white border border-gray-200 shadow-sm rounded-xl">
                            <div className="flex items-center">
                                <div className="p-2 rounded-lg bg-green-50">
                                    <ZapIcon size={18} className="text-green-600" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-600">Active</p>
                                    <p className="text-xl font-bold text-gray-900">
                                        {coupons.filter(c => !isCouponExpired(c.expirationDate)).length}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-white border border-gray-200 shadow-sm rounded-xl">
                            <div className="flex items-center">
                                <div className="p-2 rounded-lg bg-amber-50">
                                    <ClockIcon size={18} className="text-amber-600" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
                                    <p className="text-xl font-bold text-gray-900">
                                        {coupons.filter(c => isCouponExpiringSoon(c.expirationDate)).length}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-white border border-gray-200 shadow-sm rounded-xl">
                            <div className="flex items-center">
                                <div className="p-2 rounded-lg bg-purple-50">
                                    <FlameIcon size={18} className="text-purple-600" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-600">Popular</p>
                                    <p className="text-xl font-bold text-gray-900">
                                        {coupons.filter(c => c.usageCount > 10).length}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Search and Filter Section */}
                <div className="p-5 mb-8 bg-white border border-gray-200 shadow-sm rounded-2xl">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <SearchIcon className="absolute text-gray-400 transform -translate-y-1/2 left-4 top-1/2" size={18} />
                            <input
                                type="text"
                                placeholder="Search by code or description..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full py-3 pr-4 text-sm border border-gray-200 rounded-xl pl-11 focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute transform -translate-y-1/2 right-4 top-1/2"
                                >
                                    <XIcon size={16} className="text-gray-400 hover:text-gray-600" />
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                            >
                                <FilterIcon size={16} />
                                Filters
                                {showFilters ? <ChevronUpIcon size={16} /> : <ChevronDownIcon size={16} />}
                            </button>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                            >
                                <option value="expiration">Expiring Soon</option>
                                <option value="discount">Best Discount</option>
                                <option value="popular">Most Popular</option>
                                <option value="minimum">Min. Purchase</option>
                            </select>
                        </div>
                    </div>

                    {/* Expanded Filters */}
                    {showFilters && (
                        <div className="pt-5 mt-5 border-t border-gray-100">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="block mb-2 text-sm font-medium text-gray-700">Filter by Status</label>
                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            { key: 'all', label: 'All Offers', icon: <TagIcon size={14} /> },
                                            { key: 'active', label: 'Active', icon: <ZapIcon size={14} /> },
                                            { key: 'expiring', label: 'Expiring Soon', icon: <ClockIcon size={14} /> },
                                            { key: 'best', label: 'Best Deals', icon: <FlameIcon size={14} /> },
                                            { key: 'expired', label: 'Expired', icon: <XIcon size={14} /> }
                                        ].map(({ key, label, icon }) => (
                                            <button
                                                key={key}
                                                onClick={() => setFilterType(key)}
                                                className={`inline-flex items-center px-3 py-1.5 text-sm rounded-lg transition-colors ${filterType === key
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                    }`}
                                            >
                                                {icon}
                                                <span className="ml-1.5">{label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block mb-2 text-sm font-medium text-gray-700">Discount Type</label>
                                    <div className="flex flex-wrap gap-2">
                                        <button className="inline-flex items-center px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
                                            <PercentIcon size={14} />
                                            <span className="ml-1.5">Percentage</span>
                                        </button>
                                        <button className="inline-flex items-center px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
                                            <DollarSignIcon size={14} />
                                            <span className="ml-1.5">Fixed Amount</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {coupons.length === 0 ? (
                    <div className="p-8 text-center bg-white border border-gray-200 rounded-2xl">
                        <div className="inline-flex items-center justify-center w-16 h-16 mb-4 text-gray-400 bg-gray-100 rounded-full">
                            <TagIcon size={28} />
                        </div>
                        <h3 className="mb-2 text-xl font-semibold text-gray-800">
                            No Current Public Offers
                        </h3>
                        <p className="mb-4 text-gray-500">
                            Check back soon for exclusive public offers and discounts!
                        </p>
                        <button
                            onClick={fetchCoupons}
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 transition-colors rounded-lg bg-blue-50 hover:bg-blue-100"
                        >
                            <RefreshCwIcon size={16} className="mr-2" />
                            Refresh
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center justify-between mb-6">
                            <p className="text-sm text-gray-500">
                                Showing {filteredCoupons.length} of {coupons.length} public offers
                            </p>
                            {filteredCoupons.length === 0 && (
                                <button
                                    onClick={() => {
                                        setSearchQuery('');
                                        setFilterType('all');
                                    }}
                                    className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-700"
                                >
                                    <XIcon size={16} className="mr-1" />
                                    Clear all filters
                                </button>
                            )}
                        </div>

                        {/* List View Only */}
                        <div className="space-y-4">
                            {filteredCoupons.map((coupon) => {
                                const expired = isCouponExpired(coupon.expirationDate);
                                const expiringSoon = isCouponExpiringSoon(coupon.expirationDate);

                                return (
                                    <div
                                        key={coupon._id}
                                        className={`bg-white rounded-2xl border transition-all hover:shadow-md overflow-hidden ${expired ? 'opacity-70' : 'hover:border-blue-300'}`}
                                    >
                                        <div className="p-6">
                                            <div className="flex flex-col md:flex-row md:items-center">
                                                <div className="flex-1">
                                                    <div className="flex items-start mb-3">
                                                        <div className={`p-3 rounded-xl mr-4 ${expired ? 'bg-gray-100' : expiringSoon ? 'bg-amber-100' : 'bg-blue-100'}`}>
                                                            {coupon.discountType === 'percentage' ? (
                                                                <PercentIcon size={24} className={expired ? 'text-gray-500' : expiringSoon ? 'text-amber-600' : 'text-blue-600'} />
                                                            ) : (
                                                                <DollarSignIcon size={24} className={expired ? 'text-gray-500' : expiringSoon ? 'text-amber-600' : 'text-blue-600'} />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center mb-1">
                                                                <h3 className="mr-2 text-xl font-bold text-gray-900">
                                                                    {coupon.code.toUpperCase()}
                                                                </h3>
                                                                <span className={`text-xs font-medium px-2 py-1 rounded-full ${getDiscountBadgeColor(coupon.discount, coupon.discountType)}`}>
                                                                    {coupon.discountType === 'percentage' ? `${coupon.discount}% OFF` : `$${coupon.discount} OFF`}
                                                                </span>
                                                            </div>
                                                            {coupon.description && (
                                                                <p className="mb-2 text-sm text-gray-600">
                                                                    {coupon.description}
                                                                </p>
                                                            )}
                                                            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                                                                {coupon.minimumPurchase && (
                                                                    <span className="flex items-center">
                                                                        <InfoIcon size={12} className="mr-1" />
                                                                        Min: ${coupon.minimumPurchase}
                                                                    </span>
                                                                )}
                                                                {coupon.oncePerUser && (
                                                                    <span className="flex items-center text-red-600">
                                                                        <UserIcon size={12} className="mr-1" />
                                                                        One time use
                                                                    </span>
                                                                )}
                                                                {coupon.usageCount > 0 && (
                                                                    <span className="flex items-center">
                                                                        <TrendingUpIcon size={12} className="mr-1" />
                                                                        Used {coupon.usageCount} times
                                                                    </span>
                                                                )}
                                                                <span className={`flex items-center ${expiringSoon && !expired ? 'text-amber-600 font-medium' : ''}`}>
                                                                    <CalendarIcon size={12} className="mr-1" />
                                                                    {formatRemainingTime(coupon.expirationDate)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="mt-4 md:w-40 md:mt-0">
                                                    <button
                                                        onClick={() => copyToClipboard(coupon.code)}
                                                        disabled={expired}
                                                        className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center transition-all ${expired
                                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                            : copiedCode === coupon.code
                                                                ? 'bg-green-100 text-green-700'
                                                                : 'bg-gradient-to-r bg-black text-white hover:from-gray-400 hover:to-gray-700 shadow-md cursor-pointer'
                                                            }`}
                                                    >
                                                        {copiedCode === coupon.code ? (
                                                            <>
                                                                <CheckCircleIcon size={16} className="mr-2" />
                                                                Copied!
                                                            </>
                                                        ) : expired ? (
                                                            'Expired'
                                                        ) : (
                                                            <>
                                                                <CopyIcon size={16} className="mr-2" />
                                                                Copy Code
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}

                {/* Additional Info Section */}
                <div className="p-6 mt-10 bg-white border border-gray-200 shadow-sm rounded-2xl">
                    <div className="flex items-center mb-4">
                        <ShieldIcon size={20} className="mr-2 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">How to use coupons</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="p-4 rounded-lg bg-gray-50">
                            <div className="mb-2 text-lg font-bold text-blue-600">1</div>
                            <p className="text-sm font-medium text-gray-800">Copy the coupon code</p>
                            <p className="mt-1 text-xs text-gray-600">Click on the "Copy Code" button for your desired offer</p>
                        </div>
                        <div className="p-4 rounded-lg bg-gray-50">
                            <div className="mb-2 text-lg font-bold text-blue-600">2</div>
                            <p className="text-sm font-medium text-gray-800">Apply at checkout</p>
                            <p className="mt-1 text-xs text-gray-600">Paste the code in the coupon field during checkout</p>
                        </div>
                        <div className="p-4 rounded-lg bg-gray-50">
                            <div className="mb-2 text-lg font-bold text-blue-600">3</div>
                            <p className="text-sm font-medium text-gray-800">Enjoy your savings</p>
                            <p className="mt-1 text-xs text-gray-600">The discount will be automatically applied to your order</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CouponSection;