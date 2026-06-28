import React, { useContext, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { useNavigate } from 'react-router-dom';

const Wishlist = () => {
  const { wishlist, products, toggleWishlist, addToCart, theme = 'light' } = useContext(ShopContext);
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState('added');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationProduct, setNotificationProduct] = useState('');

  const wishlistProducts = products.filter((p) => wishlist.includes(p._id));

  // Sort products based on selected option
  const sortedProducts = [...wishlistProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    // Default: recently added (maintains original order)
    return 0;
  });

  // Theme styles
  const themeStyles = {
    dark: {
      bg: 'bg-black',
      gradient: {
        from: 'bg-black',
        via: 'bg-black',
        to: 'bg-black'
      },
      card: 'bg-gray-800',
      border: 'border-gray-700',
      text: {
        primary: 'text-gray-300',
        secondary: 'text-gray-400',
        muted: 'text-gray-500'
      },
      button: {
        primary: 'bg-gray-700 hover:bg-gray-600 text-gray-300',
        secondary: 'border-gray-600 hover:bg-gray-700 text-gray-300',
        accent: 'bg-emerald-700 hover:bg-emerald-600 text-gray-100'
      },
      input: 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500',
      notification: 'bg-emerald-900 text-gray-100',
      hover: 'hover:bg-gray-700'
    },
    light: {
      bg: 'bg-white',
      gradient: {
        from: 'from-white',
        via: 'via-gray-50/30',
        to: 'to-white'
      },
      card: 'bg-white',
      border: 'border-gray-200',
      text: {
        primary: 'text-gray-900',
        secondary: 'text-gray-600',
        muted: 'text-gray-500'
      },
      button: {
        primary: 'bg-gray-900 hover:bg-gray-800 text-white',
        secondary: 'border-gray-300 hover:bg-gray-50 text-gray-700',
        accent: 'bg-emerald-600 hover:bg-emerald-700 text-white'
      },
      input: 'bg-white border-gray-300 text-gray-900 placeholder-gray-500',
      notification: 'bg-emerald-600 text-white',
      hover: 'hover:bg-gray-50'
    }
  };

  const currentTheme = themeStyles[theme];

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    addToCart(product._id);
    setNotificationProduct(product.name);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const handleQuickView = (e, productId) => {
    e.stopPropagation();
    navigate(`/products/${productId}`, { state: { fromWishlist: true } });
  };

  return (
    <div className={`min-h-screen transition-all duration-300 bg-gradient-to-b ${currentTheme.gradient.from} ${currentTheme.gradient.via} ${currentTheme.gradient.to}`}>
      <section className="relative px-4 py-10 sm:px-8">
        {/* Notification toast */}
        {showNotification && (
          <div className={`fixed z-50 flex items-center px-4 py-2 text-white rounded-lg shadow-lg top-4 right-4 animate-fade-in ${currentTheme.notification}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>{notificationProduct} added to cart!</span>
          </div>
        )}

        {/* soft gradient halo */}
        <div className={`pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-44 max-w-6xl rounded-[36px] opacity-20 blur-3xl ${
          theme === 'dark' 
            ? 'bg-[conic-gradient(from_180deg_at_50%_50%,#374151_0deg,#4b5563_120deg,#1f2937_240deg,#374151_360deg)]'
            : 'bg-[conic-gradient(from_180deg_at_50%_50%,#a5b4fc_0deg,#c4b5fd_120deg,#fbcfe8_240deg,#a5b4fc_360deg)]'
        }`} />

        {/* header */}
        <div className="flex flex-col items-center justify-between gap-3 mb-6 sm:flex-row">
          <div>
            <h1 className={`text-2xl font-bold tracking-tight transition-colors duration-300 sm:text-3xl ${currentTheme.text.primary}`}>
              Your Wishlist
            </h1>
            <p className={`mt-1 text-sm transition-colors duration-300 ${currentTheme.text.secondary}`}>
              {wishlistProducts.length} item{wishlistProducts.length !== 1 ? 's' : ''} saved for later
            </p>
          </div>
          {wishlistProducts.length > 0 && (
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={`px-3 py-2 text-sm rounded-full shadow-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-300 ${currentTheme.input}`}
              >
                <option value="added" className={theme === 'dark' ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'}>
                  Recently Added
                </option>
                <option value="price-low" className={theme === 'dark' ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'}>
                  Price: Low to High
                </option>
                <option value="price-high" className={theme === 'dark' ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'}>
                  Price: High to Low
                </option>
                <option value="name" className={theme === 'dark' ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'}>
                  Name A-Z
                </option>
              </select>
              <button
                onClick={() => navigate('/boutique')}
                className={`px-4 py-2 text-sm transition-all duration-300 rounded-full shadow-sm border ${currentTheme.button.secondary}`}
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {/* empty state */}
        {wishlistProducts.length === 0 ? (
          <div className={`max-w-lg p-8 mx-auto text-center border shadow-sm rounded-2xl backdrop-blur transition-all duration-300 ${currentTheme.card} ${currentTheme.border}`}>
            <div className={`flex items-center justify-center w-16 h-16 mx-auto mb-3 rounded-full ring-1 transition-colors duration-300 ${
              theme === 'dark' ? 'bg-gray-700 ring-gray-600' : 'bg-gray-50 ring-gray-200'
            }`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <p className={`text-lg font-semibold transition-colors duration-300 ${currentTheme.text.primary}`}>
              Your wishlist is empty
            </p>
            <p className={`mt-1 text-sm transition-colors duration-300 ${currentTheme.text.secondary}`}>
              Browse the latest collection and tap the heart to save items here.
            </p>
            <button
              onClick={() => navigate('/boutique')}
              className={`mt-5 rounded-full px-5 py-2.5 text-sm font-medium shadow-sm transition flex items-center justify-center mx-auto ${currentTheme.button.accent}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Explore Collection
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {sortedProducts.map((item) => {
                const hasDiscount = item.oldPrice && item.price < item.oldPrice;
                const discountPercentage = hasDiscount 
                  ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)
                  : 0;
                
                return (
                  <div
                    key={item._id}
                    className={`relative overflow-hidden transition-all duration-300 border shadow-sm cursor-pointer group rounded-2xl hover:-translate-y-1 hover:shadow-lg ${currentTheme.card} ${currentTheme.border} ${currentTheme.hover}`}
                    onClick={() => navigate(`/products/${item._id}`)}
                  >
                    {/* discount chip */}
                    {hasDiscount && (
                      <span className="absolute left-2 top-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-2 py-1 text-[11px] font-semibold text-white shadow-sm">
                        Save {discountPercentage}%
                      </span>
                    )}
                    
                    {/* stock chip */}
                    <span
                      className={`absolute right-2 top-2 rounded-full px-2 py-1 text-[11px] font-medium ring-1 transition-colors duration-300 ${
                        item.stock > 0
                          ? theme === 'dark'
                            ? 'bg-emerald-900/30 text-emerald-300 ring-emerald-700'
                            : 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                          : theme === 'dark'
                            ? 'bg-gray-700 text-gray-400 ring-gray-600'
                            : 'bg-gray-50 text-gray-500 ring-gray-200'
                      }`}
                    >
                      {item.stock > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>

                    {/* image */}
                    <div className={`flex items-center justify-center w-full h-48 p-3 overflow-hidden transition-colors duration-300 ${
                      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.05]"
                        loading="lazy"
                      />
                    </div>

                    {/* content */}
                    <div className="px-4 pb-4 space-y-2">
                      <p className={`text-sm font-medium transition-colors duration-300 line-clamp-2 group-hover:text-emerald-500 ${currentTheme.text.primary}`}>
                        {item.name}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <p className="font-semibold text-emerald-600">৳ {item.price.toLocaleString()}</p>
                          {hasDiscount && (
                            <s className={`text-xs transition-colors duration-300 ${
                              theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                            }`}>
                              ৳ {Number(item.oldPrice).toLocaleString()}
                            </s>
                          )}
                        </div>
                      </div>

                      {/* action buttons */}
                      <div className="flex gap-2 pt-2">
                        <button
                          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                            theme === 'dark'
                              ? 'bg-emerald-700 text-gray-100 hover:bg-emerald-600'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                          onClick={(e) => handleAddToCart(e, item)}
                          disabled={item.stock <= 0}
                          title={item.stock <= 0 ? "Out of stock" : "Add to cart"}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          Add to Cart
                        </button>
                        
                        <button
                          className={`flex items-center justify-center w-10 h-10 transition-colors duration-300 rounded-lg ${
                            theme === 'dark'
                              ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                          onClick={(e) => handleQuickView(e, item._id)}
                          title="Quick View"
                          aria-label="Quick View"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        
                        <button
                          className={`flex items-center justify-center w-10 h-10 transition-colors duration-300 rounded-lg ${
                            theme === 'dark'
                              ? 'bg-rose-900/30 text-rose-400 hover:bg-rose-900/50'
                              : 'bg-rose-100 text-rose-600 hover:bg-rose-200'
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(item._id);
                          }}
                          title="Remove from Wishlist"
                          aria-label="Remove from Wishlist"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Share wishlist feature */}
            <div className={`p-4 mt-10 border shadow-sm rounded-2xl transition-all duration-300 ${currentTheme.card} ${currentTheme.border}`}>
              <h3 className={`mb-2 font-medium transition-colors duration-300 ${currentTheme.text.primary}`}>
                Share your wishlist
              </h3>
              <p className={`mb-3 text-sm transition-colors duration-300 ${currentTheme.text.secondary}`}>
                Let friends and family know what you're interested in
              </p>
              <button 
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-full transition-colors duration-300 ${
                  theme === 'dark'
                    ? 'bg-indigo-900/30 text-indigo-300 hover:bg-indigo-900/50'
                    : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/my-account/wishlist`);
                  alert('Wishlist link copied to clipboard!');
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Copy shareable link
              </button>
            </div>
          </>
        )}

        {/* helper for name wrapping */}
        <style>{`
          .line-clamp-2{
            display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fadeIn 0.3s ease-out;
          }
        `}</style>
      </section>
    </div>
  );
};

export default Wishlist;