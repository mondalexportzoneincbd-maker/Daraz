import express from 'express';

const shippingInfoRouter = express.Router();

const shippingData = {
    bangladesh: { eta: '2-4 days', cost: 60 },
    india: { eta: '4-6 days', cost: 120 },
    pakistan: { eta: '5-7 days', cost: 140 },
    nepal: { eta: '6-8 days', cost: 150 }
};

shippingInfoRouter.get('/', (req, res) => {
    const location = String(req.query.location || '').trim().toLowerCase();
    const country = location.split(',')[0] || 'bangladesh';
    const shipping = shippingData[country] || { eta: '7-10 days', cost: 200 };

    res.json({ location: country, ...shipping });
});

export default shippingInfoRouter;