import express from 'express';
import userAuth from '../middleware/userAuth.js';
import adminAuth from '../middleware/adminAuth.js';
import {
    getAffiliateOverview,
    trackAffiliateClick,
    requestAffiliatePayout,
    listAffiliatePayoutsAdmin,
    updateAffiliatePayoutAdmin,
} from '../controllers/affiliateController.js';

const affiliateRouter = express.Router();

affiliateRouter.get('/track/:slug', trackAffiliateClick);
affiliateRouter.get('/overview', userAuth, getAffiliateOverview);
affiliateRouter.post('/payout/request', userAuth, requestAffiliatePayout);
affiliateRouter.get('/admin/payouts', adminAuth, listAffiliatePayoutsAdmin);
affiliateRouter.patch('/admin/payouts/:payoutId', adminAuth, updateAffiliatePayoutAdmin);

export default affiliateRouter;