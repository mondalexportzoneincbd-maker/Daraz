import React from 'react';

const Loading = ({ 
  size = "medium",
  color = "orange",
  animated = true,
  fullScreen = false,
  text = "Loading...",
  type = "spinner" // "spinner", "dots", "pulse", "skeleton"
}) => {
  const sizes = {
    small: "w-16 h-16",
    medium: "w-24 h-24",
    large: "w-32 h-32"
  };

  const colors = {
    orange: "from-orange-400 to-orange-600",
    yellow: "from-yellow-400 to-yellow-600",
    blue: "from-blue-400 to-blue-600"
  };

  // Daraz-style spinning loader with shopping bag icon
  const SpinnerLoader = () => (
    <div className="relative flex items-center justify-center">
      {/* Outer spinning ring */}
      <div className={`absolute w-full h-full rounded-full border-4 border-gray-200`}></div>
      <div 
        className={`absolute w-full h-full rounded-full border-4 border-t-transparent border-l-transparent bg-gradient-to-br ${colors[color]} animate-spin`}
        style={{ animationDuration: '1s' }}
      ></div>
      
      {/* Shopping bag icon */}
      <div className="relative z-10 flex items-center justify-center">
        <svg 
          className={`${size === 'small' ? 'w-6 h-6' : size === 'medium' ? 'w-8 h-8' : 'w-10 h-10'} text-orange-500`}
          fill="currentColor" 
          viewBox="0 0 24 24"
        >
          <path d="M12 2C8.13 2 5 5.13 5 9v2c0 3.87 3.13 7 7 7s7-3.13 7-7V9c0-3.87-3.13-7-7-7zm0 16c-4.41 0-8-3.59-8-8V9c0-4.41 3.59-8 8-8s8 3.59 8 8v1c0 4.41-3.59 8-8 8z"/>
          <path d="M12 6c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2s2-.9 2-2V8c0-1.1-.9-2-2-2z"/>
        </svg>
      </div>
    </div>
  );

  // Professional bouncing dots loader
  const DotsLoader = () => (
    <div className="flex items-center justify-center space-x-2">
      {[0, 1, 2].map((dot) => (
        <div
          key={dot}
          className={`${size === 'small' ? 'w-2 h-2' : size === 'medium' ? 'w-3 h-3' : 'w-4 h-4'} bg-gradient-to-br ${colors[color]} rounded-full ${animated ? 'animate-bounce' : ''}`}
          style={{
            animationDuration: '0.6s',
            animationDelay: `${dot * 0.15}s`,
            animationIterationCount: 'infinite'
          }}
        ></div>
      ))}
    </div>
  );

  // Pulse loader with Daraz logo
  const PulseLoader = () => (
    <div className="relative flex items-center justify-center">
      <div 
        className={`${sizes[size]} bg-gradient-to-br ${colors[color]} rounded-full ${animated ? 'animate-ping' : ''} opacity-75 absolute`}
        style={{ animationDuration: '1.5s' }}
      ></div>
      <div className={`${sizes[size]} bg-gradient-to-br ${colors[color]} rounded-full flex items-center justify-center relative z-10`}>
        <span className="text-xl font-bold text-white">D</span>
      </div>
    </div>
  );

  // E-commerce skeleton loader
  const SkeletonLoader = () => (
    <div className="w-64 space-y-3">
      {/* Image skeleton */}
      <div className="w-full h-32 bg-gray-200 rounded-lg animate-pulse"></div>
      
      {/* Text skeletons */}
      <div className="space-y-2">
        <div className="w-3/4 h-4 bg-gray-200 rounded animate-pulse"></div>
        <div className="w-1/2 h-4 bg-gray-200 rounded animate-pulse"></div>
      </div>
      
      {/* Price skeleton */}
      <div className="flex items-center space-x-2">
        <div className="w-20 h-6 bg-gray-200 rounded animate-pulse"></div>
        <div className="w-16 h-4 bg-gray-200 rounded animate-pulse"></div>
      </div>
      
      {/* Rating skeleton */}
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <div key={star} className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
        ))}
      </div>
    </div>
  );

  // Daraz Flash Sale style loader
  const FlashSaleLoader = () => (
    <div className="flex flex-col items-center space-y-3">
      {/* Timer style loader */}
      <div className="flex items-center space-x-2">
        <div className={`${sizes[size]} flex items-center justify-center`}>
          <div className="relative w-full h-full">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="8"
              />
              {/* Animated progress circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={`url(#gradient-${color})`}
                strokeWidth="8"
                strokeLinecap="round"
                className={animated ? 'animate-spin' : ''}
                style={{
                  strokeDasharray: `${2 * Math.PI * 45}`,
                  strokeDashoffset: `${2 * Math.PI * 45 * 0.25}`,
                  transformOrigin: 'center',
                  animationDuration: '2s'
                }}
              />
              <defs>
                <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#facc15" />
                </linearGradient>
              </defs>
            </svg>
            
            {/* Center text */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-orange-500">FLASH</span>
            </div>
          </div>
        </div>
      </div>
      
      {text && (
        <div className="text-sm font-medium text-gray-600 animate-pulse">
          {text}
        </div>
      )}
    </div>
  );

  const getLoader = () => {
    switch(type) {
      case 'spinner':
        return <SpinnerLoader />;
      case 'dots':
        return <DotsLoader />;
      case 'pulse':
        return <PulseLoader />;
      case 'skeleton':
        return <SkeletonLoader />;
      case 'flashsale':
        return <FlashSaleLoader />;
      default:
        return <SpinnerLoader />;
    }
  };

  const loader = (
    <div className="flex flex-col items-center justify-center">
      {getLoader()}
      {text && type !== 'flashsale' && (
        <p className={`mt-4 text-gray-600 font-medium ${animated ? 'animate-pulse' : ''}`}>
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-90 backdrop-blur-sm">
        <div className="p-8 bg-white shadow-xl rounded-2xl">
          {loader}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-10">
      {loader}
    </div>
  );
};

// Example usage component
export const DarazProductCardSkeleton = () => (
  <div className="w-64 p-4 bg-white rounded-lg shadow-md">
    <Loading type="skeleton" size="medium" animated={true} />
  </div>
);

export const DarazFlashSaleBanner = () => (
  <div className="p-6 rounded-lg bg-gradient-to-r from-orange-500 to-yellow-500">
    <Loading 
      type="flashsale" 
      color="orange" 
      text="Flash Sale Ending Soon!" 
      fullScreen={false}
    />
  </div>
);

export default Loading;