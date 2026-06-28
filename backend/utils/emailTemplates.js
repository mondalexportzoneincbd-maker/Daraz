// utils/emailTemplates.js
import emailWrapper from './emailWrapper.js';

const paymentSummaryCard = ({ planName, amount, transactionId, date, label = 'Payment Summary' }) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;">
    <tr>
      <td style="padding:18px 18px 8px;">
        <h3 style="margin:0;color:#b91c1c;font-size:18px;">${label}</h3>
      </td>
    </tr>
    <tr>
      <td style="padding:0 18px 18px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#111827;line-height:1.7;">
          <tr><td style="padding:5px 0;"><strong>Plan</strong></td><td style="padding:5px 0;text-align:right;">${planName}</td></tr>
          <tr><td style="padding:5px 0;"><strong>Amount</strong></td><td style="padding:5px 0;text-align:right;">$${amount}</td></tr>
          <tr><td style="padding:5px 0;"><strong>Transaction ID</strong></td><td style="padding:5px 0;text-align:right;">${transactionId}</td></tr>
          <tr><td style="padding:5px 0;"><strong>Date</strong></td><td style="padding:5px 0;text-align:right;">${date}</td></tr>
        </table>
      </td>
    </tr>
  </table>
`;

export const generatePayerEmail = (paymentDetails, planDetails, user) => {
  const amount = (paymentDetails.amount / 100).toFixed(2);

  const formattedDate = new Date().toLocaleDateString();


  return {
    subject: `Payment Confirmation - ${planDetails.name} Plan`,
    html: emailWrapper(
      'Payment Successful',
      `
        <p style="margin:0 0 14px;">Hello <strong>${user.name || user.email}</strong>,</p>
        <p style="margin:0 0 14px;">Great news! Your payment has been received successfully and your new plan is now active.</p>

        ${paymentSummaryCard({
        planName: planDetails.name,
        amount,
        transactionId: paymentDetails.id,
        date: formattedDate,
        label: 'Order Summary'
      })}

        <p style="margin:0 0 18px;">You can now access all premium features included in your subscription.</p>

        <a href="https://oikkoraglobal.onrender.com" style="display:inline-block;padding:11px 18px;background:#b91c1c;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Go to Dashboard</a>

        <p style="margin:20px 0 0;">Thank you for choosing Mondal Export Zone.</p>
      `,
      {
        preheader: `Your ${planDetails.name} payment has been confirmed.`,
        highlight: 'Your subscription is now active and ready to use.'
      }
    )
  };
};

// utils/emailTemplates.js
export const generateOwnerEmail = (paymentDetails, planDetails, user) => {
  const amount = (paymentDetails.amount / 100).toFixed(2);

  const formattedDate = new Date().toLocaleDateString();

  return {
    subject: `New Payment Received - ${planDetails.name} Plan`,
    html: emailWrapper(
      'New Payment Received',
      `
        <p style="margin:0 0 14px;">A new subscription payment was completed.</p>

        ${paymentSummaryCard({
        planName: planDetails.name,
        amount,
        transactionId: paymentDetails.id,
        date: formattedDate
      })}

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;">
          <tr>
            <td style="padding:14px 16px;color:#9a3412;font-size:14px;line-height:1.6;">
              <strong>Payer:</strong> ${user.email || user.username || user.id}
            </td>
          </tr>
        </table>
      `,
      {
        preheader: `New payment alert for ${planDetails.name} plan.`,
        highlight: 'Payment notification for your records'
      }
    )
  };
};