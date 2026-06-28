import React, { useState } from 'react';

const AdminSponsoredPage = ({ campaigns = [], settings, onApprove, onReject, onSaveSettings }) => {
    const [form, setForm] = useState({
        minCpc: settings?.minCpc || 1,
        maxCpc: settings?.maxCpc || 1000,
        featuredBoostMultiplier: settings?.featuredBoostMultiplier || 2,
        defaultBudget: settings?.defaultBudget || 500,
    });

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold">Admin Sponsored Campaigns</h2>
            <div className="grid gap-2 p-4 border rounded">
                {Object.keys(form).map((key) => (
                    <input key={key} type="number" value={form[key]} onChange={(e) => setForm((prev) => ({ ...prev, [key]: Number(e.target.value) }))} />
                ))}
                <button onClick={() => onSaveSettings?.(form)}>Save Settings</button>
            </div>
            {campaigns.map((campaign) => (
                <div key={campaign._id} className="flex items-center justify-between p-3 border rounded">
                    <span>{campaign?.productId?.name} - {campaign.status}</span>
                    <div className="flex gap-2">
                        <button onClick={() => onApprove?.(campaign._id)}>Approve</button>
                        <button onClick={() => onReject?.(campaign._id)}>Reject</button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AdminSponsoredPage;
