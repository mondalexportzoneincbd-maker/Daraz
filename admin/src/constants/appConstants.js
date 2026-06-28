// Smart backend URL detection for both development and production
const getBackendUrl = () => {
  const hostname = window.location.hostname;
  
  // Development - localhost
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:4000';
  }
  
  // Production - replace with your ACTUAL deployed backend URL
  // ⚠️ REPLACE THIS WITH YOUR ACTUAL BACKEND URL ⚠️
  return 'https://mondal-export-zone-backend.onrender.com';
};

export const BACKEND_URL = getBackendUrl();
export const APP_NAME = 'Mondal Export Zone';
export const APP_VERSION = '1.0.0';

export const CURRENCY = '₹';
