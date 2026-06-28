import express from 'express'
import { 
    placeOrder,
    placeOrderBkash,
    placeOrderNagad,
    placeOrderRoket,
    allOrders,
    updateStatus,
    userOrders,
    orderStats,
    downloadInvoice, 
    getOrderTimeline, 
    reorderOrder,
    submitReturnRequest,
    deleteOrder,          // Make sure this is imported
    adminDeleteOrder,      // Make sure this is imported
    getFraudDashboard,
    markFraudReviewStatus
} from '../controllers/orderController.js'
import adminAuth from '../middleware/adminAuth.js'
import userAuth from '../middleware/userAuth.js'
import upload from '../middleware/multer.js'

const orderRouter = express.Router()

// Admin routes
orderRouter.post('/list', adminAuth, allOrders)
orderRouter.post('/status', adminAuth, updateStatus)
orderRouter.post('/stats', adminAuth, orderStats)
orderRouter.get('/fraud/dashboard', adminAuth, getFraudDashboard)
orderRouter.patch('/fraud/review', adminAuth, markFraudReviewStatus)

// User routes
orderRouter.post('/place', userAuth, placeOrder)
orderRouter.post('/bkash', userAuth, placeOrderBkash)
orderRouter.post('/nagad', userAuth, placeOrderNagad)
orderRouter.post('/roket', userAuth, placeOrderRoket)
orderRouter.post('/reorder', userAuth, reorderOrder)
orderRouter.post('/return', userAuth, upload.single('image'), submitReturnRequest)
orderRouter.post('/userorders', userAuth, userOrders)
orderRouter.get('/invoice/:orderId', userAuth, downloadInvoice)
orderRouter.get('/track/:orderId', userAuth, getOrderTimeline)

// ✅ DELETE ROUTES - Make sure these are added
orderRouter.post('/:orderId', userAuth, deleteOrder)               // User delete their own order
orderRouter.delete('/admin/:orderId', adminAuth, adminDeleteOrder)   // Admin delete any order

export default orderRouter;