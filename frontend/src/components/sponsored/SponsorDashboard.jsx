import React from 'react';
import CampaignForm from './CampaignForm';

const SponsorDashboard = ({ campaigns = [], products = [], onCreate, onToggle }) => (
    <div className="space-y-4">
        <h2 className="text-xl font-semibold">Sponsored Ads Dashboard</h2>
        <CampaignForm products={products} onCreate={onCreate} />
        {campaigns.map((campaign) => (
            <div key={campaign._id} className="flex items-center justify-between p-3 border rounded">
                <div>
                    <p className="font-medium">{campaign?.productId?.name || 'Product'}</p>
                    <p className="text-sm">{campaign.status} · CPC {campaign.bidCpc} · Spent {campaign.totalSpent}/{campaign.budget}</p>
                </div>
                <button onClick={() => onToggle?.(campaign)}>{campaign.status === 'active' ? 'Pause' : 'Activate'}</button>
            </div>
        ))}
    </div>
);

export default SponsorDashboard;
