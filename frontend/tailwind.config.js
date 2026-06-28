/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // Use class-based dark mode strategy
  
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  
  theme: {
    extend: {
      colors: {
        // Dark theme colors
        dark: {
          bg: '#0a0a0a',
          surface: '#1a1a1a',
          'surface-light': '#262626',
          'surface-dark': '#0f0f0f',
          border: '#333333',
          text: {
            primary: '#fafafa',
            secondary: '#d4d4d4',
            muted: '#a3a3a3',
          }
        },
        
        // Light theme colors
        light: {
          bg: '#fafafa',
          surface: '#ffffff',
          'surface-light': '#f5f5f5',
          'surface-dark': '#e5e5e5',
          border: '#e5e5e5',
          text: {
            primary: '#171717',
            secondary: '#525252',
            muted: '#737373',
          }
        },
        
        // Primary color palette - amber/orange for Mondal Export
        primary: {
          50: '#0c0a09',
          100: '#1c1917',
          200: '#292524',
          300: '#44403c',
          400: '#78716c',
          500: '#f59e0b', // Main primary - stays bright
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },
        
        // Secondary color palette for dark mode
        secondary: {
          50: '#0f172a',
          100: '#1e293b',
          200: '#334155',
          300: '#475569',
          400: '#64748b',
          500: '#94a3b8',
          600: '#cbd5e1',
          700: '#e2e8f0',
          800: '#f1f5f9',
          900: '#f8fafc',
          950: '#ffffff',
        },
        
        // Success colors for dark mode
        success: {
          50: '#052e16',
          100: '#14532d',
          200: '#166534',
          300: '#15803d',
          400: '#16a34a',
          500: '#22c55e',
          600: '#4ade80',
          700: '#86efac',
          800: '#bbf7d0',
          900: '#dcfce7',
          950: '#f0fdf4',
        },
        
        // Warning colors for dark mode
        warning: {
          50: '#422006',
          100: '#713f12',
          200: '#854d0e',
          300: '#a16207',
          400: '#ca8a04',
          500: '#eab308',
          600: '#facc15',
          700: '#fde047',
          800: '#fef08a',
          900: '#fef9c3',
          950: '#fefce8',
        },
        
        // Error colors for dark mode
        error: {
          50: '#450a0a',
          100: '#7f1d1d',
          200: '#991b1b',
          300: '#b91c1c',
          400: '#dc2626',
          500: '#ef4444',
          600: '#f87171',
          700: '#fca5a5',
          800: '#fecaca',
          900: '#fee2e2',
          950: '#fef2f2',
        },
        
        // Info colors for dark mode
        info: {
          50: '#172554',
          100: '#1e3a8a',
          200: '#1e40af',
          300: '#1d4ed8',
          400: '#2563eb',
          500: '#3b82f6',
          600: '#60a5fa',
          700: '#93c5fd',
          800: '#bfdbfe',
          900: '#dbeafe',
          950: '#eff6ff',
        }
      },
      
      // Background images for dark mode
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        'gradient-dark': 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        'gradient-light': 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        'gradient-glass': 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)',
        'gradient-glass-dark': 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.9) 100%)',
      },
      
      // Box shadow variations for dark/light mode
      boxShadow: {
        'light': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'light-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'light-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        
        'dark': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
        'dark-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.25)',
        'dark-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.3)',
        
        'glow': '0 0 20px rgba(245, 158, 11, 0.3)',
        'glow-dark': '0 0 25px rgba(245, 158, 11, 0.5)',
        'inner-glow': 'inset 0 2px 4px 0 rgba(245, 158, 11, 0.1)',
      },
      
      // Border radius variations
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      
      // Animation and transitions
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'slide-left': 'slideLeft 0.3s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'spin-slow': 'spin 3s linear infinite',
        'ping-slow': 'ping 3s cubic-bezier(0, 0, 0.2, 1) infinite',
        'theme-switch': 'themeSwitch 0.3s ease-in-out',
      },
      
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideLeft: {
          '0%': { transform: 'translateX(10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideRight: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        themeSwitch: {
          '0%': { transform: 'scale(0.95)', opacity: '0.8' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      
      // Transition properties
      transitionProperty: {
        'height': 'height',
        'spacing': 'margin, padding',
        'theme': 'background-color, border-color, color, fill, stroke',
      },
      
      transitionDuration: {
        '400': '400ms',
        '600': '600ms',
        '2000': '2000ms',
      },
      
      // Glass morphism effects
      backdropBlur: {
        xs: '2px',
      },
      
      // Z-index scale
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
    },
  },
  
  variants: {
    extend: {
      // Enable dark mode variants for these utilities
      backgroundColor: ['dark', 'dark:hover', 'dark:focus', 'dark:active'],
      textColor: ['dark', 'dark:hover', 'dark:focus', 'dark:active'],
      borderColor: ['dark', 'dark:hover', 'dark:focus', 'dark:active'],
      ringColor: ['dark', 'dark:hover', 'dark:focus'],
      boxShadow: ['dark', 'dark:hover', 'dark:focus'],
      opacity: ['dark', 'dark:hover', 'dark:focus'],
      scale: ['dark', 'dark:hover', 'dark:focus'],
      translate: ['dark', 'dark:hover', 'dark:focus'],
      animation: ['dark', 'dark:hover'],
      fill: ['dark'],
      stroke: ['dark'],
      // Enable reduced motion variant
      animation: ['motion-reduce'],
    },
  },
  
  plugins: [
    // Custom plugin for theme switching animation
    function({ addUtilities }) {
      addUtilities({
        '.theme-transition': {
          '&, & *': {
            'transition-property': 'background-color, border-color, color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter',
            'transition-timing-function': 'cubic-bezier(0.4, 0, 0.2, 1)',
            'transition-duration': '300ms',
          },
        },
        '.no-transition': {
          '&, & *': {
            'transition': 'none !important',
          },
        },
        '.dark-scrollbar': {
          'scrollbar-width': 'thin',
          'scrollbar-color': '#4b5563 #1f2937',
          '&::-webkit-scrollbar': {
            'width': '12px',
          },
          '&::-webkit-scrollbar-track': {
            'background': '#1f2937',
          },
          '&::-webkit-scrollbar-thumb': {
            'background-color': '#4b5563',
            'border-radius': '6px',
            'border': '3px solid #1f2937',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            'background-color': '#6b7280',
          },
        },
        '.light-scrollbar': {
          'scrollbar-width': 'thin',
          'scrollbar-color': '#d1d5db #f3f4f6',
          '&::-webkit-scrollbar': {
            'width': '12px',
          },
          '&::-webkit-scrollbar-track': {
            'background': '#f3f4f6',
          },
          '&::-webkit-scrollbar-thumb': {
            'background-color': '#d1d5db',
            'border-radius': '6px',
            'border': '3px solid #f3f4f6',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            'background-color': '#9ca3af',
          },
        },
      });
    },
  ],
  
  // Optional: Enable important for utility classes
  important: false,
  
  // Optional: Extend core plugins
  corePlugins: {
    // Disable if you don't need
    float: true,
    clear: true,
  },
};