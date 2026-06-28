import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axiosConfig from "../utils/axiosConfig";
import { toast } from "react-toastify";
import {
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  Tag,
  SortAsc,
  Eye,
  EyeOff,
  RefreshCw,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  FolderTree,
  Package,
  List,
  Grid,
  Layers,
  Hash,
  CheckCircle,
  AlertCircle,
  MoreVertical
} from "lucide-react";

const Add = ({ token }) => {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [subCategoryInput, setSubCategoryInput] = useState("");
  const [subCategories, setSubCategories] = useState([]);

  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [viewMode, setViewMode] = useState("table"); // table, grid

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchCategories = async () => {
    if (!token) return;

    try {
      setIsLoading(true);
      const response = await axiosConfig.get("/api/categories/admin", {
        headers: authHeaders,
      });
      setCategories(response.data?.categories || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load categories");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [token]);

  const addSubCategory = () => {
    const value = subCategoryInput.trim();
    if (!value) return;

    const exists = subCategories.some(
      (sub) => sub.name.toLowerCase() === value.toLowerCase()
    );
    if (exists) {
      toast.warning("Subcategory already added");
      return;
    }

    setSubCategories((prev) => [...prev, { name: value }]);
    setSubCategoryInput("");
  };

  const removeSubCategory = (nameToRemove) => {
    setSubCategories((prev) =>
      prev.filter((sub) => sub.name !== nameToRemove)
    );
  };

  const resetForm = () => {
    setName("");
    setIcon("");
    setSortOrder(0);
    setIsActive(true);
    setSubCategoryInput("");
    setSubCategories([]);
    setEditingCategory(null);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setName(category.name);
    setIcon(category.icon || "");
    setSortOrder(category.sortOrder || 0);
    setIsActive(category.isActive);
    setSubCategories(category.subcategories || []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Admin token missing");
      return;
    }

    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }

    const payload = {
      name: name.trim(),
      icon: icon.trim() || "",
      sortOrder: Number(sortOrder) || 0,
      isActive,
      subcategories: subCategories,
    };

    try {
      setIsSubmitting(true);
      let response;
      
      if (editingCategory) {
        response = await axiosConfig.put(`/api/categories/admin/${editingCategory._id}`, payload, {
          headers: { ...authHeaders, "Content-Type": "application/json" },
        });
      } else {
        response = await axiosConfig.post("/api/categories/admin", payload, {
          headers: { ...authHeaders, "Content-Type": "application/json" },
        });
      }

      if (response.data?.success) {
        toast.success(editingCategory ? "Category updated successfully" : "Category created successfully");
        resetForm();
        fetchCategories();
      } else {
        toast.error(response.data?.message || "Failed to save category");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    
    try {
      await axiosConfig.delete(`/api/categories/admin/${categoryId}`, {
        headers: authHeaders,
      });
      toast.success("Category deleted successfully");
      fetchCategories();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete category");
    }
  };

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const StatCard = ({ icon: Icon, label, value, color, gradient }) => (
    <div className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} border border-gray-100 shadow-sm`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-500 uppercase">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color} shadow-sm`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const CategoryCard = ({ category }) => {
    const isExpanded = expandedCategory === category._id;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden transition-all bg-white border border-gray-200 shadow-sm rounded-xl hover:shadow-md"
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 shadow-md rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500">
                <span className="text-2xl">{category.icon || ""}</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{category.name}</h3>
                <p className="text-xs text-gray-500">Sort Order: {category.sortOrder || 0}</p>
              </div>
            </div>
            
            <div className="flex gap-1">
              <button
                onClick={() => handleEdit(category)}
                className="p-1.5 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                title="Edit"
              >
                <Edit size={16} />
              </button>
              <button
                onClick={() => handleDelete(category._id)}
                className="p-1.5 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
              <button
                onClick={() => setExpandedCategory(isExpanded ? null : category._id)}
                className="p-1.5 text-gray-400 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-3 mt-3">
            <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${
              category.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}>
              {category.isActive ? <CheckCircle size={12} /> : <X size={12} />}
              {category.isActive ? 'Active' : 'Inactive'}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-full">
              <Layers size={12} />
              {category.subcategories?.length || 0} Subcategories
            </span>
          </div>
          
          <AnimatePresence>
            {isExpanded && category.subcategories?.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="pt-3 mt-3 border-t border-gray-100"
              >
                <p className="mb-2 text-xs font-medium text-gray-500">Subcategories</p>
                <div className="flex flex-wrap gap-2">
                  {category.subcategories.map((sub, idx) => (
                    <span key={idx} className="px-2 py-1 text-xs text-gray-700 bg-gray-100 rounded-full">
                      {sub.name}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  const stats = {
    total: categories.length,
    active: categories.filter(c => c.isActive).length,
    inactive: categories.filter(c => !c.isActive).length,
    totalSubcategories: categories.reduce((sum, c) => sum + (c.subcategories?.length || 0), 0)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-emerald-50/20 to-teal-50/20">
      <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <FolderTree className="text-emerald-600" size={28} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Category Management</h1>
            </div>
            <p className="text-gray-600">Create and manage product categories and subcategories</p>
          </div>
          <button
            onClick={fetchCategories}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-all bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
          >
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-4">
          <StatCard icon={FolderTree} label="Total Categories" value={stats.total} color="bg-emerald-600" gradient="from-emerald-50 to-teal-50" />
          <StatCard icon={CheckCircle} label="Active" value={stats.active} color="bg-green-600" gradient="from-green-50 to-emerald-50" />
          <StatCard icon={EyeOff} label="Inactive" value={stats.inactive} color="bg-gray-600" gradient="from-gray-50 to-gray-100" />
          <StatCard icon={Layers} label="Subcategories" value={stats.totalSubcategories} color="bg-blue-600" gradient="from-blue-50 to-cyan-50" />
        </div>

        {/* Create/Edit Form */}
        <div className="mb-8 overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-100 rounded-xl">
                {editingCategory ? <Edit size={18} className="text-emerald-600" /> : <Plus size={18} className="text-emerald-600" />}
              </div>
              <h2 className="text-lg font-semibold text-gray-900">
                {editingCategory ? 'Edit Category' : 'Create New Category'}
              </h2>
            </div>
          </div>

          <form onSubmit={onSubmitHandler} className="p-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Electronics"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Icon</label>
                <input
                  type="text"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  placeholder=""
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Sort Order</label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <button
                  type="button"
                  onClick={() => setIsActive(!isActive)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    isActive ? 'bg-emerald-600' : 'bg-gray-300'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isActive ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
                <span className="text-sm text-gray-700">Active Category</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Subcategories</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={subCategoryInput}
                  onChange={(e) => setSubCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSubCategory();
                    }
                  }}
                  placeholder="Type subcategory and press Enter"
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={addSubCategory}
                  className="px-4 py-2.5 text-white rounded-xl bg-emerald-600 hover:bg-emerald-700 transition-all shadow-sm"
                >
                  <Plus size={18} />
                </button>
              </div>

              {subCategories.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {subCategories.map((sub) => (
                    <span
                      key={sub.name}
                      className="inline-flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-full"
                    >
                      {sub.name}
                      <button
                        type="button"
                        onClick={() => removeSubCategory(sub.name)}
                        className="text-gray-400 transition-colors hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50 shadow-sm"
              >
                {isSubmitting ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                {isSubmitting ? (editingCategory ? "Updating..." : "Creating...") : (editingCategory ? "Update Category" : "Create Category")}
              </button>
              {editingCategory && (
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

        {/* Categories List */}
        <div className="overflow-hidden bg-white border border-gray-200 shadow-sm rounded-2xl">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 rounded-xl">
                  <List size={18} className="text-emerald-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">Existing Categories</h2>
                <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                  {filteredCategories.length} categories
                </span>
              </div>
              
              <div className="flex gap-3">
                <div className="relative">
                  <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={16} />
                  <input
                    type="text"
                    placeholder="Search categories..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full py-2 pl-10 pr-4 transition-all border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:w-64"
                  />
                </div>
                
                <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
                  <button
                    onClick={() => setViewMode("table")}
                    className={`p-2 rounded-lg transition-all ${viewMode === "table" ? "bg-white shadow-sm text-emerald-600" : "text-gray-500"}`}
                    title="Table View"
                  >
                    <List size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white shadow-sm text-emerald-600" : "text-gray-500"}`}
                    title="Grid View"
                  >
                    <Grid size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="animate-spin text-emerald-500" size={32} />
                <p className="mt-3 text-gray-500">Loading categories...</p>
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <FolderTree size={48} className="mb-3 text-gray-300" />
                <p className="text-gray-500">No categories found</p>
                <p className="mt-1 text-sm text-gray-400">Create your first category to get started</p>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCategories.map((category) => (
                  <CategoryCard key={category._id} category={category} />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Icon</th>
                      <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Name</th>
                      <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Sort Order</th>
                      <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Subcategories</th>
                      <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Status</th>
                      <th className="px-4 py-3 text-xs font-semibold tracking-wider text-left text-gray-600 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCategories.map((category) => (
                      <tr key={category._id} className="transition-colors hover:bg-gray-50/50">
                        <td className="px-4 py-3 text-2xl">{category.icon || ""}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900">{category.name}</p>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{category.sortOrder || 0}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {(category.subcategories || []).slice(0, 2).map((sub, idx) => (
                              <span key={idx} className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">
                                {sub.name}
                              </span>
                            ))}
                            {(category.subcategories || []).length > 2 && (
                              <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">
                                +{category.subcategories.length - 2}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${
                            category.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {category.isActive ? <CheckCircle size={10} /> : <X size={10} />}
                            {category.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(category)}
                              className="p-1.5 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                              title="Edit"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(category._id)}
                              className="p-1.5 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Add;