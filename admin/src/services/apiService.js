// services/apiService.js
import axiosInstance from '../utils/axiosConfig';
import { BACKEND_URL } from '../constants/appConstants';

class ApiService {
  constructor() {
    this.baseURL = BACKEND_URL;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    try {
      const response = await axiosInstance({
        url: endpoint,
        ...options
      });
      return response.data;
    } catch (error) {
      // Error is already handled by axios interceptor
      // Just rethrow for component-level handling if needed
      throw error;
    }
  }

  // Admin API methods - FIXED PATHS
  admin = {
    // Login admin - UPDATED to match backend route
    login: (credentials) =>
      this.request('/api/user/admin', {
        method: 'POST',
        data: credentials
      }),

    // Verify admin token
    verify: () =>
      this.request('/api/user/is-auth', {
        method: 'POST'
      }),

    getAdminAccounts: () =>
      this.request('/api/user/admin/accounts', {
        method: 'GET'
      }),

    createAdminAccount: (payload) =>
      this.request('/api/user/admin/accounts', {
        method: 'POST',
        data: payload
      }),

    deleteAdminAccount: (adminId) =>
      this.request(`/api/user/admin/accounts/${adminId}`, {
        method: 'DELETE'
      }),

    // Get all users
    getUsers: () =>
      this.request('/api/admin/users', {
        method: 'GET'
      }),

    // Ban user
    banUser: (userId) =>
      this.request(`/api/admin/ban/${userId}`, {
        method: 'POST'
      }),

    // Unban user
    unbanUser: (userId) =>
      this.request(`/api/admin/unban/${userId}`, {
        method: 'POST'
      }),

    // Dashboard stats
    getDashboardStats: () =>
      this.request('/api/admin/stats', {
        method: 'GET'
      }),

    // Get all orders
    getOrders: () =>
      this.request('/api/admin/orders', {
        method: 'GET'
      }),

    // Update order
    updateOrder: (orderId, data) =>
      this.request(`/api/admin/order/${orderId}`, {
        method: 'PUT',
        data
      }),

    // Get products
    getProducts: () =>
      this.request('/api/admin/products', {
        method: 'GET'
      }),

    // Update product
    updateProduct: (productId, data) =>
      this.request(`/api/admin/product/${productId}`, {
        method: 'PUT',
        data
      }),

    // Delete product
    deleteProduct: (productId) =>
      this.request('/api/product/remove', {
        method: 'POST',
        data: { productId }
      })
  };

  // Seller API methods
  seller = {
    // For sellers to register
    register: (formData) =>
      this.request('/api/seller/register', {
        method: 'POST',
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }),

    // Check seller status
    getStatus: () =>
      this.request('/api/seller/status', {
        method: 'GET'
      }),

    // Get seller dashboard
    getDashboard: () =>
      this.request('/api/seller/dashboard', {
        method: 'GET'
      }),

    // Seller products
    getProducts: () =>
      this.request('/api/seller/products', {
        method: 'GET'
      }),

    addProduct: (productData) =>
      this.request('/api/seller/products', {
        method: 'POST',
        data: productData,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }),

    updateProduct: (id, productData) =>
      this.request(`/api/seller/products/${id}`, {
        method: 'PUT',
        data: productData
      }),

    deleteProduct: (id) =>
      this.request(`/api/seller/products/${id}`, {
        method: 'DELETE'
      }),

    // Seller orders
    getOrders: () =>
      this.request('/api/seller/orders', {
        method: 'GET'
      }),

    updateOrderStatus: (orderId, status) =>
      this.request(`/api/seller/orders/${orderId}/status`, {
        method: 'PUT',
        data: { status }
      }),

    // Seller withdrawals
    requestWithdrawal: (amount) =>
      this.request('/api/seller/withdraw', {
        method: 'POST',
        data: { amount }
      }),

    getWithdrawalHistory: () =>
      this.request('/api/seller/withdrawals', {
        method: 'GET'
      }),

    // Admin review endpoints
    admin: {
      // Get applications by status
      getApplications: (status = 'pending') =>
        this.request(`/api/seller/admin/applications?status=${status}`, {
          method: 'GET'
        }),

      // Get single application
      getApplication: (id) =>
        this.request(`/api/seller/admin/applications/${id}`, {
          method: 'GET'
        }),

      // Review application (approve/reject)
      reviewApplication: (id, data) =>
        this.request(`/api/seller/admin/review/${id}`, {
          method: 'PUT',
          data
        }),

      // Remove seller role from an approved seller
      removeSellerRole: (id) =>
        this.request(`/api/seller/admin/remove/${id}`, {
          method: 'DELETE'
        }),
      purgeRemovedSeller: (id) =>
        this.request(`/api/seller/admin/remove/${id}/purge`, {
          method: 'DELETE'
        }),

      deactivateSellerRole: (id, data = {}) =>
        this.request(`/api/seller/admin/deactivate/${id}`, {
          method: 'PUT',
          data
        }),

      activateSellerRole: (id) =>
        this.request(`/api/seller/admin/activate/${id}`, {
          method: 'PUT'
        }),
      // Check if user is admin
      checkStatus: () =>
        this.request('/api/seller/admin/check-status', {
          method: 'GET'
        }),

      // Seller withdrawal management (admin)
      getWithdrawals: (status = 'all') =>
        this.request(`/api/seller/admin/withdrawals?status=${status}`, {
          method: 'GET'
        }),

      getAllApplications: () =>
        this.request('/api/seller/admin/applications?status=all', {
          method: 'GET'
        }),

      updateWithdrawalStatus: (sellerId, withdrawalId, payload) =>
        this.request(`/api/seller/admin/withdrawals/${sellerId}/${withdrawalId}`, {
          method: 'PUT',
          data: payload
        })
    }
  };

  // Product API methods
  products = {
    getAll: (params = {}) =>
      this.request('/api/product/list', {
        method: 'GET',
        params
      }),

    getById: (id) =>
      this.request(`/api/product/${id}`, {
        method: 'GET'
      }),

    create: (productData) =>
      this.request('/api/product/add', {
        method: 'POST',
        data: productData,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }),

    update: (id, productData) =>
      this.request(`/api/admin/product/${id}`, {
        method: 'PUT',
        data: productData
      }),

    delete: (id) =>
      this.request('/api/product/remove', {
        method: 'POST',
        data: { productId: id }
      })
  };

  // User API methods
  users = {
    register: (userData) =>
      this.request('/api/user/register', {
        method: 'POST',
        data: userData
      }),

    login: (credentials) =>
      this.request('/api/user/login', {
        method: 'POST',
        data: credentials
      }),

    logout: () =>
      this.request('/api/user/logout', {
        method: 'POST'
      }),

    getProfile: () =>
      this.request('/api/user/my-account/profile', {
        method: 'GET'
      }),

    updateProfile: (userData) =>
      this.request('/api/user/update-profile', {
        method: 'PUT',
        data: userData
      }),

    changePassword: (passwordData) =>
      this.request('/api/user/change-password', {
        method: 'POST',
        data: passwordData
      }),

    deleteAccount: () =>
      this.request('/api/user/delete-account', {
        method: 'DELETE'
      }),

    getLoginHistory: () =>
      this.request('/api/user/login-history', {
        method: 'GET'
      }),

    getAllForAdmin: () =>
      this.request('/api/admin/all-users', {
        method: 'GET'
      }),

    // Email verification
    sendVerifyOtp: () =>
      this.request('/api/user/send-verify-otp', {
        method: 'POST'
      }),

    verifyEmail: (otp) =>
      this.request('/api/user/verify-account', {
        method: 'POST',
        data: { otp }
      }),

    // Password reset
    sendResetOtp: (email) =>
      this.request('/api/user/send-reset-otp', {
        method: 'POST',
        data: { email }
      }),

    resetPassword: (data) =>
      this.request('/api/user/reset-password', {
        method: 'POST',
        data
      }),

    // Referral
    getReferralInfo: () =>
      this.request('/api/user/referral', {
        method: 'GET'
      }),

    // Loyalty points
    redeemLoyaltyPoints: (data) =>
      this.request('/api/user/redeem-loyalty', {
        method: 'POST',
        data
      }),

    // 2FA
    toggleTwoFactor: () =>
      this.request('/api/user/2fa/toggle', {
        method: 'POST'
      }),

    verify2FA: (token) =>
      this.request('/api/user/2fa/verify', {
        method: 'POST',
        data: { token }
      }),

    // Upload profile photo
    uploadPhoto: (formData) =>
      this.request('/api/user/upload-photo', {
        method: 'POST',
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
  };

  // Cart API methods
  cart = {
    get: () =>
      this.request('/api/cart', {
        method: 'GET'
      }),

    add: (productData) =>
      this.request('/api/cart', {
        method: 'POST',
        data: productData
      }),

    update: (itemId, quantity) =>
      this.request(`/api/cart/${itemId}`, {
        method: 'PUT',
        data: { quantity }
      }),

    remove: (itemId) =>
      this.request(`/api/cart/${itemId}`, {
        method: 'DELETE'
      }),

    clear: () =>
      this.request('/api/cart/clear', {
        method: 'DELETE'
      })
  };

  // Order API methods
  orders = {
    create: (orderData) =>
      this.request('/api/order', {
        method: 'POST',
        data: orderData
      }),

    get: (orderId) =>
      this.request(`/api/order/${orderId}`, {
        method: 'GET'
      }),

    getUserOrders: () =>
      this.request('/api/order/user', {
        method: 'GET'
      }),

    getAll: () =>
      this.request('/api/order', {
        method: 'GET'
      })
  };

  // Review API methods
  reviews = {
    create: (reviewData) =>
      this.request('/api/user/rate', {
        method: 'POST',
        data: reviewData
      }),

    getByProduct: (productId) =>
      this.request(`/api/review/product/${productId}`, {
        method: 'GET'
      }),

    getModerationQueue: (status = 'pending') =>
      this.request(`/api/review/moderation?status=${status}`, {
        method: 'GET'
      }),

    moderate: (reviewId, payload) =>
      this.request(`/api/review/moderation/${reviewId}`, {
        method: 'PATCH',
        data: payload
      })
  };

  // Contact API methods
  contact = {
    send: (messageData) =>
      this.request('/api/user/contact', {
        method: 'POST',
        data: messageData
      })
  };

  // Subscription API methods
  subscription = {
    subscribe: (email) =>
      this.request('/api/user/subscribe', {
        method: 'POST',
        data: { email }
      })
  };

  security = {
    getOverview: () =>
      this.request('/api/admin/security/overview', { method: 'GET' }),

    getActivityLogs: (params = {}) =>
      this.request('/api/admin/security/activity-logs', { method: 'GET', params }),

    getAdminActionLogs: (params = {}) =>
      this.request('/api/admin/security/admin-action-logs', { method: 'GET', params }),
  };

  sponsoredAds = {
    getSettings: () =>
      this.request('/api/sponsored-ads/settings', {
        method: 'GET'
      }),

    updateSettings: (data) =>
      this.request('/api/sponsored-ads/settings', {
        method: 'PATCH',
        data
      }),

    getCampaigns: () =>
      this.request('/api/sponsored-ads/all', {
        method: 'GET'
      }),

    updateCampaignStatus: (id, status) => {
      const endpoint = status === 'approved'
        ? `/api/sponsored-ads/${id}/approve`
        : `/api/sponsored-ads/${id}/reject`;

      return this.request(endpoint, {
        method: 'PATCH'
      });
    }
  };

  // Job applications API - ENHANCED with all necessary methods
  jobApplications = {
    // Get all applications with filters (admin only)
    getAll: (filters = {}) => {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.positionId) params.append('positionId', filters.positionId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.search) params.append('search', filters.search);
      
      const queryString = params.toString();
      const url = `/api/user/apply/admin/applications${queryString ? `?${queryString}` : ''}`;
      return this.request(url, { method: 'GET' });
    },

    // Get single application by ID (admin only)
    getById: (id) =>
      this.request(`/api/user/apply/admin/applications/${id}`, {
        method: 'GET'
      }),

    // Update application status (admin only)
    updateStatus: (id, data) =>
      this.request(`/api/user/apply/admin/applications/${id}/status`, {
        method: 'PUT',
        data
      }),

    // Delete application (admin only)
    delete: (id) =>
      this.request(`/api/user/apply/admin/applications/${id}`, {
        method: 'DELETE'
      }),

    // Get application statistics (admin only)
    getStats: () =>
      this.request('/api/user/apply/admin/stats', {
        method: 'GET'
      }),

    // Get available positions (public)
    getPositions: () =>
      this.request('/api/user/apply/positions', {
        method: 'GET'
      }),

    // Submit new application (user only)
    submit: (formData) =>
      this.request('/api/user/apply/submit', {
        method: 'POST',
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }),

    // Get my applications (user only)
    getMyApplications: () =>
      this.request('/api/user/apply/my-applications', {
        method: 'GET'
      }),

    // Export application as PDF (admin only)
    exportPDF: (id) =>
      this.request(`/api/user/apply/admin/applications/${id}/export`, {
        method: 'GET',
        responseType: 'blob'
      })
  };

  // Test backend connection
  testConnection = () =>
    this.request('/', {
      method: 'GET'
    });

  // Health check
  healthCheck = () =>
    this.request('/health', {
      method: 'GET'
    });

  // Refresh token
  refreshToken = () =>
    this.request('/api/user/auth/refresh', {
      method: 'POST'
    });

  // Check authentication status
  checkAuth = () =>
    this.request('/api/user/is-auth', {
      method: 'POST'
    });

  // Debug method to check all endpoints
  debugEndpoints = async () => {
    const endpoints = [
      '/api/product/list',
      '/api/product/add',
      '/api/product/remove',
      '/api/user/admin',
      '/api/user/is-auth',
      '/api/seller/status',
      '/api/seller/admin/applications',
      '/api/user/apply/positions',
      '/api/user/apply/admin/applications'
    ];

    const results = {};

    for (const endpoint of endpoints) {
      try {
        await axiosInstance.head(endpoint);
        results[endpoint] = 'reachable';
      } catch (error) {
        results[endpoint] = error.response?.status || 'unreachable';
      }
    }

    console.table(results);
    return results;
  };
}

// Create and export singleton instance
export const apiService = new ApiService();

// Also export individual methods for tree-shaking
export const {
  admin,
  seller,
  products,
  users,
  cart,
  orders,
  reviews,
  contact,
  subscription,
  sponsoredAds
} = apiService;

export default apiService;