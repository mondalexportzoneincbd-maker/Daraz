import twilioClient from '../config/twilio.js';

export const formatBdPhone = (phone = '') => {
    const trimmed = String(phone || '').trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('+')) return trimmed;
    return `+88${trimmed.replace(/^0+/, '')}`;
};

export const canSendSms = () => Boolean(twilioClient && process.env.TWILIO_PHONE_NUMBER);

export const getSmsStatus = () => ({
    configured: canSendSms(),
    provider: 'twilio',
});

export const sendTwilioSms = async ({ to, body }) => {
    const formattedTo = formatBdPhone(to);
    if (!formattedTo || !body?.trim()) {
        return { sent: false, reason: 'invalid_payload' };
    }

    if (!canSendSms()) {
        return { sent: false, reason: 'twilio_not_configured' };
    }

    await twilioClient.messages.create({
        body,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedTo,
    });

    return { sent: true };
};