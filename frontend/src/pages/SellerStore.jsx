import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { QRCodeSVG } from 'qrcode.react';
import { ShopContext } from '../context/ShopContext';
import { MdVerified } from "react-icons/md";

const resolveProductImage = (product, backendUrl) => {
  const candidate = product?.images?.[0] || product?.image?.[0] || '';
  if (!candidate) return '';
  if (candidate.startsWith('http')) return candidate;
  return `${backendUrl}${candidate.startsWith('/') ? candidate : `/${candidate}`}`;
};

const SellerStore = () => {
  const { sellerId } = useParams();
  const navigate = useNavigate();
  const { backendUrl, currency, addToCart, token } = useContext(ShopContext);

  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchSellerProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${backendUrl}/api/seller/public/${sellerId}/products`);
      setSeller(res.data?.seller || null);
      setProducts(Array.isArray(res.data?.products) ? res.data.products : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load seller store.');
    } finally {
      setLoading(false);
    }
  }, [backendUrl, sellerId]);

  useEffect(() => {
    fetchSellerProducts();
  }, [fetchSellerProducts]);

  const sellerTitle = useMemo(() => seller?.businessName || 'Seller Store', [seller]);
  const sellerProfilePath = useMemo(() => `/sellers/${sellerId}`, [sellerId]);
  const sellerProfileUrl = useMemo(() => {
    if (typeof window === 'undefined') return sellerProfilePath;
    return `${window.location.origin}${sellerProfilePath}`;
  }, [sellerProfilePath]);

  const handleOrderNow = async (productId) => {
    try {
      await addToCart(productId);
      navigate('/my-bag');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to add product to bag right now.');
    }
  };

  const handleRateSeller = async () => {
    if (!token) {
      toast.warn('Please sign in to rate this seller.');
      return;
    }

    if (rating < 1 || rating > 5) {
      toast.warn('Please select a rating between 1 and 5 stars.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await axios.post(
        `${backendUrl}/api/seller/public/${sellerId}/rate`,
        { rating, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(res.data?.message || 'Seller rated successfully.');
      setComment('');
      setHover(0);
      await fetchSellerProducts();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to rate seller.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyProfileLink = async () => {
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(sellerProfileUrl);
      toast.success('Seller profile link copied. Share this or the QR code.');
    } catch {
      toast.error('Unable to copy link. Please copy it manually from the browser address bar.');
    }
  };

  const handleShareProfile = async () => {
    if (!navigator?.share) {
      toast.info('Share is not supported on this device. You can copy the link instead.');
      return;
    }

    try {
      await navigator.share({
        title: `${sellerTitle} seller profile`,
        text: 'Scan the QR code or open this link to view and rate the seller profile.',
        url: sellerProfileUrl,
      });
    } catch {
      // Ignore cancel action from native share sheet.
    }
  };

  return (
    <section className="max-w-6xl px-4 py-10 mx-auto">
      <Link to="/sellers" className="inline-block mb-4 text-sm text-orange-600 hover:underline">
        ← Back to seller search
      </Link>

      {loading && <p className="text-gray-600">Loading seller products...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <header className="p-5 mb-6 border border-gray-200 rounded-xl bg-gray-50">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
              <div>
                <h1 className="flex items-center text-3xl font-semibold">
                  {sellerTitle}
                  {seller?.blueVerifiedBadge && <MdVerified className='mt-2 ml-1 text-blue-600' title='Verified Seller' size={20} />}
                </h1>
                <p className="mt-1 text-sm text-gray-600">Owner: {seller?.ownerName || 'N/A'}</p>
                <p className="text-sm text-gray-600">Category: {seller?.productCategory || 'General'}</p>
                <p className="text-sm text-gray-600">City: {seller?.city || 'N/A'}</p>
                <div className="mt-3 text-sm font-medium text-gray-800">
                  ⭐ {Number(seller?.averageRating || 0).toFixed(1)} / 5 ({seller?.totalReviews || 0} ratings)
                </div>
              </div>

              <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                <p className="text-sm font-semibold text-gray-900">Share seller profile QR</p>
                <p className="mt-1 text-xs text-gray-600 max-w-52">
                  Others can scan this QR code to open this seller profile and submit a rating.
                </p>

                <div className="inline-block p-2 mt-3 bg-white border border-gray-100 rounded-md">
                  <QRCodeSVG value={sellerProfileUrl} size={128} includeMargin />
                </div>

                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={handleCopyProfileLink}
                    className="px-3 py-1.5 text-xs font-medium text-orange-600 border border-orange-300 rounded-md hover:bg-orange-50"
                  >
                    Copy link
                  </button>
                  <button
                    type="button"
                    onClick={handleShareProfile}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-orange-500 rounded-md hover:bg-orange-600"
                  >
                    Share
                  </button>
                </div>
              </div>
            </div>
          </header>

          <section className="p-5 mb-6 border border-gray-200 rounded-xl">
            <h2 className="text-xl font-semibold text-gray-900">Rate this seller</h2>
            <p className="mt-1 text-sm text-gray-600">Share your experience with this seller profile.</p>

            <div className="flex items-center gap-1 mt-3 text-3xl select-none">
              {[1, 2, 3, 4, 5].map((index) => {
                const filled = hover ? index <= hover : index <= rating;
                return (
                  <span
                    key={index}
                    onClick={() => setRating(index)}
                    onMouseEnter={() => setHover(index)}
                    onMouseLeave={() => setHover(0)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setRating(index);
                    }}
                    className={filled ? 'text-yellow-400 cursor-pointer' : 'text-gray-300 cursor-pointer'}
                  >
                    ★
                  </span>
                );
              })}
            </div>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              placeholder="Optional comment about the seller"
              className="w-full p-3 mt-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400"
              rows={3}
            />

            <button
              onClick={handleRateSeller}
              disabled={submitting}
              className="px-4 py-2 mt-3 text-sm font-medium text-white transition bg-orange-500 rounded-lg hover:bg-orange-600 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit seller rating'}
            </button>
          </section>

          {!!seller?.recentRatings?.length && (
            <section className="p-5 mb-6 border border-gray-200 rounded-xl bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">Recent seller ratings</h2>
              <div className="grid gap-3 mt-3 md:grid-cols-2">
                {seller.recentRatings.map((entry, index) => (
                  <article key={`${entry?.userId || 'anonymous'}-${index}`} className="p-3 bg-white border border-gray-200 rounded-lg">
                    <p className="text-sm font-medium text-gray-900">{'★'.repeat(Math.round(entry.rating || 0))}</p>
                    <p className="mt-1 text-sm text-gray-600">{entry.comment || 'No comment provided.'}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {products.length === 0 ? (
            <p className="text-gray-600">This seller has not uploaded products yet.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const displayPrice = product.finalPrice ?? product.price;
                return (
                  <article key={product._id} className="overflow-hidden border border-gray-200 rounded-xl">
                    <img
                      src={resolveProductImage(product, backendUrl)}
                      alt={product.name}
                      className="object-cover w-full bg-gray-100 h-52"
                    />
                    <div className="p-4">
                      <h2 className="text-lg font-semibold text-gray-900">{product.name}</h2>
                      <p className="mt-1 text-sm text-gray-600 line-clamp-2">{product.description}</p>
                      <p className="mt-2 text-sm text-gray-500">Stock: {product.stock ?? 0}</p>

                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-lg font-bold text-gray-900">{currency}{displayPrice}</span>
                        {product.finalPrice && product.finalPrice < product.price && (
                          <span className="text-sm text-gray-500 line-through">{currency}{product.price}</span>
                        )}
                      </div>

                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => handleOrderNow(product._id)}
                          className="flex-1 px-3 py-2 text-sm font-medium text-white transition bg-orange-500 rounded-lg hover:bg-orange-600"
                        >
                          Order now
                        </button>
                        <Link
                          to={`/products/${product._id}`}
                          className="px-3 py-2 text-sm font-medium text-gray-700 transition border border-gray-300 rounded-lg hover:bg-gray-100"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default SellerStore;