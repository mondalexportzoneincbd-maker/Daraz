// components/SellerDashboard.jsx
import React, { useState, useContext, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { SellerContext } from '../context/SellerContext';
import { ShopContext } from '../context/ShopContext';
import { getImageUrl } from "../utils/imageHelper";
import {
  IoStorefront,
  IoBagHandle,
  IoStatsChart,
  IoAdd,
  IoTrash,
  IoCreate,
  IoClose,
  IoImageOutline,
  IoArrowBack,
  IoChevronDown,
  IoFilter,
  IoSearch,
  IoRefreshOutline,
  IoCheckmarkCircle,
  IoWarningOutline,
  IoRocket
} from 'react-icons/io5';
import {
  BsTruck,
  BsCheckCircle,
  BsClockHistory,
  BsCurrencyDollar,
  BsBoxSeam,
  BsGraphUp
} from 'react-icons/bs';
import { FaBoxes, FaShoppingBag, FaStar } from 'react-icons/fa';

// ── Mobile Bottom Navigation ──────────────────────────────────────────────────
const MobileDashboardNav = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'products', label: 'Products', icon: IoStorefront },
    { id: 'orders', label: 'Orders', icon: IoBagHandle },
    { id: 'analytics', label: 'Analytics', icon: IoStatsChart }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 md:hidden">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center rounded-t-lg px-3 py-2 transition-colors ${activeTab === tab.id
                ? 'border-t-2 border-orange-500 text-orange-500'
                : 'text-gray-600'
              }`}
          >
            <tab.icon size={22} />
            <span className="mt-1 text-[10px]">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// ── Product Modal (Horizontal Layout) ────────────────────────────────────────
const ProductModal = ({
  isOpen,
  editingProduct,
  productForm,
  setProductForm,
  imagePreviews,
  setImagePreviews,
  submitting,
  availableCategories,
  selectedCategory,
  availableSubcategories,
  onClose,
  onSubmit,
  onImageChange
}) => {
  const subcategoryOptionsId = 'seller-product-subcategory-options';

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        onClick={() => { if (!submitting) onClose(); }}
        role="presentation"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25 }}
          className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="seller-product-modal-title"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
            <h2 id="seller-product-modal-title" className="text-xl font-bold text-gray-900">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
            <button
              onClick={onClose}
              disabled={submitting}
              className="p-2 transition-colors rounded-lg hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Close product form"
            >
              <IoClose size={24} className="text-gray-500" />
            </button>
          </div>

          <form onSubmit={onSubmit} className="p-6">
            {/* Two Column Layout */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="block mb-1.5 text-sm font-medium text-gray-700">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
                    placeholder="e.g., Wireless Headphones"
                  />
                </div>

                <div>
                  <label className="block mb-1.5 text-sm font-medium text-gray-700">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    required
                    rows={4}
                    className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors resize-none"
                    placeholder="Describe your product..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-gray-700">
                      Price ($) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-gray-700">
                      Stock <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-1.5 text-sm font-medium text-gray-700">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value, subCategory: '' })}
                    required
                    className="w-full px-4 py-2.5 text-gray-900 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
                  >
                    <option value="">Select a category</option>
                    {availableCategories.map((category) => (
                      <option key={category._id || category.slug || category.name} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1.5 text-sm font-medium text-gray-700">
                    Subcategory
                  </label>
                  <input
                    type="text"
                    list={subcategoryOptionsId}
                    value={productForm.subCategory}
                    onChange={(e) => setProductForm({ ...productForm, subCategory: e.target.value })}
                    className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors disabled:cursor-not-allowed disabled:bg-gray-50"
                    placeholder={selectedCategory ? `Type or choose a subcategory` : 'Select a category first'}
                    disabled={!productForm.category}
                  />
                  <datalist id={subcategoryOptionsId}>
                    {availableSubcategories.map((sub) => (
                      <option key={sub._id || sub.slug || sub.name} value={sub.name} />
                    ))}
                  </datalist>
                  <p className="mt-1 text-xs text-gray-400">
                    You can create a new subcategory under the selected category.
                  </p>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <label className="block mb-1.5 text-sm font-medium text-gray-700">
                    Discount Type
                  </label>
                  <select
                    value={productForm.discountType}
                    onChange={(e) => setProductForm({ ...productForm, discountType: e.target.value, discountPrice: '', discountPercentage: '' })}
                    className="w-full px-4 py-2.5 text-gray-900 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
                  >
                    <option value="none">No discount</option>
                    <option value="price">Discount Price</option>
                    <option value="percentage">Discount Percentage</option>
                  </select>
                </div>

                {productForm.discountType === 'price' && (
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-gray-700">
                      Discount Price ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={productForm.discountPrice}
                      onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                      className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
                      placeholder="e.g., 19.99"
                    />
                  </div>
                )}

                {productForm.discountType === 'percentage' && (
                  <div>
                    <label className="block mb-1.5 text-sm font-medium text-gray-700">
                      Discount Percentage (%)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="99"
                      value={productForm.discountPercentage}
                      onChange={(e) => setProductForm({ ...productForm, discountPercentage: e.target.value })}
                      className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-colors"
                      placeholder="e.g., 15"
                    />
                  </div>
                )}

                <div>
                  <label className="block mb-1.5 text-sm font-medium text-gray-700">
                    Product Images
                  </label>
                  <div className="flex items-center justify-center p-6 transition-colors border-2 border-gray-300 border-dashed rounded-lg hover:border-orange-400">
                    <div className="text-center">
                      <IoImageOutline className="w-12 h-12 mx-auto text-gray-400" />
                      <div className="flex mt-4 text-sm text-gray-600">
                        <label htmlFor="file-upload" className="relative font-medium text-orange-600 rounded-md cursor-pointer hover:text-orange-500">
                          <span>Upload images</span>
                          <input
                            id="file-upload"
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={onImageChange}
                            className="sr-only"
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                    </div>
                  </div>
                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="object-cover w-full h-24 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const newPreviews = [...imagePreviews];
                              newPreviews.splice(index, 1);
                              setImagePreviews(newPreviews);
                              const newFiles = [...(productForm.images || [])];
                              newFiles.splice(index, 1);
                              setProductForm({ ...productForm, images: newFiles });
                            }}
                            className="absolute p-1 text-white transition-opacity bg-red-500 rounded-full opacity-0 group-hover:opacity-100 top-1 right-1 hover:bg-red-600"
                          >
                            <IoClose size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-6 mt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-6 py-3 text-sm font-semibold text-white transition-colors bg-orange-500 rounded-lg hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 border-2 border-white rounded-full animate-spin border-t-transparent" />
                    {editingProduct ? 'Updating...' : 'Adding...'}
                  </span>
                ) : (
                  editingProduct ? 'Update Product' : 'Add Product'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 px-6 py-3 text-sm font-semibold text-gray-700 transition-colors border border-gray-300 rounded-lg hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ── Order Details Modal ──────────────────────────────────────────────────────
const OrderDetailsModal = ({ order, isOpen, onClose, formatCurrency, getStatusColor }) => {
  if (!isOpen || !order) return null;

  const customerName = order.customer?.name || order.userId?.name || 'N/A';
  const customerEmail = order.customer?.email || order.userId?.email || 'N/A';
  const customerPhone = order.customer?.phone || order.userId?.phone || 'N/A';
  const address = order.address || {};
  const addressLine = [address.street, address.address, address.area].filter(Boolean).join(', ') || 'N/A';
  const cityLine = [address.city, address.state, address.country].filter(Boolean).join(', ') || 'N/A';
  const zipCode = address.zipCode || address.postalCode || 'N/A';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Order Details</h3>
              <p className="text-sm text-gray-500">Order #{order._id?.slice(-8) || 'N/A'}</p>
            </div>
            <button onClick={onClose} className="p-2 transition-colors rounded-lg hover:bg-gray-100">
              <IoClose size={24} className="text-gray-500" />
            </button>
          </div>

          <div className="p-6">
            {/* Status and Info Grid */}
            <div className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-4">
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-xs font-medium text-gray-500 uppercase">Status</p>
                <span className={`mt-1 inline-flex rounded-full px-3 py-1 text-sm font-medium ${getStatusColor(order.status)}`}>
                  {order.status || 'pending'}
                </span>
              </div>
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-xs font-medium text-gray-500 uppercase">Date</p>
                <p className="mt-1 font-medium text-gray-900">
                  {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'N/A'}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-xs font-medium text-gray-500 uppercase">Total Amount</p>
                <p className="mt-1 text-xl font-bold text-gray-900">
                  {formatCurrency(order.sellerAmount || order.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-xs font-medium text-gray-500 uppercase">Payment Method</p>
                <p className="mt-1 font-medium text-gray-900">{order.paymentMethod || 'N/A'}</p>
              </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Customer Information */}
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="mb-3 text-sm font-semibold text-gray-700">Customer Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex">
                    <span className="w-24 font-medium text-gray-500">Name:</span>
                    <span className="text-gray-900">{customerName}</span>
                  </div>
                  <div className="flex">
                    <span className="w-24 font-medium text-gray-500">Email:</span>
                    <span className="text-gray-900">{customerEmail}</span>
                  </div>
                  <div className="flex">
                    <span className="w-24 font-medium text-gray-500">Phone:</span>
                    <span className="text-gray-900">{customerPhone}</span>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="mb-3 text-sm font-semibold text-gray-700">Shipping Address</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex">
                    <span className="w-24 font-medium text-gray-500">Address:</span>
                    <span className="text-gray-900">{addressLine}</span>
                  </div>
                  <div className="flex">
                    <span className="w-24 font-medium text-gray-500">City:</span>
                    <span className="text-gray-900">{cityLine}</span>
                  </div>
                  <div className="flex">
                    <span className="w-24 font-medium text-gray-500">Zip Code:</span>
                    <span className="text-gray-900">{zipCode}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="mt-6">
              <h4 className="mb-3 text-sm font-semibold text-gray-700">Order Items</h4>
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-xs font-medium text-left text-gray-500 uppercase">Product</th>
                      <th className="px-4 py-3 text-xs font-medium text-right text-gray-500 uppercase">Qty</th>
                      <th className="px-4 py-3 text-xs font-medium text-right text-gray-500 uppercase">Price</th>
                      <th className="px-4 py-3 text-xs font-medium text-right text-gray-500 uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {(order.items || []).map((item, idx) => (
                      <tr key={`${item.productId || item._id || item.name}-${idx}`} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">{item.name || 'Item'}</td>
                        <td className="px-4 py-3 text-sm text-right text-gray-600">{item.quantity || 0}</td>
                        <td className="px-4 py-3 text-sm text-right text-gray-600">{formatCurrency(item.price || 0)}</td>
                        <td className="px-4 py-3 text-sm font-medium text-right text-gray-900">
                          {formatCurrency((item.price || 0) * (item.quantity || 0))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan="3" className="px-4 py-3 text-sm font-semibold text-right text-gray-700">Subtotal</td>
                      <td className="px-4 py-3 text-sm font-bold text-right text-gray-900">
                        {formatCurrency(order.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ── Delete Confirmation Modal ────────────────────────────────────────────────
const DeleteConfirmModal = ({ isOpen, productName, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        onClick={onCancel}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-md bg-white shadow-2xl rounded-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex items-center justify-center mx-auto mb-4 bg-red-100 rounded-full w-14 h-14">
              <IoWarningOutline className="text-red-600 w-7 h-7" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-center text-gray-900">Delete Product</h3>
            <p className="text-sm text-center text-gray-500">
              Are you sure you want to delete <span className="font-medium text-gray-700">"{productName}"</span>?<br />
              This action cannot be undone.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={onConfirm}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={onCancel}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ── Mobile Product Card ──────────────────────────────────────────────────────
const MobileProductCard = ({ product, onEdit, onDelete, formatCurrency }) => {
  return (
    <div className="p-4 mb-3 bg-white border border-gray-200 rounded-lg">
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          {(product.image?.length || product.images?.length) ? (
            <img
              src={getImageUrl(product.image?.[0] || product.images?.[0])}
              alt={product.name}
              loading="lazy"
              className="object-cover w-20 h-20 rounded-lg"
            />
          ) : (
            <div className="flex items-center justify-center w-20 h-20 bg-gray-100 rounded-lg">
              <IoImageOutline size={24} className="text-gray-400" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="mb-1 text-sm font-medium text-gray-900 truncate">
            {product.name}
          </h3>
          <p className="mb-2 text-xs text-gray-500">{product.category}</p>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-bold text-gray-900">
              {formatCurrency(product.price)}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-xs ${product.stock < 10 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
              }`}>
              Stock: {product.stock || 0}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <FaStar className="text-xs text-yellow-400" />
              <span className="text-xs text-gray-600">
                {product.averageRating?.toFixed(1) || '0.0'}
              </span>
              <span className="ml-1 text-xs text-gray-400">
                ({product.soldCount || 0} sold)
              </span>
            </div>

            <span className={`rounded-full px-2 py-0.5 text-xs ${product.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
              }`}>
              {product.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 pt-3 mt-3 border-t border-gray-200">
        <button
          onClick={() => onEdit(product)}
          className="flex items-center justify-center flex-1 gap-1 py-2 text-sm text-blue-600 transition-colors rounded-lg bg-blue-50 hover:bg-blue-100"
        >
          <IoCreate size={16} />
          Edit
        </button>
        <button
          onClick={() => onDelete(product._id)}
          className="flex items-center justify-center flex-1 gap-1 py-2 text-sm text-red-600 transition-colors rounded-lg bg-red-50 hover:bg-red-100"
        >
          <IoTrash size={16} />
          Delete
        </button>
      </div>
    </div>
  );
};

// ── Mobile Order Card ────────────────────────────────────────────────────────
const MobileOrderCard = ({ order, onStatusChange, formatCurrency, getStatusColor }) => {
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <div className="p-4 mb-3 bg-white border border-gray-200 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="font-mono text-xs text-gray-500">
            #{order._id?.slice(-8) || 'N/A'}
          </span>
          <p className="text-xs text-gray-500">
            {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
          </p>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowStatusMenu(!showStatusMenu)}
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${getStatusColor(order.status)}`}
          >
            {order.status || 'pending'}
            <IoChevronDown size={12} />
          </button>

          {showStatusMenu && (
            <div className="absolute right-0 z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg w-36">
              {statusOptions.map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    onStatusChange(order._id, status);
                    setShowStatusMenu(false);
                  }}
                  className={`block w-full px-4 py-2 text-left text-xs hover:bg-orange-50 ${order.status === status ? 'font-medium text-orange-600' : 'text-gray-700'
                    }`}
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mb-3">
        <p className="text-sm font-medium text-gray-900">{order.customer?.name || order.userId?.name || 'N/A'}</p>
        <p className="text-xs text-gray-500">{order.customer?.email || order.userId?.email || 'N/A'}</p>
        {order.customer?.phone && (
          <p className="text-xs text-gray-500">{order.customer.phone}</p>
        )}
      </div>

      <div className="mb-3">
        <p className="mb-2 text-xs font-medium text-gray-700">
          Items ({order.items?.length || 0})
        </p>
        {order.items?.slice(0, 2).map((item, idx) => (
          <div key={idx} className="flex items-center justify-between mb-1 text-xs">
            <span className="text-gray-600">
              {item.name} x{item.quantity}
            </span>
            <span className="text-gray-700">
              {formatCurrency(item.price * item.quantity)}
            </span>
          </div>
        ))}
        {order.items?.length > 2 && (
          <p className="mt-1 text-xs text-gray-400">
            +{order.items.length - 2} more items
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-gray-200">
        <p className="mb-1 text-xs text-gray-500">
          {order.address?.street || order.address?.address || order.address?.area || 'Address unavailable'}
        </p>
        <p className="mb-2 text-xs text-gray-500">
          Payment: {order.paymentMethod || 'N/A'}
        </p>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-sm font-medium text-gray-700">Total Amount</span>
        <span className="text-lg font-bold text-gray-900">
          {formatCurrency(order.sellerAmount || order.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0)}
        </span>
      </div>

      <div className="flex gap-2 mt-3">
        <button
          onClick={() => onStatusChange(order._id, 'shipped')}
          className="flex items-center justify-center flex-1 gap-1 py-2 text-sm text-blue-600 transition-colors rounded-lg bg-blue-50 hover:bg-blue-100"
        >
          <BsTruck size={14} />
          Ship
        </button>
        <button
          onClick={() => onStatusChange(order._id, 'delivered')}
          className="flex items-center justify-center flex-1 gap-1 py-2 text-sm text-green-600 transition-colors rounded-lg bg-green-50 hover:bg-green-100"
        >
          <BsCheckCircle size={14} />
          Deliver
        </button>
      </div>
    </div>
  );
};

// ── Analytics Component ──────────────────────────────────────────────────────
const Analytics = ({
  products,
  orders,
  earnings,
  formatCurrency,
  analyticsLoading,
  onRefresh,
  withdrawalMethod,
  setWithdrawalMethod,
  withdrawalAccount,
  setWithdrawalAccount,
  withdrawing,
  onWithdraw,
  withdrawalHistory,
  requires2FA,
  verificationCode,
  setVerificationCode,
  verifyingWithdrawal,
  onVerifyWithdrawal,
  onCancelVerification,
  sellerAnalytics
}) => {

  const metrics = useMemo(() => {
    const totalOrders = orders.length || 0;
    const totalProducts = products.length || 0;
    const deliveredOrders = orders.filter((o) => o.status === 'delivered');
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = activeOrders.reduce((sum, order) => sum + Number(order.sellerAmount || 0), 0);
    const averageOrderValue = activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0;
    const pendingPayout = Number(earnings?.pending || 0);
    const availableBalance = Number(earnings?.available || 0);
    const lifetimeEarnings = Number(earnings?.total || 0);

    const monthlyBreakdownMap = new Map();
    deliveredOrders.forEach((order) => {
      const date = new Date(order.createdAt || order.date || Date.now());
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const orderAmount = Number(order.sellerAmount || 0);
      monthlyBreakdownMap.set(monthKey, (monthlyBreakdownMap.get(monthKey) || 0) + orderAmount);
    });

    const monthlyBreakdown = Array.from(monthlyBreakdownMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([monthKey, amount]) => ({
        monthKey,
        monthLabel: new Date(`${monthKey}-01`).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }),
        amount
      }));

    const previousMonthAmount = monthlyBreakdown.length > 1 ? Number(monthlyBreakdown[monthlyBreakdown.length - 2].amount || 0) : 0;
    const currentMonthAmount = monthlyBreakdown.length > 0 ? Number(monthlyBreakdown[monthlyBreakdown.length - 1].amount || 0) : 0;
    const monthlyGrowth = previousMonthAmount > 0
      ? ((currentMonthAmount - previousMonthAmount) / previousMonthAmount) * 100
      : (currentMonthAmount > 0 ? 100 : 0);

    const productEarningMap = new Map();
    orders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const itemName = item.name || 'Unnamed Product';
        const itemTotal = Number(item.price || 0) * Number(item.quantity || 0);
        productEarningMap.set(itemName, (productEarningMap.get(itemName) || 0) + itemTotal);
      });
    });

    const topEarningProducts = Array.from(productEarningMap.entries())
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    return {
      totalOrders,
      totalProducts,
      averageOrderValue,
      deliveredOrders: deliveredOrders.length,
      activeOrders: activeOrders.length,
      pendingPayout,
      availableBalance,
      lifetimeEarnings,
      monthlyBreakdown,
      monthlyGrowth,
      topEarningProducts
    };
  }, [products, orders, earnings]);

  const metricCards = [
    {
      title: 'Total Earnings',
      value: formatCurrency(metrics.lifetimeEarnings),
      icon: FaShoppingBag,
      gradient: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50',
      iconBgLight: 'bg-blue-100',
      iconColor: 'text-blue-600',
      description: 'Lifetime delivered revenue'
    },
    {
      title: 'Total Products',
      value: metrics.totalProducts,
      icon: FaBoxes,
      gradient: 'from-purple-500 to-purple-600',
      bgLight: 'bg-purple-50',
      iconBgLight: 'bg-purple-100',
      iconColor: 'text-purple-600',
      description: 'Products in your store'
    },
    {
      title: 'Average Order Value',
      value: formatCurrency(metrics.averageOrderValue),
      icon: BsGraphUp,
      gradient: 'from-orange-500 to-orange-600',
      bgLight: 'bg-orange-50',
      iconBgLight: 'bg-orange-100',
      iconColor: 'text-orange-600',
      description: 'Avg. amount per order'
    },
    {
      title: 'Available Balance',
      value: formatCurrency(metrics.availableBalance),
      icon: BsCurrencyDollar,
      gradient: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-50',
      iconBgLight: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      description: 'Ready for withdrawal'
    },
    {
      title: 'Pending Earnings',
      value: formatCurrency(metrics.pendingPayout),
      icon: BsClockHistory,
      gradient: 'from-amber-500 to-amber-600',
      bgLight: 'bg-amber-50',
      iconBgLight: 'bg-amber-100',
      iconColor: 'text-amber-600',
      description: 'Will unlock after delivery'
    }
  ];

  const normalizeWithdrawalStatus = (status) => {
    const normalized = String(status || '').toLowerCase().trim();
    if (normalized === 'approved' || normalized === 'paid') return 'approved';
    if (normalized === 'rejected') return 'rejected';
    return 'pending_confirmation';
  };

  const withdrawalSummary = withdrawalHistory.reduce((acc, item) => {
    const normalizedStatus = normalizeWithdrawalStatus(item.status);
    acc[normalizedStatus] += 1;
    return acc;
  }, { approved: 0, rejected: 0, pending_confirmation: 0 });

  const getWithdrawalStatusLabel = (status) => {
    const normalized = normalizeWithdrawalStatus(status);
    if (normalized === 'approved') return 'Approved';
    if (normalized === 'rejected') return 'Rejected';
    return 'Pending Confirmation';
  };

  const revenueChart = sellerAnalytics?.revenueChart || [];
  const conversionRate = sellerAnalytics?.conversionRate || { percentage: 0, orders: 0, visits: 0 };
  const bestSellingProducts = sellerAnalytics?.bestSellingProducts || [];
  const customerInsights = sellerAnalytics?.customerInsights || {
    totalCustomers: 0,
    repeatCustomers: 0,
    repeatCustomerRate: 0,
    averageOrderValue: 0,
    topLocations: []
  };

  return (
    <div className="space-y-6">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {metricCards.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="relative overflow-hidden transition-all duration-300 bg-white border border-gray-100 shadow-sm group rounded-2xl hover:-translate-y-1 hover:shadow-xl"
            >
              <div className={`absolute top-0 left-0 h-1 w-full bg-gradient-to-r ${metric.gradient}`}></div>
              <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full ${metric.bgLight} opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100`}></div>

              <div className="relative p-5">
                <div className="flex items-start justify-between">
                  <div className={`rounded-xl ${metric.iconBgLight} p-2.5 transition-all duration-300 group-hover:scale-110 group-hover:shadow-sm`}>
                    <Icon className={`h-5 w-5 ${metric.iconColor}`} />
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-2xl font-bold tracking-tight text-gray-900">
                    {metric.value}
                  </p>
                </div>

                <div className="mt-2">
                  <p className="text-sm font-semibold text-gray-700">{metric.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-gray-400">{metric.description}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Withdraw Section */}
      <div className="relative overflow-hidden transition-all duration-200 bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-md">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-orange-600"></div>

        <div className="p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-900">Full Balance Withdraw</h3>
              </div>
              <p className="text-sm text-gray-500">
                Withdraw your complete available earnings via bKash, Nagad, Roket, or Bank.
                <span className="ml-1 inline-flex items-center rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">
                  10% commission applies
                </span>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100/50">
              <p className="text-xs font-medium tracking-wide text-orange-600 uppercase">Net Payout</p>
              <p className="text-2xl font-bold text-orange-600">
                {formatCurrency(Math.max(Number(earnings?.available || 0) * 0.9, 0))}
              </p>
              <p className="mt-1 text-xs text-orange-500/70">After 10% commission deduction</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-600">Withdrawal Method</label>
                <select
                  value={withdrawalMethod}
                  onChange={(e) => setWithdrawalMethod(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-900 transition-all duration-200 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  <option value="bkash">💳 bKash</option>
                  <option value="nagad">📱 Nagad</option>
                  <option value="roket">🚀 Roket</option>
                  <option value="bank">🏦 Bank Transfer</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-gray-600">Account Details</label>
                <input
                  type="text"
                  value={withdrawalAccount}
                  onChange={(e) => setWithdrawalAccount(e.target.value)}
                  placeholder="Enter account number / mobile number"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <button
              onClick={onWithdraw}
              disabled={withdrawing || Number(earnings?.available || 0) <= 0}
              className="relative w-full px-4 py-3 font-semibold text-white transition-all duration-200 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              {withdrawing ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing Withdrawal...
                </span>
              ) : (
                'Withdraw Full Balance'
              )}
            </button>

            {Number(earnings?.available || 0) <= 0 && (
              <div className="flex items-center gap-2 p-3 text-sm text-gray-500 rounded-lg bg-gray-50">
                <IoWarningOutline className="w-4 h-4" />
                No available balance to withdraw
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2FA Modal */}
      {requires2FA && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md mx-4">
            <div className="relative overflow-hidden bg-white border border-orange-200 shadow-2xl rounded-2xl">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-orange-600"></div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-full">
                      <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">2FA Verification Required</h3>
                      <p className="text-xs text-gray-500">Enter the verification code sent to your email</p>
                    </div>
                  </div>
                  <button
                    onClick={onCancelVerification}
                    className="p-1 text-gray-400 rounded-lg hover:bg-gray-100 hover:text-gray-600"
                  >
                    <IoClose size={20} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">Verification Code</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit code"
                      className="w-full px-4 py-3 font-mono text-2xl tracking-wider text-center text-gray-900 bg-white border border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                      autoFocus
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={onVerifyWithdrawal}
                      disabled={verifyingWithdrawal || verificationCode.length !== 6}
                      className="flex-1 rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2.5 font-semibold text-white transition-all duration-200 hover:from-green-600 hover:to-green-700 disabled:opacity-50"
                    >
                      {verifyingWithdrawal ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white rounded-full animate-spin border-t-transparent" />
                          Verifying...
                        </span>
                      ) : (
                        'Verify & Withdraw'
                      )}
                    </button>
                    <button
                      onClick={onCancelVerification}
                      disabled={verifyingWithdrawal}
                      className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 transition-all duration-200 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Withdrawal History */}
      <div className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Withdrawal History</h3>
              <p className="mt-1 text-sm text-gray-400">Your transaction overview</p>
            </div>
            <div className="flex items-center justify-center w-10 h-10 text-orange-500 rounded-full bg-orange-50">
              <BsCurrencyDollar className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="px-6 pt-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="relative p-4 overflow-hidden rounded-xl bg-amber-50">
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="rounded-lg bg-amber-100 p-1.5">
                    <BsClockHistory className="w-4 h-4 text-amber-600" />
                  </div>
                  <span className="text-2xl font-black text-amber-700">{withdrawalSummary.pending_confirmation}</span>
                </div>
                <p className="text-xs font-medium text-amber-600">Pending</p>
              </div>
            </div>

            <div className="relative p-4 overflow-hidden rounded-xl bg-emerald-50">
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="rounded-lg bg-emerald-100 p-1.5">
                    <IoCheckmarkCircle className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-2xl font-black text-emerald-700">{withdrawalSummary.approved}</span>
                </div>
                <p className="text-xs font-medium text-emerald-600">Approved</p>
              </div>
            </div>

            <div className="relative p-4 overflow-hidden rounded-xl bg-rose-50">
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="rounded-lg bg-rose-100 p-1.5">
                    <IoWarningOutline className="w-4 h-4 text-rose-600" />
                  </div>
                  <span className="text-2xl font-black text-rose-700">{withdrawalSummary.rejected}</span>
                </div>
                <p className="text-xs font-medium text-rose-600">Rejected</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 pt-4">
          {withdrawalHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="p-4 rounded-full bg-gray-50">
                <BsCurrencyDollar className="w-8 h-8 text-gray-300" />
              </div>
              <p className="mt-4 text-sm font-medium text-gray-400">No transactions yet</p>
              <p className="mt-1 text-xs text-gray-300">Your withdrawal history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {withdrawalHistory.map((item) => (
                <div
                  key={item._id}
                  className="relative p-4 transition-all duration-300 bg-white border border-gray-100 group rounded-xl hover:border-orange-100 hover:shadow-md"
                >
                  <div className={`absolute left-0 top-0 h-full w-1 rounded-l-xl transition-all duration-300 group-hover:w-1.5 ${item.status === 'pending' ? 'bg-amber-500' :
                      item.status === 'approved' ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}></div>

                  <div className="ml-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1.5 rounded-full bg-gray-50 px-3 py-1">
                          <BsCurrencyDollar className="w-3 h-3 text-gray-500" />
                          <span className="text-xs font-medium text-gray-700 uppercase">{item.method || 'N/A'}</span>
                        </div>

                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${item.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                            item.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${item.status === 'pending' ? 'bg-amber-500 animate-pulse' :
                              item.status === 'approved' ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}></span>
                          {getWithdrawalStatusLabel(item.status)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <BsClockHistory className="w-3 h-3" />
                        {item.requestedAt ? new Date(item.requestedAt).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>

                    {item.accountDetails && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <p className="text-xs text-gray-500 truncate">{item.accountDetails}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2 mt-3">
                      <div className="px-3 py-2 text-center rounded-lg bg-gray-50/50">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">Gross</p>
                        <p className="text-sm font-bold text-gray-700">{formatCurrency(item.grossAmount)}</p>
                      </div>
                      <div className="px-3 py-2 text-center rounded-lg bg-amber-50/30">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-amber-500">Commission</p>
                        <p className="text-sm font-bold text-amber-600">-{formatCurrency(item.commissionAmount)}</p>
                      </div>
                      <div className="px-3 py-2 text-center rounded-lg bg-emerald-50/30">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-emerald-500">Net Payout</p>
                        <p className="text-sm font-bold text-emerald-600">{formatCurrency(item.netAmount)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Earnings Trend */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="px-5 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900">Earnings Trend</h3>
            <button
              onClick={onRefresh}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-600 hover:bg-gray-50"
            >
              <IoRefreshOutline className={`h-3.5 w-3.5 ${analyticsLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="p-5">
          {metrics.monthlyBreakdown.length === 0 ? (
            <p className="py-8 text-sm text-center text-gray-400">No sales data yet</p>
          ) : (
            <div className="space-y-4">
              {metrics.monthlyBreakdown.map((entry) => {
                const maxAmount = Math.max(...metrics.monthlyBreakdown.map((item) => item.amount), 1);
                const percentage = Math.max(8, (entry.amount / maxAmount) * 100);
                return (
                  <div key={entry.monthKey}>
                    <div className="flex items-center justify-between mb-1 text-xs">
                      <span className="text-gray-600">{entry.monthLabel}</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(entry.amount)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full transition-all duration-500 bg-orange-500 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center justify-between pt-3 mt-4 text-sm border-t border-gray-100">
                <span className="text-gray-500">Month-over-month:</span>
                <span className={`font-semibold ${metrics.monthlyGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metrics.monthlyGrowth >= 0 ? '+' : ''}{metrics.monthlyGrowth.toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top Earning Products */}
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900">Top Earning Products</h3>
          <p className="mt-0.5 text-xs text-gray-400">Highest revenue contributors</p>
        </div>

        <div className="p-5">
          {metrics.topEarningProducts.length === 0 ? (
            <div className="py-8 text-center">
              <FaBoxes className="w-8 h-8 mx-auto text-gray-300" />
              <p className="mt-2 text-sm text-gray-400">No product earnings yet</p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {metrics.topEarningProducts.map((item, idx) => {
                  const maxAmount = Math.max(...metrics.topEarningProducts.map(p => p.amount));
                  const percentage = (item.amount / maxAmount) * 100;
                  return (
                    <div key={`${item.name}-${idx}`} className="relative">
                      <div
                        className="absolute inset-y-0 left-0 transition-all duration-500 rounded-lg bg-orange-50"
                        style={{ width: `${percentage}%` }}
                      ></div>
                      <div className="relative flex items-center justify-between px-3 py-2.5">
                        <div className="flex items-center gap-3">
                          <span className={`w-6 text-sm font-semibold ${idx === 0 ? 'text-orange-500' : idx === 1 ? 'text-gray-500' : idx === 2 ? 'text-amber-600' : 'text-gray-400'
                            }`}>
                            #{idx + 1}
                          </span>
                          <span className="text-sm text-gray-800">{item.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{formatCurrency(item.amount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pt-3 mt-4 border-t border-gray-100">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Total</span>
                  <span className="font-semibold text-gray-700">
                    {formatCurrency(metrics.topEarningProducts.reduce((sum, p) => sum + p.amount, 0))}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Analytics Dashboard Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Revenue Chart Card */}
        <div className="overflow-hidden transition-all duration-200 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="relative px-6 py-5 border-b border-gray-100">
            <div className="absolute top-0 left-0 w-16 h-1 rounded-tl-2xl bg-gradient-to-r from-orange-500 to-orange-400"></div>
            <h3 className="text-lg font-bold text-gray-900">Revenue Chart</h3>
            <p className="mt-1 text-sm text-gray-400">Last 30 days performance</p>
          </div>

          <div className="p-6">
            {revenueChart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <BsGraphUp className="w-8 h-8 text-gray-300" />
                <p className="mt-4 text-sm font-medium text-gray-400">No revenue data yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {revenueChart.slice(-8).map((entry) => {
                  const maxRevenue = Math.max(...revenueChart.slice(-8).map(e => e.revenue));
                  const percentage = maxRevenue > 0 ? (entry.revenue / maxRevenue) * 100 : 0;
                  return (
                    <div key={entry.date} className="group">
                      <div className="flex items-center justify-between mb-1 text-sm">
                        <span className="font-medium text-gray-600">{entry.date}</span>
                        <span className="font-semibold text-gray-900">{formatCurrency(entry.revenue)}</span>
                      </div>
                      <div className="relative h-2 overflow-hidden bg-gray-100 rounded-full">
                        <div
                          className="absolute inset-y-0 left-0 transition-all duration-700 rounded-full bg-gradient-to-r from-orange-500 to-orange-400"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Conversion Rate Card */}
        <div className="overflow-hidden transition-all duration-200 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="relative px-6 py-5 border-b border-gray-100">
            <div className="absolute top-0 left-0 w-16 h-1 rounded-tl-2xl bg-gradient-to-r from-emerald-500 to-emerald-400"></div>
            <h3 className="text-lg font-bold text-gray-900">Conversion Rate</h3>
          </div>

          <div className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-emerald-600">
                    {Number(conversionRate.percentage || 0).toFixed(2)}%
                  </span>
                  <span className="text-sm text-gray-400">conversion rate</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                    <span className="text-xs text-gray-500">{conversionRate.orders || 0} orders</span>
                  </div>
                  <span className="text-xs text-gray-400">/</span>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    <span className="text-xs text-gray-500">{conversionRate.visits || 0} visits</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Best-Selling Products Card */}
        <div className="overflow-hidden transition-all duration-200 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="relative px-6 py-5 border-b border-gray-100">
            <div className="absolute top-0 left-0 w-16 h-1 rounded-tl-2xl bg-gradient-to-r from-amber-500 to-amber-400"></div>
            <h3 className="text-lg font-bold text-gray-900">Best-Selling Products</h3>
            <p className="mt-1 text-sm text-gray-400">Top performers by revenue</p>
          </div>

          <div className="p-6">
            {bestSellingProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <FaStar className="w-8 h-8 text-gray-300" />
                <p className="mt-4 text-sm font-medium text-gray-400">No sales data yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bestSellingProducts.slice(0, 5).map((item, index) => {
                  const maxRevenue = Math.max(...bestSellingProducts.map(p => p.revenue));
                  const percentage = maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;
                  return (
                    <div
                      key={`${item.productId}-${index}`}
                      className="relative overflow-hidden transition-all duration-200 bg-white border border-gray-100 group rounded-xl hover:border-amber-100"
                    >
                      <div
                        className="absolute inset-y-0 left-0 transition-all duration-500 bg-gradient-to-r from-amber-50 to-amber-100/30"
                        style={{ width: `${percentage}%` }}
                      ></div>
                      <div className="relative flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-lg font-bold text-sm ${index === 0 ? 'bg-amber-500 text-white' :
                              index === 1 ? 'bg-gray-200 text-gray-700' :
                                index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'
                            }`}>
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{item.name}</p>
                            <p className="text-xs text-gray-400">{item.unitsSold} units sold</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">{formatCurrency(item.revenue)}</p>
                          {index === 0 && <p className="text-[10px] font-medium text-amber-500">Best Seller</p>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Customer Insights Card */}
        <div className="overflow-hidden transition-all duration-200 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="relative px-6 py-5 border-b border-gray-100">
            <div className="absolute top-0 left-0 w-16 h-1 rounded-tl-2xl bg-gradient-to-r from-blue-500 to-blue-400"></div>
            <h3 className="text-lg font-bold text-gray-900">Customer Insights</h3>
            <p className="mt-1 text-sm text-gray-400">Audience behavior & metrics</p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3 transition-all duration-200 border border-gray-100 rounded-xl bg-gradient-to-br from-gray-50 to-white">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500">Total Customers</p>
                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <p className="mt-1 text-2xl font-bold text-gray-900">{customerInsights.totalCustomers || 0}</p>
              </div>

              <div className="p-3 transition-all duration-200 border border-gray-100 rounded-xl bg-gradient-to-br from-gray-50 to-white">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500">Repeat Rate</p>
                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <p className="mt-1 text-2xl font-bold text-blue-600">{Number(customerInsights.repeatCustomerRate || 0).toFixed(1)}%</p>
              </div>

              <div className="p-3 transition-all duration-200 border border-gray-100 rounded-xl bg-gradient-to-br from-gray-50 to-white">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500">Repeat Customers</p>
                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="mt-1 text-2xl font-bold text-gray-900">{customerInsights.repeatCustomers || 0}</p>
              </div>

              <div className="p-3 transition-all duration-200 border border-gray-100 rounded-xl bg-gradient-to-br from-gray-50 to-white">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500">Avg Order Value</p>
                  <BsCurrencyDollar className="w-4 h-4 text-gray-400" />
                </div>
                <p className="mt-1 text-2xl font-bold text-emerald-600">{formatCurrency(customerInsights.averageOrderValue || 0)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Main SellerDashboard Component ───────────────────────────────────────────
const SellerDashboard = () => {
  const { dashboardData, fetchDashboardData, loading } = useContext(SellerContext);
  const { token, backendUrl } = useContext(ShopContext);

  const [activeTab, setActiveTab] = useState('products');
  const initialProductForm = useMemo(() => ({
    name: '',
    description: '',
    price: '',
    category: '',
    subCategory: '',
    stock: '',
    discountType: 'none',
    discountPrice: '',
    discountPercentage: '',
    images: []
  }), []);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(initialProductForm);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [earnings, setEarnings] = useState({ total: 0, available: 0, pending: 0, withdrawn: 0 });
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [withdrawalMethod, setWithdrawalMethod] = useState('bkash');
  const [withdrawalAccount, setWithdrawalAccount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawalHistory, setWithdrawalHistory] = useState([]);
  const [withdrawalVerificationToken, setWithdrawalVerificationToken] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verifyingWithdrawal, setVerifyingWithdrawal] = useState(false);
  const [sellerAnalytics, setSellerAnalytics] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);

  const selectedCategory = useMemo(
    () => availableCategories.find((cat) => cat.name === productForm.category),
    [availableCategories, productForm.category]
  );

  const availableSubcategories = selectedCategory?.subcategories || [];

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts();
    } else if (activeTab === 'orders') {
      fetchOrders();
      fetchReturnRequests();
    } else if (activeTab === 'analytics') {
      fetchAnalyticsData();
    }
  }, [activeTab]);

  useEffect(() => {
    fetchAvailableCategories();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const normalizeOrderStatus = (status) => {
    const normalized = String(status || '').toLowerCase().trim();
    if (normalized.includes('placed') || normalized.includes('pending')) return 'pending';
    if (normalized.includes('process')) return 'processing';
    if (normalized.includes('ship')) return 'shipped';
    if (normalized.includes('deliver')) return 'delivered';
    if (normalized.includes('cancel')) return 'cancelled';
    return 'pending';
  };

  const normalizeSellerOrders = (rawOrders = []) => {
    return rawOrders.map((order) => {
      const items = Array.isArray(order.sellerItems) ? order.sellerItems : (order.items || []);
      return {
        ...order,
        status: normalizeOrderStatus(order.status),
        items,
        createdAt: order.createdAt || order.date,
        sellerAmount: order.sellerAmount || items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 0)), 0),
        customer: order.customer || null
      };
    });
  };

  const fetchAnalyticsData = async () => {
    try {
      setAnalyticsLoading(true);
      const [productsRes, ordersRes, earningsRes, withdrawalsRes, analyticsRes] = await Promise.all([
        axios.get(`${backendUrl}/api/seller/products`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${backendUrl}/api/seller/orders`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${backendUrl}/api/seller/earnings`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${backendUrl}/api/seller/withdrawals`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${backendUrl}/api/seller/analytics/dashboard`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (productsRes.data.success) setProducts(productsRes.data.products || []);
      if (ordersRes.data.success) setOrders(normalizeSellerOrders(ordersRes.data.orders || []));
      if (earningsRes.data.success) setEarnings(earningsRes.data.earnings || { total: 0, available: 0, pending: 0, withdrawn: 0 });
      if (withdrawalsRes.data.success) setWithdrawalHistory(withdrawalsRes.data.withdrawals || []);
      if (analyticsRes.data?.success) setSellerAnalytics(analyticsRes.data.analytics || null);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      toast.error('Failed to fetch analytics data');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (Number(earnings?.available || 0) <= 0) {
      toast.error('No available balance to withdraw');
      return;
    }

    try {
      setWithdrawing(true);
      const payload = { method: withdrawalMethod, accountDetails: withdrawalAccount };
      const requestConfig = { headers: { Authorization: `Bearer ${token}` } };

      let response;
      try {
        response = await axios.post(`${backendUrl}/api/seller/withdraw`, payload, requestConfig);
      } catch (error) {
        if (error?.response?.status !== 404) throw error;
        response = await axios.post(`${backendUrl}/api/seller/withdraw-request`, payload, requestConfig);
      }

      if (response.data.success && response.data.requires2FA) {
        setWithdrawalVerificationToken(response.data.verificationToken || '');
        setRequires2FA(true);
        setVerificationCode('');
        toast.success('2FA code sent to your email. Enter the code to complete withdrawal.');
      } else if (response.data.success) {
        toast.success('Withdrawal request submitted successfully');
        fetchAnalyticsData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to request withdrawal');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleVerifyWithdrawal = async () => {
    if (!withdrawalVerificationToken) {
      toast.error('Verification session expired. Please request withdrawal again.');
      setRequires2FA(false);
      return;
    }

    if (verificationCode.length !== 6) {
      toast.error('Please enter the 6-digit verification code');
      return;
    }

    try {
      setVerifyingWithdrawal(true);
      const response = await axios.post(`${backendUrl}/api/seller/withdraw/verify`, {
        verificationToken: withdrawalVerificationToken,
        code: verificationCode
      }, { headers: { Authorization: `Bearer ${token}` } });

      if (response.data.success) {
        setEarnings(response.data.earnings || { total: 0, available: 0, pending: 0, withdrawn: 0 });
        setRequires2FA(false);
        setVerificationCode('');
        setWithdrawalVerificationToken('');
        toast.success(`Withdrawal requested successfully. Commission deducted: ${formatCurrency(response.data.withdrawal?.commissionAmount || 0)}`);
        fetchAnalyticsData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to verify withdrawal');
    } finally {
      setVerifyingWithdrawal(false);
    }
  };

  const handleCancelWithdrawalVerification = () => {
    setRequires2FA(false);
    setVerificationCode('');
    setWithdrawalVerificationToken('');
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/seller/products`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) setProducts(response.data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch products');
    }
  };

  const fetchAvailableCategories = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/categories`);
      if (response.data.success) setAvailableCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to fetch categories');
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/seller/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) setOrders(normalizeSellerOrders(response.data.orders || []));
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch orders');
    }
  };

  const fetchReturnRequests = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/seller/returns`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setReturnRequests(response.data.returns || []);
      }
    } catch (error) {
      console.error('Error fetching return requests:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch return requests');
    }
  };

  const resetProductForm = useCallback(() => {
    imagePreviews.forEach((preview) => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    });
    setProductForm(initialProductForm);
    setImagePreviews([]);
  }, [imagePreviews, initialProductForm]);

  const openAddProductModal = useCallback(() => {
    setEditingProduct(null);
    resetProductForm();
    setShowAddProduct(true);
  }, [resetProductForm]);

  const openEditProductModal = useCallback((product) => {
    imagePreviews.forEach((preview) => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    });
    setEditingProduct(product);
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      category: product.category || '',
      subCategory: product.subCategory || '',
      stock: product.stock || '',
      discountType: product.discountType || 'none',
      discountPrice: product.discountPrice || '',
      discountPercentage: product.discountPercentage || '',
      images: []
    });
    setImagePreviews((product.images || product.image || []).map((image) => getImageUrl(image)));
    setShowAddProduct(true);
  }, [imagePreviews]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    const maxFiles = 5;
    const maxSizeInBytes = 5 * 1024 * 1024;
    const acceptedFiles = files.slice(0, maxFiles).filter((file) => file.size <= maxSizeInBytes);

    if (files.length > maxFiles) toast.warning(`Only the first ${maxFiles} images will be uploaded`);
    if (acceptedFiles.length !== files.slice(0, maxFiles).length) toast.warning('Images larger than 5MB were skipped');

    imagePreviews.forEach((preview) => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    });

    setProductForm({ ...productForm, images: acceptedFiles });
    const previews = acceptedFiles.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
    e.target.value = '';
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', productForm.name);
      formData.append('description', productForm.description);
      formData.append('price', productForm.price);
      formData.append('category', productForm.category);
      formData.append('subCategory', productForm.subCategory);
      formData.append('stock', productForm.stock);
      formData.append('discountType', productForm.discountType);
      if (productForm.discountType === 'price' && productForm.discountPrice) formData.append('discountPrice', productForm.discountPrice);
      if (productForm.discountType === 'percentage' && productForm.discountPercentage) formData.append('discountPercentage', productForm.discountPercentage);
      if (productForm.images && productForm.images.length > 0) productForm.images.forEach((image) => formData.append('images', image));

      const response = await axios.post(`${backendUrl}/api/seller/products`, formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        toast.success('Product added successfully');
        setShowAddProduct(false);
        resetProductForm();
        fetchProducts();
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error adding product:', error);
      toast.error(error.response?.data?.message || 'Failed to add product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', productForm.name);
      formData.append('description', productForm.description);
      formData.append('price', productForm.price);
      formData.append('category', productForm.category);
      formData.append('subCategory', productForm.subCategory);
      formData.append('stock', productForm.stock);
      formData.append('discountType', productForm.discountType);
      if (productForm.discountType === 'price' && productForm.discountPrice) formData.append('discountPrice', productForm.discountPrice);
      if (productForm.discountType === 'percentage' && productForm.discountPercentage) formData.append('discountPercentage', productForm.discountPercentage);
      if (productForm.images?.length) productForm.images.forEach(file => formData.append('images', file));

      const response = await axios.put(`${backendUrl}/api/seller/products/${editingProduct._id}`, formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        toast.success('Product updated successfully');
        setShowAddProduct(false);
        setEditingProduct(null);
        resetProductForm();
        fetchProducts();
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error(error.response?.data?.message || 'Failed to update product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (productId) => {
    const product = products.find(p => p._id === productId);
    setProductToDelete(product);
    setShowDeleteConfirm(true);
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      const response = await axios.delete(`${backendUrl}/api/seller/products/${productToDelete._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        toast.success('Product deleted successfully');
        fetchProducts();
        fetchDashboardData();
        setShowDeleteConfirm(false);
        setProductToDelete(null);
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await axios.put(`${backendUrl}/api/seller/orders/${orderId}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        toast.success('Order status updated');
        fetchOrders();
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error(error.response?.data?.message || 'Failed to update order status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      processing: 'bg-blue-100 text-blue-800 border-blue-200',
      shipped: 'bg-purple-100 text-purple-800 border-purple-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (filterStatus === 'active') return product.isActive !== false;
    if (filterStatus === 'low-stock') return Number(product.stock || 0) < 10;
    return true;
  });

  const filteredOrders = filterStatus === 'all' ? orders : orders.filter(order => order.status === filterStatus);
  const activeOrdersCount = orders.length;

  const openOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowOrderDetailsModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-orange-500 rounded-full animate-spin border-t-transparent"></div>
          <p className="text-lg text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-gray-50 md:pb-0">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex items-center gap-3 mb-2">
            {isMobile && activeTab !== 'products' && (
              <button onClick={() => setActiveTab('products')} className="p-2 rounded-lg hover:bg-gray-200">
                <IoArrowBack size={20} />
              </button>
            )}
            <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
              {activeTab === 'products' ? 'My Products' : activeTab === 'orders' ? 'Order Management' : 'Analytics'}
            </h1>
          </div>
          <p className="text-sm text-gray-600 md:text-base">
            {activeTab === 'products' && `You have ${products.length} products in your store`}
            {activeTab === 'orders' && `You have ${orders.length} total orders`}
            {activeTab === 'analytics' && 'Track your store performance metrics'}
          </p>
        </div>

        {/* Desktop Tabs */}
        {!isMobile && (
          <div className="mb-6 border-b border-gray-200">
            <nav className="flex space-x-8">
              {[
                { id: 'products', label: 'Products', icon: IoStorefront },
                { id: 'orders', label: 'Orders', icon: IoBagHandle },
                { id: 'analytics', label: 'Analytics', icon: IoStatsChart }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 border-b-2 px-1 py-4 text-sm font-medium transition-colors ${activeTab === tab.id
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                >
                  <tab.icon className="text-lg" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <Analytics
            products={products}
            orders={orders}
            earnings={earnings}
            formatCurrency={formatCurrency}
            analyticsLoading={analyticsLoading}
            onRefresh={fetchAnalyticsData}
            withdrawalMethod={withdrawalMethod}
            setWithdrawalMethod={setWithdrawalMethod}
            withdrawalAccount={withdrawalAccount}
            setWithdrawalAccount={setWithdrawalAccount}
            withdrawing={withdrawing}
            onWithdraw={handleWithdraw}
            withdrawalHistory={withdrawalHistory}
            requires2FA={requires2FA}
            verificationCode={verificationCode}
            setVerificationCode={setVerificationCode}
            verifyingWithdrawal={verifyingWithdrawal}
            onVerifyWithdrawal={handleVerifyWithdrawal}
            onCancelVerification={handleCancelWithdrawalVerification}
            sellerAnalytics={sellerAnalytics}
          />
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div>
            {isMobile ? (
              <div className="mb-4">
                <div className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <IoSearch className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  </div>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="px-4 py-3 border border-gray-300 rounded-lg"
                  >
                    <IoFilter size={20} className="text-gray-600" />
                  </button>
                </div>

                {showFilters && (
                  <div className="p-4 mb-4 bg-white border border-gray-200 rounded-lg">
                    <h4 className="mb-3 text-sm font-medium">Filter Products</h4>
                    <div className="space-y-2">
                      <button onClick={() => setFilterStatus('all')} className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${filterStatus === 'all' ? 'bg-orange-100 text-orange-600' : 'hover:bg-gray-100'}`}>All Products</button>
                      <button onClick={() => setFilterStatus('active')} className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${filterStatus === 'active' ? 'bg-orange-100 text-orange-600' : 'hover:bg-gray-100'}`}>Active</button>
                      <button onClick={() => setFilterStatus('low-stock')} className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${filterStatus === 'low-stock' ? 'bg-orange-100 text-orange-600' : 'hover:bg-gray-100'}`}>Low Stock (&lt;10)</button>
                    </div>
                  </div>
                )}

                <button onClick={openAddProductModal} className="flex items-center justify-center w-full gap-2 py-3 text-white bg-orange-500 rounded-lg hover:bg-orange-600">
                  Add New Product
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4 mb-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
                    Your Products ({products.length})
                  </h2>
                  <button
                    onClick={openAddProductModal}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-orange-500 rounded-lg hover:bg-orange-600 transition-colors sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    <IoAdd size={16} className="sm:w-5 sm:h-5" />
                    <span className="hidden xs:inline">Add Product</span>
                    <span className="xs:hidden">Add</span>
                  </button>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <IoSearch className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full py-2 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500 sm:py-2.5"
                    />
                  </div>

                  <div className="flex gap-2 pb-1 overflow-x-auto sm:pb-0">
                    <button
                      onClick={() => setFilterStatus('all')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${filterStatus === 'all'
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilterStatus('active')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${filterStatus === 'active'
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      Active
                    </button>
                    <button
                      onClick={() => setFilterStatus('low-stock')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${filterStatus === 'low-stock'
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      Low Stock
                    </button>
                  </div>
                </div>
              </div>
            )}

            {products.length === 0 ? (
              <div className="p-8 text-center bg-white border border-gray-200 rounded-lg md:p-12">
                <FaBoxes className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="mb-2 text-lg font-medium">No products yet</h3>
                <p className="mb-4 text-sm text-gray-500">Get started by adding your first product</p>
                <button onClick={openAddProductModal} className="px-4 py-2 text-sm text-white bg-orange-500 rounded-lg hover:bg-orange-600">
                  Add Product
                </button>
              </div>
            ) : (
              <>
                {isMobile ? (
                  filteredProducts.map((product) => (
                    <MobileProductCard
                      key={product._id}
                      product={product}
                      onEdit={openEditProductModal}
                      onDelete={handleDeleteClick}
                      formatCurrency={formatCurrency}
                    />
                  ))
                ) : (
                  <div className="overflow-hidden bg-white border border-gray-200 rounded-lg">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Product</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Price</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Stock</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Sold</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Rating</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {filteredProducts.map((product) => (
                            <tr key={product._id} className="hover:bg-gray-50">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  {product.images && product.images.length > 0 ? (
                                    <img src={getImageUrl(product.images[0])} alt={product.name} loading="lazy" className="object-cover w-10 h-10 rounded" />
                                  ) : (
                                    <div className="w-10 h-10 bg-gray-200 rounded" />
                                  )}
                                  <div>
                                    <div className="text-sm font-medium">{product.name}</div>
                                    <div className="text-xs text-gray-500">{product.category}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 font-medium">{formatCurrency(product.price)}</td>
                              <td className="px-6 py-4">
                                <span className={product.stock < 10 ? 'text-red-600' : 'text-green-600'}>
                                  {product.stock || 0}
                                </span>
                              </td>
                              <td className="px-6 py-4">{product.soldCount || 0}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-1">
                                  <FaStar className="text-xs text-yellow-400" />
                                  <span>{product.averageRating?.toFixed(1) || '0.0'}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`rounded-full px-2 py-1 text-xs font-medium ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                  }`}>
                                  {product.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => openEditProductModal(product)}
                                    className="p-2 text-blue-600 rounded-lg hover:bg-blue-50"
                                  >
                                    <IoCreate className="text-lg" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteClick(product._id)}
                                    className="p-2 text-red-600 rounded-lg hover:bg-red-50"
                                  >
                                    <IoTrash className="text-lg" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Sponsor Banner */}
            <div className="mt-6 overflow-hidden shadow-md bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
              <div className="px-4 py-3 sm:px-5 sm:py-4">
                <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="text-lg text-white sm:text-2xl"><IoRocket /></span>
                    <div>
                      <p className="text-xs font-medium text-white sm:text-sm">
                        Sponsor a product & boost sales!
                      </p>
                      <p className="hidden text-xs text-white/80 sm:block">
                        Get featured placement and reach more customers
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/seller/sponsored-ads"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-600 transition-all duration-300 bg-white rounded-lg hover:bg-gray-50 hover:shadow-md whitespace-nowrap sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    Sponsor Now
                    <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            {isMobile && (
              <div className="flex gap-2 mb-4">
                <button onClick={() => setFilterStatus('all')} className={`flex-1 rounded-lg border px-3 py-2 text-sm ${filterStatus === 'all' ? 'border-orange-500 bg-orange-500 text-white' : 'border-gray-300 text-gray-600'
                  }`}>All</button>
                <button onClick={() => setFilterStatus('pending')} className={`flex-1 rounded-lg border px-3 py-2 text-sm ${filterStatus === 'pending' ? 'border-yellow-500 bg-yellow-500 text-white' : 'border-gray-300 text-gray-600'
                  }`}>Pending</button>
                <button onClick={() => setFilterStatus('processing')} className={`flex-1 rounded-lg border px-3 py-2 text-sm ${filterStatus === 'processing' ? 'border-blue-500 bg-blue-500 text-white' : 'border-gray-300 text-gray-600'
                  }`}>Processing</button>
              </div>
            )}

            {!isMobile && (
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 text-sm font-medium text-white bg-orange-500 border border-orange-500 rounded-lg">
                    Orders ({orders.length})
                  </button>
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="all">All Orders</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            )}

            {activeOrdersCount === 0 ? (
              <div className="p-8 text-center bg-white border border-gray-200 rounded-lg md:p-12">
                <FaShoppingBag className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="mb-2 text-lg font-medium">No orders yet</h3>
                <p className="text-sm text-gray-500">When customers place orders, they'll appear here</p>
              </div>
            ) : (
              <>
                {isMobile ? (
                  filteredOrders.map((order) => (
                    <div key={order._id}>
                      <MobileOrderCard
                        order={order}
                        onStatusChange={handleUpdateOrderStatus}
                        formatCurrency={formatCurrency}
                        getStatusColor={getStatusColor}
                      />
                      <button
                        onClick={() => openOrderDetails(order)}
                        className="w-full px-3 py-2 mb-4 text-sm font-medium text-orange-700 border border-orange-200 rounded-lg bg-orange-50 hover:bg-orange-100"
                      >
                        View Customer Details
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="overflow-hidden bg-white border border-gray-200 rounded-lg">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Order ID</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Customer</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Products</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Total</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {filteredOrders.map((order) => (
                            <tr key={order._id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-sm font-medium">#{order._id?.slice(-8) || 'N/A'}</td>
                              <td className="px-6 py-4">
                                <div className="text-sm">{order.customer?.name || order.userId?.name || 'N/A'}</div>
                                <div className="text-xs text-gray-500">{order.customer?.email || order.userId?.email || 'N/A'}</div>
                                {order.customer?.phone && (
                                  <div className="text-xs text-gray-500">{order.customer.phone}</div>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <div className="max-w-xs">
                                  {order.items?.slice(0, 2).map((item, idx) => (
                                    <div key={idx} className="text-xs">{item.name} x{item.quantity}</div>
                                  ))}
                                  {order.items?.length > 2 && (
                                    <div className="mt-1 text-xs text-gray-500">+{order.items.length - 2} more</div>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 font-medium">
                                {formatCurrency(order.sellerAmount || order.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0)}
                              </td>
                              <td className="px-6 py-4">
                                <select
                                  value={order.status || 'pending'}
                                  onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                                  className={`rounded-full border px-2 py-1 text-xs font-medium ${getStatusColor(order.status)} focus:outline-none focus:ring-2 focus:ring-orange-500`}
                                >
                                  <option value="pending">Pending</option>
                                  <option value="processing">Processing</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </td>
                              <td className="px-6 py-4 text-xs text-gray-500">
                                {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleUpdateOrderStatus(order._id, 'shipped')}
                                    className="p-2 text-blue-600 rounded-lg hover:bg-blue-50"
                                  >
                                    <BsTruck className="text-lg" />
                                  </button>
                                  <button
                                    onClick={() => handleUpdateOrderStatus(order._id, 'delivered')}
                                    className="p-2 text-green-600 rounded-lg hover:bg-green-50"
                                  >
                                    <BsCheckCircle className="text-lg" />
                                  </button>
                                  <button
                                    onClick={() => openOrderDetails(order)}
                                    className="px-2 py-1 text-xs font-medium text-orange-700 rounded-lg bg-orange-50 hover:bg-orange-100"
                                  >
                                    Details
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      {isMobile && <MobileDashboardNav activeTab={activeTab} setActiveTab={setActiveTab} />}

      {/* Product Modal */}
      <ProductModal
        isOpen={showAddProduct}
        editingProduct={editingProduct}
        productForm={productForm}
        setProductForm={setProductForm}
        imagePreviews={imagePreviews}
        setImagePreviews={setImagePreviews}
        submitting={submitting}
        availableCategories={availableCategories}
        selectedCategory={selectedCategory}
        availableSubcategories={availableSubcategories}
        onClose={() => {
          setShowAddProduct(false);
          setEditingProduct(null);
          resetProductForm();
        }}
        onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct}
        onImageChange={handleImageChange}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteConfirm}
        productName={productToDelete?.name}
        onConfirm={handleDeleteProduct}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setProductToDelete(null);
        }}
      />

      {/* Order Details Modal */}
      <OrderDetailsModal
        isOpen={showOrderDetailsModal}
        order={selectedOrder}
        onClose={() => {
          setShowOrderDetailsModal(false);
          setSelectedOrder(null);
        }}
        formatCurrency={formatCurrency}
        getStatusColor={getStatusColor}
      />
    </div>
  );
};

export default SellerDashboard;