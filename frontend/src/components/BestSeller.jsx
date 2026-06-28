import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "./ProductItem";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Star,
  ShoppingBag,
  ChevronRight,
  Award,
  Flame,
  Sparkles,
  Zap,
  Eye,
  Heart,
  Search,
  Store
} from "lucide-react";

const BestSeller = () => {
  const { products, theme, backendUrl } = useContext(ShopContext);
  const [bestSeller, setBestSeller] = useState([]);
  const [hoveredId, setHoveredId] = useState(null);
  const [sellerQuery, setSellerQuery] = useState("");
  const [sellerResult, setSellerResult] = useState([]);
  const [sellerLoading, setSellerLoading] = useState(false);
  const [sellerError, setSellerError] = useState("");
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59
  });

  useEffect(() => {
    const best = products.filter((p) => p.bestseller);
    setBestSeller(best.slice(0, 8));
  }, [products]);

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

  useEffect(() => {
    const delay = setTimeout(async () => {
      setSellerLoading(true);
      setSellerError("");
      try {
        const params = sellerQuery.trim() ? { search: sellerQuery.trim() } : {};
        const res = await axios.get(`${backendUrl}/api/seller/public`, { params });
        setSellerResult(Array.isArray(res.data?.sellers) ? res.data.sellers.slice(0, 6) : []);
      } catch (err) {
        setSellerError(err?.response?.data?.message || "Failed to load sellers");
      } finally {
        setSellerLoading(false);
      }
    }, 300);

    return () => clearTimeout(delay);
  }, [backendUrl, sellerQuery]);

  const isLoading = useMemo(() => bestSeller.length === 0 && products.length === 0, [bestSeller, products]);

  const formatNumber = (num) => num.toString().padStart(2, "0");

  const themeStyles = {
    bg: theme === "dark" ? "bg-gray-900" : "bg-white",
    surface: theme === "dark" ? "bg-gray-800" : "bg-orange-50",
    card: theme === "dark" ? "bg-gray-800" : "bg-white",
    border: theme === "dark" ? "border-gray-700" : "border-gray-200",
    text: {
      primary: theme === "dark" ? "text-gray-100" : "text-gray-900",
      secondary: theme === "dark" ? "text-gray-400" : "text-gray-600",
      accent: theme === "dark" ? "text-orange-400" : "text-orange-600"
    },
    badge: {
      hot: theme === "dark"
        ? "bg-gradient-to-r from-red-600 to-orange-600 text-white"
        : "bg-gradient-to-r from-red-500 to-orange-500 text-white",
      best: theme === "dark"
        ? "bg-gradient-to-r from-amber-600 to-yellow-600 text-white"
        : "bg-gradient-to-r from-amber-500 to-yellow-500 text-white",
      trending: theme === "dark"
        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
        : "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
    },
    button: {
      primary: theme === "dark"
        ? "bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white"
        : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
    },
    skeleton: theme === "dark"
      ? "bg-gray-800 border-gray-700"
      : "bg-white border-gray-200",
    skeletonInner: theme === "dark" ? "bg-gray-700" : "bg-gray-100",
    rating: theme === "dark" ? "text-yellow-400" : "text-yellow-500"
  };

  return (
    <section className={`py-12 transition-colors duration-300 ${themeStyles.bg}`}>
      <div className="px-4 mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between mb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${theme === "dark" ? "bg-orange-900/30" : "bg-orange-100"}`}>
              <Flame className={`w-6 h-6 ${themeStyles.text.accent}`} />
            </div>
            <div>
              <h2 className={`text-2xl font-bold ${themeStyles.text.primary}`}>Sellers</h2>
              <p className={`text-sm ${themeStyles.text.secondary}`}>Top-rated products and trusted sellers</p>
            </div>
          </div>

          
        </div>

        <div className={`p-4 mb-8 rounded-lg border ${themeStyles.surface} ${themeStyles.border}`}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Search className={`w-4 h-4 ${themeStyles.text.accent}`} />
              <p className={`text-sm ${themeStyles.text.primary}`}>Search sellers and jump to their profile page to rate them.</p>
            </div>
            <Link to={`/sellers${sellerQuery.trim() ? `?q=${encodeURIComponent(sellerQuery.trim())}` : ""}`} className={`text-sm font-medium ${themeStyles.text.accent} hover:underline`}>
              Advanced seller search
            </Link>
          </div>

          <div className="relative mt-3">
            <Search className={`absolute w-4 h-4 left-3 top-1/2 -translate-y-1/2 ${themeStyles.text.secondary}`} />
            <input
              value={sellerQuery}
              onChange={(e) => setSellerQuery(e.target.value)}
              placeholder="Search by seller name, owner, city, or category"
              className={`w-full py-2.5 pl-9 pr-4 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 ${themeStyles.card} ${themeStyles.border} ${themeStyles.text.primary}`}
            />
          </div>

          {sellerLoading && <p className={`mt-3 text-sm ${themeStyles.text.secondary}`}>Searching sellers...</p>}
          {!sellerLoading && sellerError && <p className="mt-3 text-sm text-red-500">{sellerError}</p>}

          {!sellerLoading && !sellerError && (
            <div className="grid gap-3 mt-4 sm:grid-cols-2 lg:grid-cols-3">
              {sellerResult.map((seller) => (
                <Link
                  key={seller._id}
                  to={`/sellers/${seller._id}`}
                  className={`p-3 border rounded-lg transition hover:border-orange-400 ${themeStyles.card} ${themeStyles.border}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`text-sm font-semibold ${themeStyles.text.primary}`}>{seller.businessName}</p>
                      <p className={`text-xs ${themeStyles.text.secondary}`}>Owner: {seller.ownerName}</p>
                    </div>
                    <Store className={`w-4 h-4 ${themeStyles.text.accent}`} />
                  </div>
                  <div className={`flex items-center justify-between mt-2 text-xs ${themeStyles.text.secondary}`}>
                    <span>{seller.city || "N/A"}</span>
                    <span>⭐ {Number(seller.averageRating || 0).toFixed(1)}</span>
                  </div>
                  <p className={`mt-2 text-xs ${themeStyles.text.accent}`}>View profile & rate seller →</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        

        

        <div className="flex justify-center mt-8">
          <Link to="/sellers" className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors rounded-lg ${themeStyles.button.primary}`}>
            View All Sellers
            <ChevronRight size={16} />
          </Link>
        </div>

        <div className={`flex flex-wrap items-center justify-center gap-6 mt-8 pt-6 border-t ${themeStyles.border}`}>
          <div className="flex items-center gap-2">
            <Sparkles className={`w-4 h-4 ${themeStyles.text.accent}`} />
            <span className={`text-xs ${themeStyles.text.secondary}`}>100% Authentic</span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className={`w-4 h-4 ${themeStyles.text.accent}`} />
            <span className={`text-xs ${themeStyles.text.secondary}`}>Top Rated</span>
          </div>
          <div className="flex items-center gap-2">
            <ShoppingBag className={`w-4 h-4 ${themeStyles.text.accent}`} />
            <span className={`text-xs ${themeStyles.text.secondary}`}>Fast Delivery</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BestSeller;