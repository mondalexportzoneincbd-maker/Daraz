import axios from 'axios';

export const createSponsoredCampaign = (backendUrl, token, payload) => axios.post(
    `${backendUrl}/api/sponsored-ads/create`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
);

export const getMySponsoredCampaigns = (backendUrl, token) => axios.get(
    `${backendUrl}/api/sponsored-ads/mine`,
    { headers: { Authorization: `Bearer ${token}` } }
);

export const toggleSponsoredCampaign = (backendUrl, token, campaignId) => axios.patch(
    `${backendUrl}/api/sponsored-ads/${campaignId}/toggle`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
);

export const getAllSponsoredCampaigns = (backendUrl, token) => axios.get(
    `${backendUrl}/api/sponsored-ads/all`,
    { headers: { Authorization: `Bearer ${token}` } }
);

export const approveSponsoredCampaign = (backendUrl, token, campaignId) => axios.patch(
    `${backendUrl}/api/sponsored-ads/${campaignId}/approve`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
);

export const rejectSponsoredCampaign = (backendUrl, token, campaignId) => axios.patch(
    `${backendUrl}/api/sponsored-ads/${campaignId}/reject`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
);

export const updateSponsoredSettings = (backendUrl, token, payload) => axios.patch(
    `${backendUrl}/api/sponsored-ads/settings`,
    payload,
    { headers: { Authorization: `Bearer ${token}` } }
);

export const trackSponsoredClick = (backendUrl, productId) => axios.post(
    `${backendUrl}/api/sponsored-ads/click`,
    { productId }
);
