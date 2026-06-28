import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Setup proper path resolution for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from main project root
const envPath = resolve(__dirname, '..', '.env');
dotenv.config({ path: envPath });

// Import from the correct path
const { testEmailService, sendEmail } = await import('../config/emailService.js');

async function testBrevoAPI() {
    console.log('🧪 Testing Brevo API Configuration\n');
    
    // Check environment variables
    console.log('📋 Environment Check:');
    console.log('BREVO_API_KEY:', process.env.BREVO_API_KEY ? '✅ Set' : '❌ Missing');
    console.log('SENDER_EMAIL:', process.env.SENDER_EMAIL || 'Not set');
    console.log('');
    
    // Test API connection
    console.log('🔗 Testing Brevo API connection...');
    const connected = await testEmailService();
    
    if (!connected) {
        console.log('\n❌ Brevo API connection failed');
        console.log('\n🔧 Troubleshooting:');
        console.log('1. Get API key from Brevo → SMTP & API → API Keys');
        console.log('2. Make sure SENDER_EMAIL is verified in Brevo');
        console.log('3. Check environment variables in Render');
        return;
    }
    
    // Test email sending
    console.log('\n📧 Testing email sending...');
    try {
        const testEmail = process.env.SENDER_EMAIL;
        if (!testEmail) {
            console.log('❌ No test email available. Set SENDER_EMAIL in .env');
            return;
        }
        
        const result = await sendEmail({
            to: testEmail,
            subject: 'Brevo API Test - Mondal Export Zone',
            html: `
                <h1>Test Successful! 🎉</h1>
                <p>This is a test email sent via Brevo API.</p>
                <p><strong>Mondal Export Zone</strong> email system is working correctly.</p>
                <p>Time: ${new Date().toISOString()}</p>
            `
        });
        
        console.log('✅ Test email sent successfully!');
        console.log('Message ID:', result.messageId);
        console.log('\n🎉 Brevo API is configured correctly!');
        
    } catch (error) {
        console.log('❌ Test email failed:', error.message);
    }
}

testBrevoAPI();