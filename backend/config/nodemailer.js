import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Enhanced SMTP configuration with multiple fallback options
const createTransporter = () => {
  const config = {
    host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false, // Explicitly false for port 587
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    // Critical timeout settings for Render
    connectionTimeout: 15000, // Reduced to 15 seconds
    socketTimeout: 15000,
    greetingTimeout: 10000,
    dnsTimeout: 5000,
    // Retry configuration
    maxConnections: 3,
    maxMessages: 50,
    // Debugging
    logger: true,
    debug: process.env.NODE_ENV !== 'production',
    // TLS options
    tls: {
      rejectUnauthorized: false // May help with certificate issues
    }
  };

  return nodemailer.createTransport(config);
};

const transporter = createTransporter();

// Enhanced verification with multiple fallback servers
async function verifySMTPWithRetry() {
  const servers = [
    'smtp-relay.brevo.com',
    'smtp.brevo.com', 
    'send.brevo.com'
  ];
  
  for (let i = 0; i < servers.length; i++) {
    try {
      console.log(`🔧 Testing SMTP connection to ${servers[i]}...`);
      
      // Create temporary transporter for this server
      const testTransporter = nodemailer.createTransport({
        host: servers[i],
        port: 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        },
        connectionTimeout: 10000,
        socketTimeout: 10000
      });
      
      await testTransporter.verify();
      console.log(`✅ SMTP connection successful to ${servers[i]}`);
      
      // Update main transporter to use working server
      transporter.options.host = servers[i];
      return true;
      
    } catch (error) {
      console.log(`❌ Failed to connect to ${servers[i]}:`, error.message);
      if (i === servers.length - 1) {
        console.error('🚨 All SMTP servers failed');
        return false;
      }
    }
  }
}

// Enhanced email sending with comprehensive error handling
async function sendEmail(mailOptions, maxRetries = 2) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`📧 Sending email attempt ${attempt}/${maxRetries} to: ${mailOptions.to}`);
      
      const result = await transporter.sendEmail({
        from: `"Mondal Export Zone" <${process.env.SENDER_EMAIL}>`,
        ...mailOptions
      });
      
      console.log(`✅ Email sent successfully to ${mailOptions.to}`);
      return {
        success: true,
        messageId: result.messageId,
        response: result.response
      };
      
    } catch (error) {
      console.error(`❌ Email attempt ${attempt} failed:`, {
        error: error.message,
        code: error.code,
        command: error.command
      });
      
      if (attempt === maxRetries) {
        throw new Error(`Failed to send email after ${maxRetries} attempts: ${error.message}`);
      }
      
      // Wait before retry with exponential backoff
      const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
      console.log(`⏳ Retrying in ${delay/1000} seconds...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      
      // Try to re-verify connection before retry
      if (error.code === 'ETIMEDOUT' || error.code === 'ECONNECTION') {
        console.log('🔄 Re-verifying SMTP connection...');
        await verifySMTPWithRetry();
      }
    }
  }
}

// Initialize connection on startup with retry
async function initializeEmailService() {
  console.log('🚀 Initializing email service...');
  
  let connected = false;
  let attempts = 0;
  const maxAttempts = 3;
  
  while (!connected && attempts < maxAttempts) {
    attempts++;
    console.log(`🔧 Connection attempt ${attempts}/${maxAttempts}`);
    
    connected = await verifySMTPWithRetry();
    
    if (!connected && attempts < maxAttempts) {
      console.log(`⏳ Retrying connection in 5 seconds...`);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
  
  if (connected) {
    console.log('✅ Email service initialized successfully');
  } else {
    console.error('❌ Email service failed to initialize');
  }
}

// Start initialization
initializeEmailService();

export default transporter;
export { sendEmail, verifySMTPWithRetry };