import { sendEmail } from "../config/emailService.js";
import dotenv from 'dotenv';

dotenv.config();

// Create the email transporter

// Email format validation
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const sendMessage = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    // Basic validations
    if (!name?.trim()) return res.status(400).json({ success: false, message: 'Name is required' });
    if (!email?.trim() || !isValidEmail(email)) return res.status(400).json({ success: false, message: 'Valid email is required' });
    if (!phone?.trim()) return res.status(400).json({ success: false, message: 'Phone number is required' });
    if (!message?.trim()) return res.status(400).json({ success: false, message: 'Message is required' });

    // === 1. Send admin notification ===
    await sendEmail({
      from: `"Website Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_RECEIVER,
      subject: `New message from ${name}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
    });

    // === 2. Send confirmation email to user ===
    await sendEmail({
      from: `"Mondal Export Zone" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'We have received your message!',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9;">
          <h2 style="color: #333;">Hi ${name},</h2>
          <p>Thank you for contacting <strong>Mondal Export Zone</strong>.</p>
          <p>We’ve received your message and our support team will get back to you as soon as possible.</p>
          <p style="margin-top: 20px;"><strong>Your Message:</strong></p>
          <blockquote style="background: #fff; padding: 15px; border-left: 4px solid #007BFF;">
            ${message.replace(/\n/g, '<br>')}
          </blockquote>
          <p style="margin-top: 30px;">If you need urgent help, feel free to reply to this email.</p>
          <p>Best regards,<br><strong>Mondal Export Zone Team</strong></p>
        </div>
      `,
    });

    return res.status(200).json({ success: true, message: 'Message sent and confirmation email delivered!' });

  } catch (err) {
    console.error('Error sending email:', err);
    return res.status(500).json({ success: false, message: 'Failed to send message', error: err.message });
  }
};

export default sendMessage;