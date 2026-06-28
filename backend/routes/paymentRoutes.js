import express from "express";
import { createPaymentIntent,handleSuccessfulPayment } from "../controllers/paymentController.js";
import { verifyUser } from "../middleware/refreshAuth.js";

const paymentRouter = express.Router();

// Backend endpoint example
paymentRouter.post("/create-payment-intent", verifyUser, createPaymentIntent);

paymentRouter.post("/success", verifyUser,handleSuccessfulPayment);

paymentRouter.get('/test', (req, res) => {
  res.json({ message: 'Payment router is working!' });
});

export default paymentRouter;