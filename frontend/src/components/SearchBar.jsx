import React, { useContext, useEffect, useRef, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { useLocation } from 'react-router-dom';

const SearchBar = () => {
  const { search, setSearch, showSearch, setShowSearch } = useContext(ShopContext);
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const inputRef = useRef(null);

  useEffect(() => {
    setVisible(location.pathname.includes('collection'));
  }, [location]);

  useEffect(() => {
    if (showSearch && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showSearch]);

  if (!showSearch || !visible) return null;

  return (
    <div className="fixed top-0 left-0 z-50 w-full shadow-md bg-white/90 backdrop-blur-md">
      <div className="relative max-w-2xl px-6 py-5 mx-auto">
        {/* Search Bar Container */}
        <div className="flex items-center gap-4 px-6 py-3 transition-all duration-300 ease-in-out transform bg-gray-100 rounded-full shadow-md dark:bg-gray-800 hover:scale-105">
          {/* Search Icon */}
          <img src={assets.search_icon} alt="search" className="w-5 h-5 text-gray-600 opacity-75 dark:text-gray-300" />

          {/* Input Field */}
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for products, styles, or brands..."
            className="flex-1 px-2 text-sm text-gray-800 transition-all duration-200 bg-transparent rounded-full outline-none dark:text-gray-200 placeholder:text-gray-500 focus:ring-2 focus:ring-indigo-500 md:text-base"
          />
        </div>

        {/* Close Button */}
        <button
          onClick={() => setShowSearch(false)}
          className="absolute p-2 text-gray-600 transition-all duration-200 bg-gray-200 rounded-full shadow-md top-4 right-6 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
          aria-label="Close search"
        >
          <img src={assets.cross_icon} alt="close" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default SearchBar;