import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import axios from "../utils/axiosConfig";
import { BACKEND_URL } from "../constants/appConstants";

const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];
const PANT_WAIST_SIZES = ["26", "28", "32", "34", "36", "38", "40", "42", "44", "46", "48", "50"];

const productTypes = [
    { value: "shirt", label: "Shirt", helper: "Uses apparel sizes XS through 4XL." },
    { value: "t-shirt", label: "T-shirt", helper: "Uses apparel sizes XS through 4XL." },
    { value: "pant", label: "Pant", helper: "Uses waist sizes 26 through 50." },
    { value: "kids", label: "Kids item", helper: "No size is required for kids products." },
    { value: "other", label: "Other", helper: "Size is optional." }
];

const getSizeOptions = (itemType) => {
    if (itemType === "shirt" || itemType === "t-shirt") return SHIRT_SIZES;
    if (itemType === "pant") return PANT_WAIST_SIZES;
    return [];
};

const AddProduct = ({ token }) => {
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({
        name: "",
        description: "",
        price: "",
        stock: "",
        brand: "",
        category: "",
        subCategory: "",
        itemType: "shirt",
        colors: "",
        bestseller: false
    });
    const [images, setImages] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const selectedCategory = useMemo(
        () => categories.find((category) => category.name === form.category),
        [categories, form.category]
    );
    const sizeOptions = getSizeOptions(form.itemType);
    const [selectedSizes, setSelectedSizes] = useState(sizeOptions);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const { data } = await axios.get(`${BACKEND_URL}/api/categories`);
                setCategories(data.categories || []);
            } catch (error) {
                toast.error(error?.response?.data?.message || "Failed to load categories");
            }
        };

        loadCategories();
    }, []);

    useEffect(() => {
        setSelectedSizes(getSizeOptions(form.itemType));
    }, [form.itemType]);

    const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

    const toggleSize = (size) => {
        setSelectedSizes((prev) =>
            prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size]
        );
    };

    const submitProduct = async (event) => {
        event.preventDefault();

        if (!images.length) {
            toast.error("Please upload at least one product image");
            return;
        }

        if (sizeOptions.length > 0 && !selectedSizes.length) {
            toast.error("Please select at least one available size");
            return;
        }


        const payload = new FormData();
        Object.entries(form).forEach(([key, value]) => payload.append(key, value));
        payload.append("sizes", JSON.stringify(selectedSizes));
        payload.append("colors", JSON.stringify(form.colors.split(",").map((color) => color.trim()).filter(Boolean)));
        images.slice(0, 4).forEach((image) => payload.append("images", image));

        try {
            setSubmitting(true);
            const { data } = await axios.post(`${BACKEND_URL}/api/product/add`, payload, {
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" }
            });

            if (!data.success) {
                toast.error(data.message || "Failed to add product");
                return;
            }

            toast.success(`Product added with ${selectedSizes.length ? selectedSizes.join(", ") : "no required size"}`);
            setForm({ name: "", description: "", price: "", stock: "", brand: "", category: "", subCategory: "", itemType: "shirt", colors: "", bestseller: false });
            setSelectedSizes(SHIRT_SIZES);
            setImages([]);
            event.target.reset();
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message || "Failed to add product");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-5xl p-6 mx-auto">
            <div className="p-6 bg-white border border-gray-200 shadow-sm rounded-2xl">
                <h1 className="text-2xl font-bold text-gray-900">Add Product</h1>
                <p className="mt-2 text-sm text-gray-600">Choose the product type, then select one or more sizes to attach to the product.</p>
                <form onSubmit={submitProduct} className="mt-6 space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <input className="px-4 py-3 border rounded-xl" placeholder="Product name" value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
                        <input className="px-4 py-3 border rounded-xl" placeholder="Brand" value={form.brand} onChange={(event) => updateField("brand", event.target.value)} />
                        <input className="px-4 py-3 border rounded-xl" type="number" min="0" step="0.01" placeholder="Price" value={form.price} onChange={(event) => updateField("price", event.target.value)} required />
                        <input className="px-4 py-3 border rounded-xl" type="number" min="1" placeholder="Stock" value={form.stock} onChange={(event) => updateField("stock", event.target.value)} required />
                    </div>

                    <textarea className="w-full px-4 py-3 border rounded-xl" rows="4" placeholder="Description" value={form.description} onChange={(event) => updateField("description", event.target.value)} required />

                    <div className="grid gap-4 md:grid-cols-3">
                        <select className="px-4 py-3 border rounded-xl" value={form.category} onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value, subCategory: "" }))} required>
                            <option value="">Select category</option>
                            {categories.map((category) => <option key={category._id} value={category.name}>{category.name}</option>)}
                        </select>
                        <select className="px-4 py-3 border rounded-xl" value={form.subCategory} onChange={(event) => updateField("subCategory", event.target.value)} disabled={!selectedCategory?.subcategories?.length}>
                            <option value="">Select subcategory</option>
                            {selectedCategory?.subcategories?.map((subcategory) => <option key={subcategory._id || subcategory.name} value={subcategory.name}>{subcategory.name}</option>)}
                        </select>
                        <select className="px-4 py-3 border rounded-xl" value={form.itemType} onChange={(event) => updateField("itemType", event.target.value)} required>
                            {productTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                        </select>
                    </div>

                    <div className="p-4 border border-blue-100 bg-blue-50 rounded-xl">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-semibold text-blue-900">Select available sizes</p>
                                <p className="mt-1 text-sm text-blue-700">{productTypes.find((type) => type.value === form.itemType)?.helper}</p>
                            </div>
                            {sizeOptions.length > 0 && (
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setSelectedSizes(sizeOptions)} className="px-3 py-1 text-xs font-semibold text-blue-700 bg-white border border-blue-200 rounded-full hover:bg-blue-100">Select all</button>
                                    <button type="button" onClick={() => setSelectedSizes([])} className="px-3 py-1 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-gray-100">Clear</button>
                                </div>
                            )}
                        </div>
                        {sizeOptions.length > 0 ? (
                             <div className="flex flex-wrap gap-2 mt-3">
                                {sizeOptions.map((size) => (
                                    <label key={size} className={`flex items-center gap-2 px-3 py-2 text-sm font-medium border rounded-full cursor-pointer ${selectedSizes.includes(size) ? "text-blue-800 bg-white border-blue-400" : "text-gray-600 bg-blue-50 border-blue-100"}`}>
                                        <input type="checkbox" checked={selectedSizes.includes(size)} onChange={() => toggleSize(size)} className="accent-blue-600" />
                                        {size}
                                    </label>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-3 text-sm font-medium text-blue-800">No size required.</p>
                        )}
                    </div>

                    <input className="w-full px-4 py-3 border rounded-xl" placeholder="Colors (comma separated, optional)" value={form.colors} onChange={(event) => updateField("colors", event.target.value)} />
                    <input className="w-full px-4 py-3 border rounded-xl" type="file" accept="image/*" multiple onChange={(event) => setImages(Array.from(event.target.files || []))} required />

                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <input type="checkbox" checked={form.bestseller} onChange={(event) => updateField("bestseller", event.target.checked)} />
                        Mark as bestseller
                    </label>

                    <button type="submit" disabled={submitting} className="px-6 py-3 font-semibold text-white bg-orange-600 rounded-xl hover:bg-orange-700 disabled:opacity-60">
                        {submitting ? "Adding product..." : "Add product"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddProduct;