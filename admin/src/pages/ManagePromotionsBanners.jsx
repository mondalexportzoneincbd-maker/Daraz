import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '../utils/axiosConfig';
import { toast } from 'react-toastify';
import { BACKEND_URL } from '../constants/appConstants';
import {
  Megaphone,
  Image,
  Tag,
  Calendar,
  Link2,
  Type,
  AlignLeft,
  Palette,
  Hash,
  ToggleLeft,
  ToggleRight,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  Clock,
  TrendingUp,
  Star,
  Sparkles,
  Globe,
  Smartphone,
  Monitor,
  Layers,
  Move,
  Save,
  Zap
} from 'lucide-react';

const initialForm = {
  type: 'banner',
  title: '',
  subtitle: '',
  description: '',
  imageUrl: '',
  mobileImageUrl: '',
  link: '/collections',
  buttonText: 'Shop Now',
  bgColor: 'from-orange-500 to-rose-500',
  textColor: 'text-white',
  promoCode: '',
  discountText: '',
  sortOrder: 0,
  isActive: true,
  startDate: '',
  endDate: ''
};

const gradientPresets = [
  { name: 'Sunset', value: 'from-orange-500 to-rose-500' },
  { name: 'Ocean', value: 'from-blue-500 to-cyan-500' },
  { name: 'Purple Haze', value: 'from-purple-500 to-pink-500' },
  { name: 'Forest', value: 'from-green-500 to-emerald-500' },
  { name: 'Fire', value: 'from-red-500 to-orange-500' },
  { name: 'Midnight', value: 'from-indigo-500 to-purple-500' },
  { name: 'Teal', value: 'from-teal-500 to-blue-500' },
  { name: 'Coral', value: 'from-rose-500 to-red-500' }
];

const ManagePromotionsBanners = ({ token }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [previewImage, setPreviewImage] = useState(null);
  const [previewMobileImage, setPreviewMobileImage] = useState(null);
  const [expandedItem, setExpandedItem] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const headers = useMemo(() => (token ? { Authorization: `Bearer ${token}` } : {}), [token]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(`${BACKEND_URL}/api/promotions/admin`, { headers });
      if (res.data.success) setItems(res.data.items || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load promotions/banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    if (form.imageUrl) {
      setPreviewImage(form.imageUrl);
    }
    if (form.mobileImageUrl) {
      setPreviewMobileImage(form.mobileImageUrl);
    }
  }, [form.imageUrl, form.mobileImageUrl]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setPreviewImage(null);
    setPreviewMobileImage(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        sortOrder: Number(form.sortOrder) || 0
      };
      const url = editingId
        ? `${BACKEND_URL}/api/promotions/admin/${editingId}`
        : `${BACKEND_URL}/api/promotions/admin`;
      const method = editingId ? 'put' : 'post';

      const res = await axiosInstance[method](url, payload, { headers });
      if (res.data.success) {
        toast.success(editingId ? 'Updated successfully' : 'Created successfully');
        resetForm();
        fetchItems();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (item) => {
    setEditingId(item._id);
    setForm({
      ...initialForm,
      ...item,
      startDate: item.startDate ? item.startDate.slice(0, 10) : '',
      endDate: item.endDate ? item.endDate.slice(0, 10) : ''
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      const res = await axiosInstance.delete(`${BACKEND_URL}/api/promotions/admin/${id}`, { headers });
      if (res.data.success) {
        toast.success('Deleted successfully');
        fetchItems();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Delete failed');
    }
  };

  const onToggleActive = async (item) => {
    try {
      const res = await axiosInstance.put(
        `${BACKEND_URL}/api/promotions/admin/${item._id}`,
        { ...item, isActive: !item.isActive },
        { headers }
      );
      if (res.data.success) {
        toast.success(`Item ${item.isActive ? 'disabled' : 'enabled'}`);
        fetchItems();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Status update failed');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No end date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isExpired = (endDate) => {
    if (!endDate) return false;
    return new Date(endDate) < new Date();
  };

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const stats = {
    total: items.length,
    active: items.filter(i => i.isActive).length,
    banners: items.filter(i => i.type === 'banner').length,
    promotions: items.filter(i => i.type === 'promotion').length
  };

  const PromotionCard = ({ item }) => {
    const isExpanded = expandedItem === item._id;
    const expired = isExpired(item.endDate);

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md"
      >
        <div className="relative">
          {/* Preview Banner */}
          <div className={`bg-gradient-to-r ${item.bgColor} p-4 rounded-t-xl`}>
            <div className="flex items-center justify-between">
              <div>
                {item.discountText && (
                  <span className="inline-block px-2 py-1 mb-2 text-xs font-bold text-white rounded-lg bg-white/20">
                    {item.discountText}
                  </span>
                )}
                <h3 className={`text-xl font-bold ${item.textColor}`}>{item.title}</h3>
                {item.subtitle && <p className={`text-sm ${item.textColor} opacity-90`}>{item.subtitle}</p>}
                {item.buttonText && (
                  <button className={`mt-3 px-4 py-1.5 text-sm font-medium rounded-lg bg-white/20 ${item.textColor} hover:bg-white/30 transition-colors`}>
                    {item.buttonText}
                  </button>
                )}
              </div>
              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.title} className="hidden object-cover w-20 h-20 rounded-lg shadow-md sm:block" />
              )}
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${item.type === 'banner' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                    {item.type === 'banner' ? 'Banner' : 'Promotion'}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {item.isActive ? <Check size={10} /> : <X size={10} />}
                    {item.isActive ? 'Active' : 'Inactive'}
                  </span>
                  {expired && item.isActive && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-700">
                      <AlertCircle size={10} />
                      Expired
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-600 line-clamp-2">{item.description || 'No description'}</p>

                <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-500">
                  {item.promoCode && (
                    <span className="flex items-center gap-1">
                      <Tag size={12} />
                      Code: {item.promoCode}
                    </span>
                  )}
                  {item.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {formatDate(item.startDate)} → {formatDate(item.endDate)}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Move size={12} />
                    Order: {item.sortOrder}
                  </span>
                </div>
              </div>

              <div className="flex gap-1">
                <button
                  onClick={() => onToggleActive(item)}
                  className={`p-1.5 rounded-lg transition-colors ${item.isActive ? 'text-gray-400 hover:text-gray-600' : 'text-green-600 hover:text-green-700'}`}
                  title={item.isActive ? 'Disable' : 'Enable'}
                >
                  {item.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                <button
                  onClick={() => onEdit(item)}
                  className="p-1.5 text-amber-600 rounded-lg hover:bg-amber-50 transition-colors"
                  title="Edit"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => onDelete(item._id)}
                  className="p-1.5 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
                <button
                  onClick={() => setExpandedItem(isExpanded ? null : item._id)}
                  className="p-1.5 text-gray-400 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="pt-4 mt-4 border-t border-gray-100"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="p-3 rounded-lg bg-gray-50">
                      <p className="mb-1 text-xs font-medium text-gray-500">Images</p>
                      <div className="flex gap-2">
                        {item.imageUrl && (
                          <img src={item.imageUrl} alt="Desktop" className="object-cover w-16 h-12 rounded" />
                        )}
                        {item.mobileImageUrl && (
                          <img src={item.mobileImageUrl} alt="Mobile" className="object-cover w-12 h-12 rounded" />
                        )}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50">
                      <p className="mb-1 text-xs font-medium text-gray-500">CTA Link</p>
                      <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 break-all hover:underline">
                        {item.link}
                      </a>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50">
                      <p className="mb-1 text-xs font-medium text-gray-500">Gradient</p>
                      <div className={`w-full h-8 rounded-lg bg-gradient-to-r ${item.bgColor}`}></div>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50">
                      <p className="mb-1 text-xs font-medium text-gray-500">Text Color</p>
                      <div className={`px-3 py-1.5 rounded-lg ${item.textColor} bg-gray-800`}>
                        Preview
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <Megaphone className="text-blue-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Promotions & Banners</h1>
            </div>
            <p className="text-gray-600">Create and manage marketing campaigns, banners, and promotions</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(!showForm); }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white transition-all bg-blue-600 shadow-md rounded-xl hover:bg-blue-700"
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? 'Cancel' : 'Create New'}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
          <StatCard icon={Megaphone} label="Total Items" value={stats.total} color="bg-blue-600" />
          <StatCard icon={Eye} label="Active" value={stats.active} color="bg-green-600" />
          <StatCard icon={Image} label="Banners" value={stats.banners} color="bg-purple-600" />
          <StatCard icon={Tag} label="Promotions" value={stats.promotions} color="bg-orange-600" />
        </div>

        {/* Create/Edit Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="bg-white border border-gray-200 shadow-sm rounded-2xl">
                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-100 rounded-xl">
                      {editingId ? <Edit size={18} className="text-blue-600" /> : <Zap size={18} className="text-blue-600" />}
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {editingId ? 'Edit Item' : 'Create New Item'}
                    </h2>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
                      <div className="flex gap-3 p-1 bg-gray-100 rounded-xl w-fit">
                        <button
                          type="button"
                          onClick={() => setForm(p => ({ ...p, type: 'banner' }))}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${form.type === 'banner' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'}`}
                        >
                          <Image size={16} />
                          Banner
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm(p => ({ ...p, type: 'promotion' }))}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${form.type === 'promotion' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'}`}
                        >
                          <Tag size={16} />
                          Promotion
                        </button>
                      </div>
                    </div>

                    {/* Sort Order */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Sort Order</label>
                      <input
                        type="number"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        value={form.sortOrder}
                        onChange={(e) => setForm(p => ({ ...p, sortOrder: e.target.value }))}
                        placeholder="0"
                      />
                    </div>

                    {/* Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
                      <input
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter title"
                        value={form.title}
                        onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
                        required
                      />
                    </div>

                    {/* Subtitle */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Subtitle</label>
                      <input
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter subtitle"
                        value={form.subtitle}
                        onChange={(e) => setForm(p => ({ ...p, subtitle: e.target.value }))}
                      />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                      <textarea
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder="Detailed description"
                        value={form.description}
                        onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                      />
                    </div>

                    {/* Desktop Image URL */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        <div className="flex items-center gap-1">
                          <Monitor size={14} />
                          Desktop Image URL *
                        </div>
                      </label>
                      <input
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="https://example.com/image.jpg"
                        value={form.imageUrl}
                        onChange={(e) => setForm(p => ({ ...p, imageUrl: e.target.value }))}
                        required
                      />
                      {previewImage && (
                        <div className="mt-2">
                          <img src={previewImage} alt="Preview" className="w-auto h-20 border border-gray-200 rounded-lg" />
                        </div>
                      )}
                    </div>

                    {/* Mobile Image URL */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        <div className="flex items-center gap-1">
                          <Smartphone size={14} />
                          Mobile Image URL
                        </div>
                      </label>
                      <input
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="https://example.com/mobile-image.jpg"
                        value={form.mobileImageUrl}
                        onChange={(e) => setForm(p => ({ ...p, mobileImageUrl: e.target.value }))}
                      />
                      {previewMobileImage && (
                        <div className="mt-2">
                          <img src={previewMobileImage} alt="Mobile Preview" className="w-auto h-20 border border-gray-200 rounded-lg" />
                        </div>
                      )}
                    </div>

                    {/* CTA Link */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">CTA Link</label>
                      <input
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="/collections or https://..."
                        value={form.link}
                        onChange={(e) => setForm(p => ({ ...p, link: e.target.value }))}
                      />
                    </div>

                    {/* Button Text */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Button Text</label>
                      <input
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="Shop Now"
                        value={form.buttonText}
                        onChange={(e) => setForm(p => ({ ...p, buttonText: e.target.value }))}
                      />
                    </div>

                    {/* Gradient Preset */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Gradient Background</label>
                      <select
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        value={form.bgColor}
                        onChange={(e) => setForm(p => ({ ...p, bgColor: e.target.value }))}
                      >
                        {gradientPresets.map(g => (
                          <option key={g.value} value={g.value}>{g.name}</option>
                        ))}
                      </select>
                      <div className={`mt-2 h-10 rounded-lg bg-gradient-to-r ${form.bgColor}`}></div>
                    </div>

                    {/* Text Color */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Text Color</label>
                      <select
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        value={form.textColor}
                        onChange={(e) => setForm(p => ({ ...p, textColor: e.target.value }))}
                      >
                        <option value="text-white">White</option>
                        <option value="text-gray-900">Dark</option>
                        <option value="text-gray-700">Gray</option>
                      </select>
                    </div>

                    {/* Promo Code */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Promo Code</label>
                      <input
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="SUMMER25"
                        value={form.promoCode}
                        onChange={(e) => setForm(p => ({ ...p, promoCode: e.target.value }))}
                      />
                    </div>

                    {/* Discount Text */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Discount Text</label>
                      <input
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="35% OFF"
                        value={form.discountText}
                        onChange={(e) => setForm(p => ({ ...p, discountText: e.target.value }))}
                      />
                    </div>

                    {/* Start Date */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Date</label>
                      <input
                        type="date"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        value={form.startDate}
                        onChange={(e) => setForm(p => ({ ...p, startDate: e.target.value }))}
                      />
                    </div>

                    {/* End Date */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">End Date</label>
                      <input
                        type="date"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        value={form.endDate}
                        onChange={(e) => setForm(p => ({ ...p, endDate: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Active Toggle */}
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setForm(p => ({ ...p, isActive: !p.isActive }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${form.isActive ? 'bg-green-600' : 'bg-gray-300'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <span className="text-sm text-gray-700">{form.isActive ? 'Active' : 'Inactive'}</span>
                  </div>

                  {/* Form Actions */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 shadow-sm"
                    >
                      {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                      {saving ? 'Saving...' : editingId ? 'Update Item' : 'Create Item'}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Items List */}
        <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 rounded-xl">
                  <Layers size={18} className="text-purple-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Existing Items</h2>
                <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                  {items.length} items
                </span>
              </div>
              <button onClick={fetchItems} className="p-2 text-gray-400 transition-colors hover:text-gray-600">
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="text-blue-500 animate-spin" size={32} />
                <p className="mt-3 text-gray-500">Loading items...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Megaphone size={48} className="mb-3 text-gray-300" />
                <p className="text-gray-500">No banners or promotions found</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="px-4 py-2 mt-4 text-sm font-medium text-blue-600 rounded-lg bg-blue-50 hover:bg-blue-100"
                >
                  Create your first item
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <PromotionCard key={item._id} item={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagePromotionsBanners;