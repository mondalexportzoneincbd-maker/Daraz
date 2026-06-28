import React, { useEffect, useMemo, useState, useContext } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import VerifiedBadgeTwitterStyle from '../components/VerifiedBadgeTwitterStyle';
import { MdVerified } from "react-icons/md";

const SellerSearch = () => {
  const { backendUrl } = useContext(ShopContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialSearch);
  const [submittedQuery, setSubmittedQuery] = useState(initialSearch);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSellers = async () => {
      setLoading(true);
      setError('');
      try {
        const params = submittedQuery ? { search: submittedQuery } : {};
        const res = await axios.get(`${backendUrl}/api/seller/public`, { params });
        setSellers(Array.isArray(res.data?.sellers) ? res.data.sellers : []);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load sellers.');
      } finally {
        setLoading(false);
      }
    };

    fetchSellers();
  }, [backendUrl, submittedQuery]);

  const onSubmit = (e) => {
    e.preventDefault();
    const next = query.trim();
    setSubmittedQuery(next);
    setSearchParams(next ? { q: next } : {});
  };

  const heading = useMemo(() => {
    if (!submittedQuery) return 'Explore sellers';
    return `Search results for "${submittedQuery}"`;
  }, [submittedQuery]);

  return (
    <section className="max-w-6xl px-4 py-10 mx-auto">
      <h1 className="mb-2 text-3xl font-semibold">Find Sellers</h1>
      <p className="mb-6 text-sm text-gray-600">Search by business name, owner name, category, or city.</p>

      <form onSubmit={onSubmit} className="flex flex-col gap-3 mb-6 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sellers..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg sm:flex-1 focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        <button
          type="submit"
          className="px-6 py-3 font-medium text-white transition bg-orange-500 rounded-lg hover:bg-orange-600"
        >
          Search
        </button>
      </form>

      <h2 className="mb-4 text-lg font-medium text-gray-800">{heading}</h2>

      {loading && <p className="text-gray-600">Loading sellers...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && sellers.length === 0 && (
        <p className="text-gray-600">No sellers found. Try another keyword.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sellers.map((seller) => (
          <Link
            key={seller._id}
            to={`/sellers/${seller._id}`}
            className="p-5 transition border border-gray-200 rounded-xl hover:shadow-md hover:border-orange-300"
          >
            <h3 className="flex items-center text-lg font-semibold text-gray-900">
              {seller.businessName}
              {seller.blueVerifiedBadge && <MdVerified />}
            </h3>
            <p className="text-sm text-gray-600">Owner: {seller.ownerName}</p>
            <p className="mt-1 text-sm text-gray-600">Category: {seller.productCategory || 'General'}</p>
            <p className="text-sm text-gray-600">City: {seller.city || 'N/A'}</p>

            <div className="flex items-center justify-between mt-3 text-sm text-gray-700">
              <span>{seller.totalProducts || 0} products</span>
              <span>⭐ {Number(seller.averageRating || 0).toFixed(1)}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default SellerSearch;