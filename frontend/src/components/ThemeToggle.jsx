import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { MdOutlineDarkMode, MdOutlineLightMode } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';

const ThemeToggle = ({ className = '', showLabel = false }) => {
  const { theme, toggleTheme } = useContext(ShopContext);
  const [isHovered, setIsHovered] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleToggle = () => {
    if (isTransitioning) return;
    
    setIsTransitioning(true);
    toggleTheme();
    
    // Reset transitioning state after animation completes
    setTimeout(() => {
      setIsTransitioning(false);
    }, 600);
  };

  // Add keyboard shortcut (Alt + T)
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.altKey && e.key === 't') {
        e.preventDefault();
        handleToggle();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [theme]);

  const isDark = theme === 'dark';

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      {showLabel && (
        <span className={`text-sm font-medium transition-colors ${
          isDark ? 'text-amber-100' : 'text-gray-700'
        }`}>
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}

      <button
        onClick={handleToggle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        disabled={isTransitioning}
        className={`relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-500 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 ${
          isDark 
            ? 'bg-gradient-to-r from-amber-600 to-orange-500 focus:ring-amber-500 focus:ring-offset-gray-900' 
            : 'bg-gradient-to-r from-gray-400 to-gray-500 focus:ring-gray-400 focus:ring-offset-gray-100'
        } ${isTransitioning ? 'opacity-80 cursor-wait' : 'cursor-pointer'}`}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        title={`${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'} (Alt + T)`}
      >
        {/* Background gradient animation */}
        <div className={`absolute inset-0 rounded-full bg-gradient-to-r transition-opacity duration-500 ${
          isDark 
            ? 'from-amber-400/20 to-orange-400/20 opacity-0' 
            : 'from-gray-300/20 to-gray-400/20 opacity-0'
        } ${isHovered ? 'opacity-100' : ''}`} />

        {/* Animated sun/moon particles */}
        <AnimatePresence mode="wait">
          {isDark ? (
            <motion.div
              key="stars"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              className="absolute inset-0 overflow-hidden rounded-full"
            >
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-[2px] h-[2px] bg-white/60 rounded-full"
                  style={{
                    top: `${20 + i * 15}%`,
                    left: `${30 + i * 15}%`,
                    animation: `twinkle ${1.5 + i * 0.5}s infinite ${i * 0.3}s`,
                  }}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="sun-rays"
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 90 }}
              className="absolute inset-0"
            >
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-[2px] h-[8px] bg-white/80 rounded-full origin-bottom"
                  style={{
                    top: '50%',
                    left: '50%',
                    transform: `translate(-50%, -50%) rotate(${i * 90}deg)`,
                    transformOrigin: 'center -12px',
                    animation: `pulse ${2 + i * 0.5}s infinite ${i * 0.2}s`,
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle handle with smooth animation */}
        <motion.span
          layout
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30,
            mass: 1
          }}
          className={`relative z-10 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-lg transition-all duration-300 ${
            isHovered ? 'scale-110' : 'scale-100'
          } ${isDark ? 'ml-7' : 'ml-1'}`}
        >
          {/* Icon with smooth transition */}
          <AnimatePresence mode="wait">
            <motion.div
              key={isDark ? 'sun' : 'moon'}
              initial={{ opacity: 0, rotate: isDark ? 90 : -90, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: isDark ? -90 : 90, scale: 0.5 }}
              transition={{ duration: 0.3 }}
              className="flex items-center justify-center"
            >
              {isDark ? (
                <MdOutlineLightMode 
                  className={`h-3.5 w-3.5 transition-colors ${
                    isTransitioning ? 'text-amber-300' : 'text-amber-600'
                  }`}
                />
              ) : (
                <MdOutlineDarkMode 
                  className={`h-3.5 w-3.5 transition-colors ${
                    isTransitioning ? 'text-gray-400' : 'text-gray-700'
                  }`}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Glow effect */}
          <span className={`absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 ${
            isDark ? 'bg-amber-400/30' : 'bg-gray-400/30'
          } ${isHovered ? 'opacity-100' : ''}`} />
        </motion.span>

        {/* Transition overlay */}
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black rounded-full"
          />
        )}
      </button>

      {/* CSS animations */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.4; transform: translate(-50%, -50%) rotate(var(--rotate)) scale(1); }
          50% { opacity: 0.8; transform: translate(-50%, -50%) rotate(var(--rotate)) scale(1.2); }
        }
        
        .sun-ray {
          --rotate: 0deg;
          animation: pulse 2s infinite;
        }
      `}</style>
    </div>
  );
};

// Memoized version for better performance
export default React.memo(ThemeToggle);