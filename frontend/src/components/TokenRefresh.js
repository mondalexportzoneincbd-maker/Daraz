// components/TokenRefresh.js
import { useContext, useEffect } from 'react';
import { ShopContext } from '../context/ShopContext';

const TokenRefresh = () => {
  const { token, refreshToken } = useContext(ShopContext);

  useEffect(() => {
    if (!token) return;

    // Refresh token 1 minute before expiration (assuming 7-day tokens)
    const refreshTime = 7 * 24 * 60 * 60 * 1000 - 60 * 1000; // 7 days minus 1 minute
    
    const timeout = setTimeout(() => {
      refreshToken().catch(error => {
        console.error('Scheduled token refresh failed:', error);
      });
    }, refreshTime);

    return () => clearTimeout(timeout);
  }, [token, refreshToken]);

  return null;
};

export default TokenRefresh;