import React, { useState } from 'react';

const CampaignForm = ({ products = [], onCreate }) => {
    const [form, setForm] = useState({ productId: '', bidCpc: '', budget: '', isFeatured: false });

    const submit = (e) => {
        e.preventDefault();
        onCreate?.({
            ...form,
            bidCpc: Number(form.bidCpc),
            budget: Number(form.budget),
        });
    };

    return (
        <form className="grid gap-2 p-4 border rounded" onSubmit={submit}>
            <select value={form.productId} onChange={(e) => setForm((prev) => ({ ...prev, productId: e.target.value }))} required>
                <option value="">Select product</option>
                {products.map((product) => <option key={product._id} value={product._id}>{product.name}</option>)}
            </select>
            <input type="number" value={form.bidCpc} onChange={(e) => setForm((prev) => ({ ...prev, bidCpc: e.target.value }))} placeholder="Bid CPC" min="1" required />
            <input type="number" value={form.budget} onChange={(e) => setForm((prev) => ({ ...prev, budget: e.target.value }))} placeholder="Budget" min="1" required />
            <label>
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))} /> Featured placement
            </label>
            <button type="submit">Create campaign</button>
        </form>
    );
};

export default CampaignForm;
