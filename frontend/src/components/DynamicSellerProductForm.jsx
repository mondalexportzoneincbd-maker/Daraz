import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';

const API_URL = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_URL || 'http://localhost:4000';

const DynamicSellerProductForm = ({ token, onSubmit }) => {
    const [categories, setCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);
    const [attributes, setAttributes] = useState([]);
    const [form, setForm] = useState({ name: '', description: '', category: '', subcategory: '', price: '', stock: '', attributes: {} });

    useEffect(() => { axios.get(`${API_URL}/api/categories`).then(({ data }) => setCategories(data.categories || [])); }, []);
    useEffect(() => {
        if (!form.category) return setSubcategories([]);
        axios.get(`${API_URL}/api/catalog/subcategories`, { params: { category: form.category } }).then(({ data }) => setSubcategories(data.subcategories || []));
    }, [form.category]);
    useEffect(() => {
        if (!form.subcategory) return setAttributes([]);
        axios.get(`${API_URL}/api/catalog/attributes`, { params: { subcategory: form.subcategory } }).then(({ data }) => setAttributes(data.attributes || []));
    }, [form.subcategory]);

    const selectedCategory = useMemo(() => categories.find((item) => item._id === form.category), [categories, form.category]);

    const setAttribute = (key, value) => setForm((prev) => ({ ...prev, attributes: { ...prev.attributes, [key]: value } }));

    const renderAttributeField = (attribute) => {
        const value = form.attributes[attribute.key] || '';
        const common = { className: 'w-full rounded-lg border px-3 py-2', required: attribute.isRequired, value, onChange: (event) => setAttribute(attribute.key, event.target.value) };
        if (attribute.inputType === 'select') return <select {...common}><option value="">Select {attribute.name}</option>{attribute.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>;
        if (attribute.inputType === 'boolean') return <input type="checkbox" checked={Boolean(value)} onChange={(event) => setAttribute(attribute.key, event.target.checked)} />;
        return <input {...common} type={attribute.inputType === 'number' ? 'number' : attribute.inputType === 'date' ? 'date' : 'text'} placeholder={attribute.unit ? `${attribute.name} (${attribute.unit})` : attribute.name} />;
    };

    const submit = async (event) => {
        event.preventDefault();
        const payload = { ...form, category: selectedCategory?.name, categoryRef: form.category };
        if (onSubmit) return onSubmit(payload);
        return axios.post(`${API_URL}/api/product/add`, payload, { headers: { token } });
    };

    return (
        <form onSubmit={submit} className="p-4 space-y-4 bg-white border rounded-xl">
            <input className="w-full px-3 py-2 border rounded-lg" placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <textarea className="w-full px-3 py-2 border rounded-lg" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            <div className="grid gap-4 md:grid-cols-2">
                <select className="px-3 py-2 border rounded-lg" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, subcategory: '', attributes: {} })} required>
                    <option value="">Choose category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
                </select>
                <select className="px-3 py-2 border rounded-lg" value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value, attributes: {} })} required>
                    <option value="">Choose subcategory</option>{subcategories.map((subcategory) => <option key={subcategory._id} value={subcategory._id}>{subcategory.name}</option>)}
                </select>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <input className="px-3 py-2 border rounded-lg" type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                <input className="px-3 py-2 border rounded-lg" type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
            </div>
            {attributes.length > 0 && <section className="grid gap-4 md:grid-cols-2">{attributes.map((attribute) => <label key={attribute._id} className="text-sm font-medium"><span>{attribute.name}{attribute.isRequired ? ' *' : ''}</span>{renderAttributeField(attribute)}</label>)}</section>}
            <button className="px-4 py-2 font-semibold text-white bg-orange-600 rounded-lg" type="submit">Save product</button>
        </form>
    );
};

export default DynamicSellerProductForm;