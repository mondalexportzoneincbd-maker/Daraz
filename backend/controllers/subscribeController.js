import dotenv from 'dotenv';
import Subscription from '../models/subscribeModel.js';
import { sendEmail } from "../config/emailService.js";

dotenv.config();

// Helper function to send a confirmation email to the user using your existing email service
const sendConfirmationEmail = async (email) => {
    const emailData = {
        to: email,
        subject: 'Welcome Aboard! 🚀 Your Subscription is Confirmed',
        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
                
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                
                body {
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    line-height: 1.6;
                    color: #334155;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    min-height: 100vh;
                    padding: 20px;
                }
                
                .container {
                    max-width: 500px;
                    margin: 0 auto;
                    background: white;
                    border-radius: 20px;
                    overflow: hidden;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
                    backdrop-filter: blur(10px);
                }
                
                .header {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 40px 30px;
                    text-align: center;
                    color: white;
                }
                
                .header h1 {
                    font-size: 28px;
                    font-weight: 700;
                    margin-bottom: 8px;
                    letter-spacing: -0.5px;
                }
                
                .header p {
                    font-size: 16px;
                    opacity: 0.9;
                    font-weight: 400;
                }
                
                .content {
                    padding: 40px 30px;
                }
                
                .welcome-text {
                    font-size: 16px;
                    color: #64748b;
                    margin-bottom: 30px;
                    text-align: center;
                }
                
                .cta-button {
                    display: inline-block;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 14px 32px;
                    text-decoration: none;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 15px;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
                    margin: 20px 0;
                }
                
                .cta-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
                }
                
                .features {
                    background: #f8fafc;
                    border-radius: 12px;
                    padding: 25px;
                    margin: 30px 0;
                }
                
                .feature-item {
                    display: flex;
                    align-items: center;
                    margin-bottom: 15px;
                    font-size: 14px;
                }
                
                .feature-item:last-child {
                    margin-bottom: 0;
                }
                
                .feature-icon {
                    width: 20px;
                    height: 20px;
                    margin-right: 12px;
                    background: #667eea;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 12px;
                }
                
                .footer {
                    text-align: center;
                    padding: 30px;
                    background: #f8fafc;
                    color: #64748b;
                    font-size: 13px;
                }
                
                .social-links {
                    display: flex;
                    justify-content: center;
                    gap: 15px;
                    margin: 20px 0;
                }
                
                .social-link {
                    color: #667eea;
                    text-decoration: none;
                    font-size: 13px;
                    transition: color 0.3s ease;
                }
                
                .social-link:hover {
                    color: #764ba2;
                }
                
                @media (max-width: 600px) {
                    .container {
                        margin: 10px;
                        border-radius: 16px;
                    }
                    
                    .header, .content {
                        padding: 30px 20px;
                    }
                    
                    .header h1 {
                        font-size: 24px;
                    }
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome Aboard! 🎉</h1>
                    <p>Your subscription has been confirmed</p>
                </div>
                
                <div class="content">
                    <p class="welcome-text">
                        Thank you for joining our community! We're thrilled to have you with us 
                        and can't wait to share exciting updates, insights, and exclusive content.
                    </p>
                    
                    <div style="text-align: center;">
                        <a href="${process.env.APP_URL || 'https://yourwebsite.com'}" class="cta-button">
                            Explore Our World
                        </a>
                    </div>
                    
                    <div class="features">
                        <div class="feature-item">
                            <div class="feature-icon">✓</div>
                            <span>Curated content delivered to your inbox</span>
                        </div>
                        <div class="feature-item">
                            <div class="feature-icon">✓</div>
                            <span>Exclusive offers and early access</span>
                        </div>
                        <div class="feature-item">
                            <div class="feature-icon">✓</div>
                            <span>Latest news and industry insights</span>
                        </div>
                    </div>
                </div>
                
                <div class="footer">
                    <div class="social-links">
                        <a href="#" class="social-link">Twitter</a>
                        <a href="#" class="social-link">LinkedIn</a>
                        <a href="#" class="social-link">Instagram</a>
                    </div>
                    <p>© ${new Date().getFullYear()} Mondal Export Zone. All rights reserved.</p>
                    <p style="font-size: 12px; margin-top: 8px; opacity: 0.7;">
                        You're receiving this email because you subscribed to our newsletter.
                    </p>
                </div>
            </div>
        </body>
        </html>
        `,
    };

    try {
        // Use your existing email service
        const result = await sendEmail(emailData);
        console.log('Confirmation email sent successfully');
        return result;
    } catch (error) {
        console.error('Error sending confirmation email:', error);
        throw error;
    }
};

// Controller to handle the subscription
export const subscribeController = async (req, res) => {
    const { email } = req.body;

    console.log("Received email:", email);

    // Validate email format using a regex pattern
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        console.log("Invalid email format:", email);
        return res.status(400).json({ success: false, message: 'Invalid email address.' });
    }

    try {
        // Check if the email already exists in the database
        const existingSubscriber = await Subscription.findOne({ email });
        if (existingSubscriber) {
            console.log("Already subscribed:", email);
            return res.status(400).json({ success: false, message: 'You are already subscribed!' });
        }

        // Create a new subscription document in the database
        const newSubscription = new Subscription({ email });
        await newSubscription.save();
        console.log("New subscription added:", newSubscription);

        // Send a confirmation email to the user
        await sendConfirmationEmail(email);

        return res.status(200).json({ success: true, message: 'You have successfully subscribed!' });
    } catch (err) {
        console.error('Error during subscription:', err);

        // More specific error messages
        if (err.name === 'MongoError' || err.name === 'MongoServerError') {
            return res.status(500).json({ success: false, message: 'Database error. Please try again.' });
        }

        return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
    }
};

// Public: Controller to get total newsletter subscriber count
export const getSubscriberCount = async (req, res) => {
    try {
        const count = await Subscription.countDocuments();
        return res.status(200).json({ success: true, count });
    } catch (err) {
        console.error('Error fetching subscriber count:', err);
        return res.status(500).json({ success: false, message: 'Error fetching subscriber count' });
    }
};

// Optional: Controller to get all subscribers (for admin purposes)
export const getSubscribers = async (req, res) => {
    try {
        const subscribers = await Subscription.find().sort({ createdAt: -1 });
        return res.status(200).json({ success: true, subscribers });
    } catch (err) {
        console.error('Error fetching subscribers:', err);
        return res.status(500).json({ success: false, message: 'Error fetching subscribers' });
    }
};

// Optional: Controller to unsubscribe
export const unsubscribeController = async (req, res) => {
    const { email } = req.body;

    try {
        const result = await Subscription.findOneAndDelete({ email });
        if (!result) {
            return res.status(404).json({ success: false, message: 'Email not found in our subscription list.' });
        }

        console.log("Unsubscribed:", email);
        return res.status(200).json({ success: true, message: 'You have been unsubscribed successfully.' });
    } catch (err) {
        console.error('Error during unsubscription:', err);
        return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
    }
};