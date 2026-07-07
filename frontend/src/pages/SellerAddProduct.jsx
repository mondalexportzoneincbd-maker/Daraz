import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { IoArrowBack, IoClose, IoImageOutline } from 'react-icons/io5';
import { SellerContext } from '../context/SellerContext';
import { ShopContext } from '../context/ShopContext';

const SellerAddProduct = () => {
    const navigate = useNavigate();
    const { fetchDashboardData } = useContext(SellerContext);
    const { token, backendUrl } = useContext(ShopContext);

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

    const [productForm, setProductForm] = useState(initialProductForm);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [availableCategories, setAvailableCategories] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const selectedCategory = useMemo(
        () => availableCategories.find((cat) => cat.name === productForm.category),
        [availableCategories, productForm.category]
    );
    const availableSubcategories = selectedCategory?.subcategories || [];
    const subcategoryOptionsId = 'seller-add-product-subcategory-options';

    useEffect(() => {
        const fetchAvailableCategories = async () => {
            try {
                const response = await axios.get(`${backendUrl}/api/categories`);
                if (response.data.success) setAvailableCategories(response.data.categories || []);
            } catch (error) {
                console.error('Error fetching categories:', error);
                toast.error('Failed to fetch categories');
            }
        };

        fetchAvailableCategories();
    }, [backendUrl]);

    useEffect(() => {
        return () => {
            imagePreviews.forEach((preview) => {
                if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
            });
        };
    }, [imagePreviews]);

    const handleImageChange = useCallback((e) => {
        const files = Array.from(e.target.files || []);
        const maxFiles = 5;
        const maxSizeInBytes = 5 * 1024 * 1024;
        const acceptedFiles = files.slice(0, maxFiles).filter((file) => file.size <= maxSizeInBytes);

        if (files.length > maxFiles) toast.warning(`Only the first ${maxFiles} images will be uploaded`);
        if (acceptedFiles.length !== files.slice(0, maxFiles).length) toast.warning('Images larger than 5MB were skipped');

        imagePreviews.forEach((preview) => {
            if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
        });

        setProductForm((currentForm) => ({ ...currentForm, images: acceptedFiles }));
        setImagePreviews(acceptedFiles.map((file) => URL.createObjectURL(file)));
        e.target.value = '';
    }, [imagePreviews]);

    const removeImage = useCallback((index) => {
        setImagePreviews((currentPreviews) => {
            const previewToRemove = currentPreviews[index];
            if (previewToRemove?.startsWith('blob:')) URL.revokeObjectURL(previewToRemove);
            return currentPreviews.filter((_, previewIndex) => previewIndex !== index);
        });
        setProductForm((currentForm) => ({
            ...currentForm,
            images: (currentForm.images || []).filter((_, imageIndex) => imageIndex !== index)
        }));
    }, []);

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
            if (productForm.images?.length) productForm.images.forEach((image) => formData.append('images', image));

            const response = await axios.post(`${backendUrl}/api/seller/products`, formData, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success) {
                toast.success('Product added successfully');
                fetchDashboardData();
                navigate('/seller/dashboard');
            }
        } catch (error) {
            console.error('Error adding product:', error);
            toast.error(error.response?.data?.message || 'Failed to add product');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen px-4 py-6 bg-gray-50 md:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex flex-col gap-4 p-5 mb-6 bg-white shadow-sm rounded-2xl md:flex-row md:items-center md:justify-between">
                    <div>
                        <Link to="/seller/dashboard" className="inline-flex items-center gap-2 mb-3 text-sm font-medium text-orange-600 hover:text-orange-700">
                            <IoArrowBack size={18} />
                            Back to seller dashboard
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Add New Product</h1>
                        <p className="mt-1 text-sm text-gray-500">Create a product listing with images, pricing, inventory, and category details.</p>
                    </div>
                </div>

                <form onSubmit={handleAddProduct} className="p-5 space-y-6 bg-white border border-gray-200 shadow-sm rounded-2xl md:p-8">
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-900">Product Name <span className="text-red-500">*</span></label>
                        <input type="text" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="e.g., Wireless Headphones" />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-900">Description <span className="text-red-500">*</span></label>
                        <textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} required rows={5} className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Describe your product..." />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-900">Price ($) <span className="text-red-500">*</span></label>
                            <input type="number" step="0.01" min="0" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="0.00" />
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-900">Stock Quantity <span className="text-red-500">*</span></label>
                            <input type="number" min="0" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} required className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="0" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-900">Category <span className="text-red-500">*</span></label>
                            <select value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value, subCategory: '' })} required className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500">
                                <option value="">Select a category</option>
                                {availableCategories.map((category) => <option key={category._id || category.slug || category.name} value={category.name}>{category.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-900">Subcategory</label>
                            <input type="text" list={subcategoryOptionsId} value={productForm.subCategory} onChange={(e) => setProductForm({ ...productForm, subCategory: e.target.value })} className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:cursor-not-allowed disabled:bg-gray-100" placeholder={selectedCategory ? 'Type or choose a subcategory' : 'Select a category first'} disabled={!productForm.category} />
                            <datalist id={subcategoryOptionsId}>{availableSubcategories.map((sub) => <option key={sub._id || sub.slug || sub.name} value={sub.name} />)}</datalist>
                            <p className="mt-1 text-xs text-gray-500">You can create a new subcategory under the selected category.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-900">Discount Type</label>
                            <select value={productForm.discountType} onChange={(e) => setProductForm({ ...productForm, discountType: e.target.value, discountPrice: '', discountPercentage: '' })} className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500">
                                <option value="none">No discount</option>
                                <option value="price">Set discount price</option>
                                <option value="percentage">Set discount percentage</option>
                            </select>
                        </div>
                        {productForm.discountType === 'price' && (
                            <div className="md:col-span-2">
                                <label className="block mb-2 text-sm font-medium text-gray-900">Discount Price ($)</label>
                                <input type="number" step="0.01" min="0" value={productForm.discountPrice} onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })} className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="e.g., 19.99" />
                            </div>
                        )}
                        {productForm.discountType === 'percentage' && (
                            <div className="md:col-span-2">
                                <label className="block mb-2 text-sm font-medium text-gray-900">Discount Percentage (%)</label>
                                <input type="number" min="1" max="99" value={productForm.discountPercentage} onChange={(e) => setProductForm({ ...productForm, discountPercentage: e.target.value })} className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="e.g., 15" />
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-900">Product Images</label>
                        <div className="flex items-center justify-center p-8 border-2 border-gray-300 border-dashed rounded-lg">
                            <div className="text-center">
                                <IoImageOutline className="w-12 h-12 mx-auto text-gray-400" />
                                <div className="flex mt-4 text-sm text-gray-600">
                                    <label htmlFor="seller-add-product-images" className="relative font-medium text-orange-600 rounded-md cursor-pointer hover:text-orange-500">
                                        <span>Upload images</span>
                                        <input id="seller-add-product-images" type="file" multiple accept="image/*" onChange={handleImageChange} className="sr-only" />
                                    </label>
                                    <p className="pl-1">or drag and drop</p>
                                </div>
                                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                            </div>
                        </div>
                        {imagePreviews.length > 0 && (
                            <div className="grid grid-cols-3 gap-2 mt-4 md:grid-cols-5">
                                {imagePreviews.map((preview, index) => (
                                    <div key={preview} className="relative">
                                        <img src={preview} alt={`Preview ${index + 1}`} className="object-cover w-full h-24 rounded-lg" />
                                        <button type="button" onClick={() => removeImage(index)} className="absolute p-1 text-white bg-red-500 rounded-full right-1 top-1 hover:bg-red-600" aria-label={`Remove image ${index + 1}`}>
                                            <IoClose size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col-reverse gap-3 pt-6 border-t border-gray-200 sm:flex-row sm:justify-end">
                        <Link to="/seller/dashboard" className="px-6 py-3 text-sm font-medium text-center text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</Link>
                        <button type="submit" disabled={submitting} className="px-6 py-3 text-sm font-medium text-white bg-orange-500 rounded-lg hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50">
                            {submitting ? 'Adding Product...' : 'Add Product'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SellerAddProduct;