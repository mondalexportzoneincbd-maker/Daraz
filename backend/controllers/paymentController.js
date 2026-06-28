// controllers/paymentController.js
import Stripe from "stripe";
import dotenv from "dotenv";
import { sendPaymentEmails } from "../services/emailService.js";

dotenv.config();

// Initialize Stripe AFTER dotenv.config()
let stripe;
try {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not defined in environment variables');
  }
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  console.log('Stripe initialized successfully');
} catch (error) {
  console.error('Stripe initialization failed:', error.message);
  // Create a mock stripe for development/fallback
  stripe = {
    paymentIntents: {
      create: () => Promise.reject(new Error('Stripe not configured. Please check STRIPE_SECRET_KEY')),
    },
  };
}

// Define plans with proper validation
const PLANS = {
  basic: { amount: 500, name: "Basic Plan" },
  pro: { amount: 1200, name: "Pro Plan" },
  premium: { amount: 4000, name: "Premium Plan" }
};

export const createPaymentIntent = async (req, res) => {
  try {
    const { planId } = req.body;

    // Check if Stripe is properly configured
    if (!process.env.STRIPE_SECRET_KEY || !stripe.paymentIntents) {
      return res.status(500).json({
        message: "Payment service is currently unavailable. Please try again later."
      });
    }

    // Validate planId
    if (!planId || !PLANS[planId]) {
      return res.status(400).json({
        message: "Invalid plan selected. Available plans: basic, pro, premium"
      });
    }

    const amount = PLANS[planId].amount;

    // Safely extract user identifier with string conversion
    let userId = null;

    // Check if req.user exists and has valid properties
    if (req.user) {
      if (req.user.id !== undefined && req.user.id !== null) {
        userId = String(req.user.id);
      } else if (req.user.email) {
        userId = String(req.user.email);
      } else if (req.user.username) {
        userId = String(req.user.username);
      } else if (req.user._id) { // MongoDB _id support
        userId = String(req.user._id);
      }
    }

    // Create metadata with only string values
    const metadata = {
      planId: String(planId),
      timestamp: new Date().toISOString()
    };

    // Only add userId if it exists and is a valid string
    if (userId && userId !== 'null' && userId !== 'undefined') {
      metadata.userId = userId;
    }

    console.log('Creating PaymentIntent with metadata:', metadata);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: "usd",
      metadata: metadata,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      amount: amount
    });

  } catch (err) {
    console.error("Stripe PaymentIntent error:", err);

    // More specific error handling
    if (err.type === 'StripeInvalidRequestError') {
      return res.status(400).json({
        message: "Invalid request to payment processor",
        details: err.message
      });
    }

    res.status(500).json({
      message: "Internal server error",
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

export const handleSuccessfulPayment = async (req, res) => {
  try {
    const { paymentDetails, planId } = req.body;
    const user = req.user;

    console.log('Processing successful payment notification:', {
      paymentId: paymentDetails.id,
      planId,
      userId: user?.id
    });

    // Get plan details
    const planDetails = PLANS[planId];
    if (!planDetails) {
      return res.status(400).json({ message: "Invalid plan ID" });
    }

    // Send emails to both payer and owner
    try {
      const emailResult = await sendPaymentEmails(paymentDetails, planDetails, user);

      if (emailResult) {
        res.status(200).json({
          message: "Payment processed successfully and notifications sent",
          paymentId: paymentDetails.id
        });
      } else {
        res.status(200).json({
          message: "Payment processed successfully but some notifications failed",
          paymentId: paymentDetails.id
        });
      }
    } catch (emailError) {
      console.error("Email sending error:", emailError);
      res.status(200).json({
        message: "Payment processed successfully but email notifications failed",
        paymentId: paymentDetails.id
      });
    }

  } catch (error) {
    console.error("Error handling successful payment:", error);
    res.status(500).json({
      message: "Error processing payment notification",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};