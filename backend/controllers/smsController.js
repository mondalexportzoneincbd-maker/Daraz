import dotenv from 'dotenv';
import { sendTwilioSms, getSmsStatus } from '../utils/twilioService.js';

dotenv.config();


const getSMSStatus = async (_req, res) => {
  const status = getSmsStatus();
  return res.status(200).json({
    success: true,
    ...status,
  });
};

const sendSMS = async (req, res) => {
  try {
    const { phone, message } = req.body;

    if (!phone?.trim()) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }
    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const result = await sendTwilioSms({
      to: phone,
      body: message,
    });

    if (!result.sent) {
      return res.status(503).json({
        success: false,
        message: 'SMS service unavailable',
        reason: result.reason,
      });
    }

    return res.status(200).json({ success: true, message: 'SMS sent successfully' });
  } catch (error) {
    console.error('Error sending SMS:', error);
    return res.status(500).json({ success: false, message: 'Failed to send SMS', error: error.message });
  }
};

export { sendSMS, getSMSStatus };