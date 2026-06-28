import React, { useContext, useState, useEffect, useRef } from 'react';
import { ShopContext } from '../context/ShopContext';
import { Globe, DollarSign, Menu, X } from 'lucide-react';

const LanguageCurrencySelector = () => {
  const { language, currency, setLanguage, setCurrency, t } = useContext(ShopContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuRef = useRef(null);

  // Check screen size on mount and resize
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menu when screen size changes to desktop
  useEffect(() => {
    if (!isMobile) {
      setMenuOpen(false);
    }
  }, [isMobile]);

  return (
    <div className="relative" ref={menuRef}>
      {/* Mobile: Hamburger Menu Button */}
      <button
        className={`flex items-center gap-1 px-3 py-1.5 bg-white border rounded-md shadow-sm transition-all duration-200 
          ${menuOpen ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-gray-200 hover:border-gray-300'}
          sm:hidden`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Language and currency settings"
        aria-expanded={menuOpen}
      >
        {menuOpen ? (
          <X size={18} className="text-gray-700" />
        ) : (
          <Menu size={18} className="text-gray-700" />
        )}
        <span className="text-sm font-medium text-gray-800">
          {t('language')} / {currency}
        </span>
      </button>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="absolute right-0 z-50 w-64 p-4 mt-2 bg-white border rounded-lg shadow-lg sm:hidden animate-in fade-in slide-in-from-top-2">
          <div className="space-y-4">
            {/* Language Selection */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-medium text-gray-500 uppercase">
                <Globe size={14} className="text-indigo-500" />
                {t('language')}
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setLanguage('en');
                    setMenuOpen(false);
                  }}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200
                    ${language === 'en' 
                      ? 'bg-indigo-50 text-indigo-700 border-2 border-indigo-500' 
                      : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                    }`}
                >
                  English
                </button>
                <button
                  onClick={() => {
                    setLanguage('bn');
                    setMenuOpen(false);
                  }}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200
                    ${language === 'bn' 
                      ? 'bg-indigo-50 text-indigo-700 border-2 border-indigo-500' 
                      : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                    }`}
                >
                  বাংলা
                </button>
              </div>
            </div>

            {/* Currency Selection */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-medium text-gray-500 uppercase">
                <DollarSign size={14} className="text-green-500" />
                {t('currency')}
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setCurrency('৳');
                    setMenuOpen(false);
                  }}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200
                    ${currency === '৳' 
                      ? 'bg-green-50 text-green-700 border-2 border-green-500' 
                      : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                    }`}
                >
                  BDT (৳)
                </button>
                <button
                  onClick={() => {
                    setCurrency('$');
                    setMenuOpen(false);
                  }}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200
                    ${currency === '$' 
                      ? 'bg-green-50 text-green-700 border-2 border-green-500' 
                      : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                    }`}
                >
                  USD ($)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Version - Enhanced with better styling */}
      <div className="items-center hidden gap-3 px-4 py-1.5 bg-white border rounded-full shadow-sm sm:flex hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center gap-2">
          <Globe size={16} className="text-indigo-500" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-sm text-gray-700 bg-transparent rounded cursor-pointer hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            aria-label="Select language"
          >
            <option value="en">🇬🇧 English</option>
            <option value="bn">🇧🇩 বাংলা</option>
          </select>
        </div>

        <div className="w-px h-5 bg-gradient-to-b from-gray-200 to-transparent" />

        <div className="flex items-center gap-2">
          <DollarSign size={16} className="text-green-500" />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="text-sm text-gray-700 bg-transparent rounded cursor-pointer hover:text-green-600 focus:outline-none focus:ring-2 focus:ring-green-200"
            aria-label="Select currency"
          >
            <option value="৳">🇧🇩 BDT (৳)</option>
            <option value="$">🇺🇸 USD ($)</option>
          </select>
        </div>
      </div>

      {/* Tablet Version (between mobile and desktop) */}
      <div className="items-center hidden gap-2 px-3 py-1.5 bg-white border rounded-md shadow-sm md:hidden sm:flex">
        <button
          onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
          className="flex items-center gap-1 px-2 py-1 text-sm font-medium text-gray-700 rounded hover:bg-gray-50"
          title={`Switch to ${language === 'en' ? 'Bengali' : 'English'}`}
        >
          <Globe size={16} className="text-indigo-500" />
          <span>{language === 'en' ? 'EN' : 'BN'}</span>
        </button>
        <div className="w-px h-4 bg-gray-200" />
        <button
          onClick={() => setCurrency(currency === '৳' ? '$' : '৳')}
          className="flex items-center gap-1 px-2 py-1 text-sm font-medium text-gray-700 rounded hover:bg-gray-50"
          title={`Switch to ${currency === '৳' ? 'USD' : 'BDT'}`}
        >
          <DollarSign size={16} className="text-green-500" />
          <span>{currency}</span>
        </button>
      </div>
    </div>
  );
};

export default LanguageCurrencySelector;