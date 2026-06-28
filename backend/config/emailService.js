import axios from 'axios';

class BrevoEmailService {
    constructor() {
        this.apiKey = process.env.BREVO_API_KEY;
        this.baseURL = 'https://api.brevo.com/v3';
        this.senderEmail = process.env.SENDER_EMAIL;
        this.senderName = process.env.EMAIL_FROM_NAME || 'Mondal Export Zone';
        
    }

    async sendEmail(emailData) {
        try {
            console.log('📧 Sending email via Brevo API to:', emailData.to);
            
            const payload = {
                sender: {
                    name: this.senderName,
                    email: this.senderEmail
                },
                to: [{ email: emailData.to }],
                subject: emailData.subject,
                htmlContent: emailData.html,
                textContent: emailData.text || this.extractTextFromHTML(emailData.html),
            };

            const response = await axios.post(
                `${this.baseURL}/smtp/email`,
                payload,
                {
                    headers: {
                        'api-key': this.apiKey,
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    timeout: 10000
                }
            );

            console.log('✅ Email sent successfully via Brevo API');
            return {
                success: true,
                messageId: response.data.messageId
            };
        } catch (error) {
            console.error('❌ Brevo API error:', {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message
            });
            throw error;
        }
    }

    extractTextFromHTML(html) {
        // Simple HTML to text conversion for fallback
        return html
            .replace(/<[^>]*>/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    async testConnection() {
        try {
            const response = await axios.get(
                `${this.baseURL}/account`,
                {
                    headers: {
                        'api-key': this.apiKey
                    },
                    timeout: 5000
                }
            );
            console.log('✅ Brevo API connection successful');
            console.log('📊 Account email:', response.data.email);
            return true;
        } catch (error) {
            console.error('❌ Brevo API connection failed:', error.response?.data || error.message);
            return false;
        }
    }
}

// Create singleton instance
export const brevoEmailService = new BrevoEmailService();

// Main email sending function
export async function sendEmail(mailOptions) {
    return await brevoEmailService.sendEmail(mailOptions);
}

export async function testEmailService() {
    return await brevoEmailService.testConnection();
}

// Initialize connection test when module loads
if (process.env.NODE_ENV !== 'test') {
    setTimeout(() => {
        brevoEmailService.testConnection().then(success => {
            if (!success) {
                console.error('🚨 Brevo API connection failed. Please check your BREVO_API_KEY environment variable.');
            }
        });
    }, 1000);
}