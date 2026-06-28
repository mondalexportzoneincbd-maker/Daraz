import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import apiService from '../services/apiService';
import { getAdminLevelFromToken } from '../utils/adminAuth';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  UserPlus,
  UserMinus,
  Users,
  Mail,
  Lock,
  Key,
  Crown,
  Star,
  Award,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

const defaultForm = {
  name: '',
  email: '',
  password: '',
  adminLevel: 'sub_admin',
};

const AdminAccounts = ({ token }) => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedAdmin, setExpandedAdmin] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const adminLevel = useMemo(() => {
    return getAdminLevelFromToken(token);
  }, [token]);

  const isSuperAdmin = adminLevel === 'super_admin';

  const loadAdmins = async () => {
    try {
      setLoading(true);
      const response = await apiService.admin.getAdminAccounts();
      const payload = response?.data || response;
      setAdmins(payload?.admins || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load admins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!isSuperAdmin) {
      toast.error('Only super admin can create admin accounts');
      return;
    }

    if (!form.email || !form.password) {
      toast.error('Email and password are required');
      return;
    }

    try {
      setSaving(true);
      await apiService.admin.createAdminAccount(form);
      toast.success('Admin account created successfully');
      setForm(defaultForm);
      await loadAdmins();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to create admin account');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (adminId, level) => {
    if (!isSuperAdmin) {
      toast.error('Only super admin can remove admin accounts');
      return;
    }

    if (level === 'super_admin') {
      toast.error('Super admin account cannot be removed');
      return;
    }

    if (!window.confirm('Are you sure you want to remove this sub admin account?')) return;

    try {
      await apiService.admin.deleteAdminAccount(adminId);
      toast.success('Admin account removed successfully');
      await loadAdmins();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to remove admin account');
    }
  };

  const filteredAdmins = useMemo(() => {
    if (!searchTerm) return admins;
    const term = searchTerm.toLowerCase();
    return admins.filter(admin =>
      (admin.name || '').toLowerCase().includes(term) ||
      admin.email.toLowerCase().includes(term)
    );
  }, [admins, searchTerm]);

  const stats = {
    total: admins.length,
    superAdmins: admins.filter(a => a.adminLevel === 'super_admin').length,
    subAdmins: admins.filter(a => a.adminLevel === 'sub_admin').length
  };

  const StatCard = ({ icon: Icon, label, value, color, gradient }) => (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  const AdminCard = ({ admin }) => {
    const isExpanded = expandedAdmin === admin._id;
    const isSuper = admin.adminLevel === 'super_admin';
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all ${
          isSuper ? 'border-amber-200 ring-1 ring-amber-100' : 'border-gray-200'
        }`}
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${
                  isSuper ? 'from-amber-500 to-orange-500' : 'from-blue-500 to-indigo-500'
                } flex items-center justify-center shadow-md`}>
                  {isSuper ? (
                    <Crown size={22} className="text-white" />
                  ) : (
                    <Shield size={22} className="text-white" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{admin.name || 'Admin User'}</h3>
                    {isSuper && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
                        <Crown size={10} />
                        Super Admin
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{admin.email}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Role</p>
                  <p className="text-sm font-medium text-gray-900">{isSuper ? 'Super Administrator' : 'Sub Administrator'}</p>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Account ID</p>
                  <code className="font-mono text-xs text-gray-700">{admin._id.slice(-8)}</code>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Created</p>
                  <p className="text-xs text-gray-700">{admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : 'N/A'}</p>
                </div>
                <div className="p-2 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">Status</p>
                  <span className="inline-flex items-center gap-1 text-xs text-green-600">
                    <CheckCircle size={10} />
                    Active
                  </span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setExpandedAdmin(isExpanded ? null : admin._id)}
              className="p-1.5 text-gray-400 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
          
          {!isSuper && isSuperAdmin && (
            <div className="flex gap-2 pt-3 mt-4 border-t border-gray-100">
              <button
                onClick={() => handleDelete(admin._id, admin.adminLevel)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 size={14} />
                Remove Account
              </button>
            </div>
          )}
          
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
                    <p className="mb-1 text-xs font-medium text-gray-500">Permissions</p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle size={12} className="text-green-500" />
                        <span>{isSuper ? 'Full System Access' : 'Limited Panel Access'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle size={12} className="text-green-500" />
                        <span>{isSuper ? 'Create/Delete Admins' : 'View Only'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle size={12} className="text-green-500" />
                        <span>{isSuper ? 'All Settings Access' : 'Restricted Settings'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="mb-1 text-xs font-medium text-gray-500">Account Details</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Full Name:</span>
                        <span className="font-medium">{admin.name || 'Not set'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-medium">{admin.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Role Level:</span>
                        <span className="font-medium capitalize">{admin.adminLevel}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  const AdminTableRow = ({ admin }) => {
    const isSuper = admin.adminLevel === 'super_admin';
    
    return (
      <tr className="transition-colors border-b border-gray-100 hover:bg-gray-50/50">
        <td className="px-4 py-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${
              isSuper ? 'from-amber-500 to-orange-500' : 'from-blue-500 to-indigo-500'
            } flex items-center justify-center shadow-sm`}>
              {isSuper ? <Crown size={16} className="text-white" /> : <Shield size={16} className="text-white" />}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{admin.name || 'Admin User'}</p>
              <p className="text-xs text-gray-500">{admin.email}</p>
            </div>
          </div>
        </td>
        <td className="px-4 py-3">
          <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${
            isSuper ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {isSuper ? <Crown size={10} /> : <Shield size={10} />}
            {isSuper ? 'Super Admin' : 'Sub Admin'}
          </span>
        </td>
        <td className="px-4 py-3 text-sm text-gray-600">
          {admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : 'N/A'}
        </td>
        <td className="px-4 py-3">
          <span className="inline-flex items-center gap-1 text-xs text-green-600">
            <CheckCircle size={10} />
            Active
          </span>
        </td>
        {isSuperAdmin && (
          <td className="px-4 py-3">
            {!isSuper && (
              <button
                onClick={() => handleDelete(admin._id, admin.adminLevel)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 size={14} />
                Remove
              </button>
            )}
           </td>
        )}
       </tr>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/20 to-blue-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <Shield className="text-indigo-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Admin Management</h1>
            </div>
            <p className="text-gray-600">Manage administrator accounts and role-based access</p>
          </div>
          <button
            onClick={loadAdmins}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-3">
          <StatCard icon={Users} label="Total Admins" value={stats.total} color="bg-indigo-600" gradient="from-indigo-50 to-blue-50" />
          <StatCard icon={Crown} label="Super Admins" value={stats.superAdmins} color="bg-amber-600" gradient="from-amber-50 to-orange-50" />
          <StatCard icon={Shield} label="Sub Admins" value={stats.subAdmins} color="bg-blue-600" gradient="from-blue-50 to-cyan-50" />
        </div>

        {/* Admin Info Banner */}
        <div className="p-5 mb-8 border border-indigo-100 rounded-2xl bg-gradient-to-r from-indigo-50 to-blue-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <ShieldCheck size={20} className="text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Your Access Level</p>
              <p className="text-lg font-semibold text-indigo-700">
                {isSuperAdmin ? 'Super Administrator' : 'Sub Administrator'}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {isSuperAdmin 
                  ? 'You have full access to create and manage admin accounts' 
                  : 'You have view-only access to admin accounts'}
              </p>
            </div>
          </div>
        </div>

        {/* Create Admin Form - Only for Super Admin */}
        {isSuperAdmin && (
          <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-100 rounded-xl">
                  <UserPlus size={18} className="text-indigo-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Create New Admin Account</h2>
              </div>
            </div>

            <form onSubmit={handleCreate} className="p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Admin name"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                    disabled={saving}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="admin@example.com"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                    required
                    disabled={saving}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                    required
                    disabled={saving}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Admin Level</label>
                  <div className="flex gap-2">
                    <select
                      name="adminLevel"
                      value={form.adminLevel}
                      onChange={handleChange}
                      className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      disabled={saving}
                    >
                      <option value="sub_admin">Sub Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-sm"
                    >
                      {saving ? <RefreshCw size={16} className="animate-spin" /> : <UserPlus size={16} />}
                      {!saving && ' Create'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Admins List */}
        <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-100 rounded-xl">
                  <Users size={18} className="text-indigo-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Admin Accounts</h2>
                <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                  {filteredAdmins.length} admins
                </span>
              </div>
              
              <div className="relative">
                <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:w-64"
                />
              </div>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="text-indigo-500 animate-spin" size={32} />
                <p className="mt-3 text-gray-500">Loading admin accounts...</p>
              </div>
            ) : filteredAdmins.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Users size={48} className="mb-3 text-gray-300" />
                <p className="text-gray-500">No admin accounts found</p>
                {isSuperAdmin && (
                  <p className="mt-1 text-sm text-gray-400">Create your first admin account using the form above</p>
                )}
              </div>
            ) : (
              <>
                {/* Mobile View - Cards */}
                {isMobile ? (
                  <div className="space-y-3">
                    {filteredAdmins.map((admin) => (
                      <AdminCard key={admin._id} admin={admin} />
                    ))}
                  </div>
                ) : (
                  /* Desktop View - Table */
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50">
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Admin</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Role</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Created</th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Status</th>
                          {isSuperAdmin && <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Actions</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredAdmins.map((admin) => (
                          <AdminTableRow key={admin._id} admin={admin} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAccounts;