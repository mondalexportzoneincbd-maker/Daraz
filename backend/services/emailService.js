// services/emailService.js
import transporter from '../config/nodemailer.js'; // Single import
import { generatePayerEmail, generateOwnerEmail } from '../utils/emailTemplates.js';

export const sendPayerConfirmation = async (paymentDetails, planDetails, user) => {
  try {
    const emailContent = generatePayerEmail(paymentDetails, planDetails, user);

    await transporter.sendEmail({
      from: `"Mondal Export Zone" <${process.env.SENDER_EMAIL}>`, // Added display name
      to: user.email,
      subject: emailContent.subject,
      html: emailContent.html,
    });

    
    return true;
  } catch (error) {
    console.error('❌ Error sending payer confirmation email:', error.message);
    return false; // Consistent error handling
  }
};

export const sendOwnerNotification = async (paymentDetails, planDetails, user) => {
  try {
    const emailContent = generateOwnerEmail(paymentDetails, planDetails, user);
    
    await transporter.sendEmail({
      from: `"Mondal Export Zone" <${process.env.SENDER_EMAIL}>`, // Added display name
      to: process.env.EMAIL_RECEIVER,
      subject: emailContent.subject,
      html: emailContent.html,
    });
    
    
    return true;
  } catch (error) {
    console.error('❌ Error sending owner notification email:', error.message);
    return false; // Consistent error handling
  }
};

export const sendPaymentEmails = async (paymentDetails, planDetails, user) => {
  try {
    const results = await Promise.allSettled([
      sendPayerConfirmation(paymentDetails, planDetails, user),
      sendOwnerNotification(paymentDetails, planDetails, user),
    ]);

    results.forEach((result, index) => {
      const emailType = index === 0 ? 'Payer Confirmation' : 'Owner Notification';
      if (result.status === 'fulfilled') {
      } else {
        console.error(`${emailType} email failed to send:`, result.reason);
      }
    });

    const anyFailed = results.some(result => result.status === 'rejected');
    return !anyFailed;
  } catch (error) {
    console.error('Unexpected error in sendPaymentEmails:', error);
    throw error;
  }
};