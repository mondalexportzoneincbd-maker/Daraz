export const EMAIL_VERIFY_TEMPLATE = `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>Verify Your Email Address</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f0f2f5;
      color: #1a1a2e;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    table, td {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }

    .container {
      width: 100%;
      max-width: 560px;
      margin: 50px auto;
      background-color: #ffffff;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      border: 2px solid #e2e8f0;
    }

    .brand-header {
      background: #1a1a2e;
      padding: 30px 30px 26px;
      text-align: center;
      border-bottom: 4px solid #4f46e5;
    }

    .brand-logo {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      color: #ffffff;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.3px;
      text-decoration: none;
    }

    .brand-logo img {
      display: block;
      max-height: 45px;
      width: auto;
    }

    .brand-logo-text {
      display: inline-block;
      color: #ffffff;
    }

    .main-content {
      padding: 40px 40px 36px;
    }

    .title-section {
      margin-bottom: 28px;
      text-align: center;
    }

    .icon-box {
      width: 64px;
      height: 64px;
      background: #4f46e5;
      margin: 0 auto 18px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .icon-box span {
      color: #ffffff;
      font-size: 28px;
      font-weight: 700;
    }

    .title {
      font-size: 24px;
      font-weight: 700;
      color: #1a1a2e;
      margin-bottom: 6px;
      letter-spacing: -0.2px;
    }

    .subtitle {
      font-size: 15px;
      color: #4a4a5a;
      line-height: 1.5;
    }

    .text {
      font-size: 15px;
      line-height: 1.7;
      color: #2d2d44;
      margin-bottom: 14px;
    }

    .highlight {
      color: #4f46e5;
      font-weight: 600;
      background: #eef2ff;
      padding: 2px 8px;
      word-break: break-all;
    }

    .otp-section {
      background: #f8f9fc;
      padding: 28px;
      margin: 24px 0;
      text-align: center;
      border: 2px solid #e2e8f0;
    }

    .otp-label {
      font-size: 13px;
      color: #4a4a5a;
      margin-bottom: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .otp-code {
      display: inline-block;
      background: #1a1a2e;
      color: #ffffff;
      font-size: 32px;
      font-weight: 700;
      letter-spacing: 10px;
      padding: 18px 36px 18px 46px;
      text-align: center;
      font-family: 'Courier New', 'Monaco', monospace;
      line-height: 1;
      border: 2px solid #4f46e5;
    }

    .security-note {
      background: #eef2ff;
      padding: 18px;
      font-size: 14px;
      color: #1a1a2e;
      margin: 24px 0;
      border: 2px solid #4f46e5;
    }

    .security-note strong {
      display: block;
      margin-bottom: 4px;
      color: #1a1a2e;
    }

    .features-list {
      color: #2d2d44;
      font-size: 14px;
      line-height: 1.8;
      margin: 16px 0 24px 20px;
      padding-left: 4px;
    }

    .features-list li {
      list-style-type: square;
      margin-bottom: 4px;
    }

    .cta-button {
      display: inline-block;
      background: #4f46e5;
      color: #ffffff;
      text-decoration: none;
      padding: 14px 36px;
      font-weight: 600;
      font-size: 15px;
      text-align: center;
      border: 2px solid #4f46e5;
      transition: all 0.2s ease;
      margin-top: 8px;
    }

    .cta-button:hover {
      background: #4338ca;
      border-color: #4338ca;
    }

    .divider {
      height: 2px;
      background: #e2e8f0;
      margin: 24px 0;
    }

    .footer {
      padding: 28px 40px 30px;
      text-align: center;
      background: #f8f9fc;
      color: #4a4a5a;
      font-size: 13px;
      border-top: 2px solid #e2e8f0;
    }

    .footer-links {
      margin: 14px 0 18px;
    }

    .footer-links a {
      color: #4f46e5;
      text-decoration: none;
      margin: 0 14px;
      font-size: 13px;
      font-weight: 500;
    }

    .footer-links a:hover {
      text-decoration: underline;
    }

    .support-note {
      font-size: 12px;
      color: #6b6b80;
      margin-top: 16px;
      line-height: 1.6;
    }

    .support-note a {
      color: #4f46e5;
      text-decoration: none;
    }

    .support-note a:hover {
      text-decoration: underline;
    }

    .company-info {
      font-size: 12px;
      color: #6b6b80;
      margin: 0 0 10px;
      line-height: 1.5;
    }

    @media only screen and (max-width: 600px) {
      .container {
        width: 96% !important;
        margin: 30px auto;
      }
      
      .main-content {
        padding: 28px 20px 24px;
      }
      
      .brand-header {
        padding: 24px 20px 20px;
      }
      
      .brand-logo {
        font-size: 20px;
        gap: 10px;
      }

      .brand-logo img {
        max-height: 38px;
      }
      
      .otp-section {
        padding: 20px 16px;
      }
      
      .otp-code {
        font-size: 26px;
        padding: 16px 24px 16px 34px;
        letter-spacing: 8px;
      }
      
      .footer {
        padding: 20px 20px 24px;
      }
      
      .footer-links a {
        margin: 0 8px;
        font-size: 12px;
      }

      .title {
        font-size: 22px;
      }

      .icon-box {
        width: 56px;
        height: 56px;
      }

      .icon-box span {
        font-size: 24px;
      }

      .cta-button {
        padding: 12px 28px;
        font-size: 14px;
        display: block;
        width: 100%;
      }
    }

    @media only screen and (max-width: 400px) {
      .otp-code {
        font-size: 22px;
        padding: 14px 18px 14px 28px;
        letter-spacing: 6px;
      }

      .brand-logo {
        font-size: 18px;
        gap: 8px;
      }

      .brand-logo img {
        max-height: 32px;
      }
    }
  </style>
</head>

<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" align="center" bgcolor="#f0f2f5">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="560" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <tr>
                <td class="brand-header">
                  <a href="https://mondalexport.com" class="brand-logo">
                    <img src="https://mondalexport.com/images/logo-white.png" alt="Mondal Export Zone" />
                    <span class="brand-logo-text">Mondal Export Zone</span>
                  </a>
                </td>
              </tr>
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td class="title-section">
                          <div class="icon-box">
                            <span>✓</span>
                          </div>
                          <h1 class="title">Verify Your Email</h1>
                          <p class="subtitle">Complete your account setup in one step</p>
                        </td>
                      </tr>
                      
                      <tr>
                        <td>
                          <p class="text">Welcome to <strong>Mondal Export Zone</strong>! You're just one step away from accessing our global export platform.</p>
                          <p class="text">We've received a request to verify the email address: <span class="highlight">{{email}}</span></p>
                        </td>
                      </tr>
                      
                      <tr>
                        <td class="otp-section">
                          <div class="otp-label">Verification Code</div>
                          <div class="otp-code">{{otp}}</div>
                          <p style="font-size: 13px; color: #4a4a5a; margin-top: 14px; font-weight: 500;">Valid for 10 minutes</p>
                        </td>
                      </tr>
                      
                      <tr>
                        <td>
                          <div class="security-note">
                            <strong>🔒 Security Notice</strong>
                            This verification code expires in 10 minutes. Never share this code with anyone.
                          </div>
                        </td>
                      </tr>
                      
                      <tr>
                        <td>
                          <p class="text">Enter this code in the verification screen to complete your account setup. Once verified, you'll gain access to:</p>
                          <ul class="features-list">
                            <li>Global export marketplace</li>
                            <li>Real-time shipment tracking</li>
                            <li>Customs documentation portal</li>
                            <li>24/7 customer support</li>
                          </ul>
                        </td>
                      </tr>
                      
                      <tr>
                        <td style="text-align: center;">
                          <a href="{{verifyUrl}}" class="cta-button">Verify Email</a>
                        </td>
                      </tr>
                      
                      <tr>
                        <td>
                          <div class="divider"></div>
                          <p class="text" style="font-size: 14px; color: #4a4a5a; text-align: center;">
                            If you didn't create an account, please ignore this email or contact our support team.
                          </p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              
              <tr>
                <td class="footer">
                  <p style="margin: 0 0 6px; font-weight: 600; color: #1a1a2e;">Mondal Export Zone</p>
                  <p class="company-info">Global Export Solutions</p>
                  
                  <div class="footer-links">
                    <a href="https://mondalexport.com">Website</a>
                    <a href="https://mondalexport.com/support">Support</a>
                    <a href="https://mondalexport.com/privacy">Privacy</a>
                    <a href="https://mondalexport.com/terms">Terms</a>
                  </div>
                  
                  <p style="margin: 6px 0; font-size: 12px; color: #6b6b80;">
                    © 2024 Mondal Export Zone. All rights reserved.
                  </p>
                  
                  <div class="support-note">
                    Automated message. Do not reply to this email.<br>
                    Support: <a href="mailto:support@mondalexport.com">support@mondalexport.com</a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</body>
</html>
`;

export const PASSWORD_RESET_TEMPLATE = `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>Reset Your Password</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" type="text/css">
  <style type="text/css">
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f5f2ed;
      color: #1a1a2e;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    table, td {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }

    .container {
      width: 100%;
      max-width: 560px;
      margin: 50px auto;
      background-color: #ffffff;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      border: 2px solid #e2dcd5;
    }

    .brand-header {
      background: #1a1a2e;
      padding: 30px 30px 26px;
      text-align: center;
      border-bottom: 4px solid #d97706;
    }

    .brand-logo {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      color: #ffffff;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.3px;
      text-decoration: none;
    }

    .brand-logo img {
      display: block;
      max-height: 45px;
      width: auto;
    }

    .brand-logo-text {
      display: inline-block;
      color: #ffffff;
    }

    .main-content {
      padding: 40px 40px 36px;
    }

    .title-section {
      margin-bottom: 28px;
      text-align: center;
    }

    .icon-box {
      width: 64px;
      height: 64px;
      background: #d97706;
      margin: 0 auto 18px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .icon-box span {
      color: #ffffff;
      font-size: 28px;
      font-weight: 700;
    }

    .title {
      font-size: 24px;
      font-weight: 700;
      color: #1a1a2e;
      margin-bottom: 6px;
      letter-spacing: -0.2px;
    }

    .subtitle {
      font-size: 15px;
      color: #4a4a5a;
      line-height: 1.5;
    }

    .text {
      font-size: 15px;
      line-height: 1.7;
      color: #2d2d44;
      margin-bottom: 14px;
    }

    .highlight {
      color: #d97706;
      font-weight: 600;
      background: #fef3c7;
      padding: 2px 8px;
      word-break: break-all;
    }

    .otp-section {
      background: #faf7f2;
      padding: 28px;
      margin: 24px 0;
      text-align: center;
      border: 2px solid #e2dcd5;
    }

    .otp-label {
      font-size: 13px;
      color: #4a4a5a;
      margin-bottom: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .otp-code {
      display: inline-block;
      background: #1a1a2e;
      color: #ffffff;
      font-size: 32px;
      font-weight: 700;
      letter-spacing: 10px;
      padding: 18px 36px 18px 46px;
      text-align: center;
      font-family: 'Courier New', 'Monaco', monospace;
      line-height: 1;
      border: 2px solid #d97706;
    }

    .security-note {
      background: #fef3c7;
      padding: 18px;
      font-size: 14px;
      color: #1a1a2e;
      margin: 24px 0;
      border: 2px solid #d97706;
    }

    .security-note strong {
      display: block;
      margin-bottom: 4px;
      color: #1a1a2e;
    }

    .password-tips {
      background: #f8f6f2;
      padding: 20px;
      margin: 24px 0;
      border: 2px solid #e2dcd5;
    }

    .password-tips h3 {
      color: #1a1a2e;
      font-size: 15px;
      margin: 0 0 10px 0;
      font-weight: 700;
    }

    .password-tips ul {
      margin: 0;
      padding-left: 20px;
      color: #2d2d44;
      font-size: 14px;
      line-height: 1.8;
    }

    .password-tips ul li {
      list-style-type: square;
      margin-bottom: 2px;
    }

    .cta-button {
      display: inline-block;
      background: #d97706;
      color: #ffffff;
      text-decoration: none;
      padding: 14px 36px;
      font-weight: 600;
      font-size: 15px;
      text-align: center;
      border: 2px solid #d97706;
      transition: all 0.2s ease;
      margin-top: 8px;
    }

    .cta-button:hover {
      background: #b45309;
      border-color: #b45309;
    }

    .divider {
      height: 2px;
      background: #e2dcd5;
      margin: 24px 0;
    }

    .footer {
      padding: 28px 40px 30px;
      text-align: center;
      background: #faf7f2;
      color: #4a4a5a;
      font-size: 13px;
      border-top: 2px solid #e2dcd5;
    }

    .footer-links {
      margin: 14px 0 18px;
    }

    .footer-links a {
      color: #d97706;
      text-decoration: none;
      margin: 0 14px;
      font-size: 13px;
      font-weight: 500;
    }

    .footer-links a:hover {
      text-decoration: underline;
    }

    .support-note {
      font-size: 12px;
      color: #6b6b80;
      margin-top: 16px;
      line-height: 1.6;
    }

    .support-note a {
      color: #d97706;
      text-decoration: none;
    }

    .support-note a:hover {
      text-decoration: underline;
    }

    .company-info {
      font-size: 12px;
      color: #6b6b80;
      margin: 0 0 10px;
      line-height: 1.5;
    }

    @media only screen and (max-width: 600px) {
      .container {
        width: 96% !important;
        margin: 30px auto;
      }
      
      .main-content {
        padding: 28px 20px 24px;
      }
      
      .brand-header {
        padding: 24px 20px 20px;
      }
      
      .brand-logo {
        font-size: 20px;
        gap: 10px;
      }

      .brand-logo img {
        max-height: 38px;
      }
      
      .otp-section {
        padding: 20px 16px;
      }
      
      .otp-code {
        font-size: 26px;
        padding: 16px 24px 16px 34px;
        letter-spacing: 8px;
      }
      
      .footer {
        padding: 20px 20px 24px;
      }
      
      .footer-links a {
        margin: 0 8px;
        font-size: 12px;
      }

      .title {
        font-size: 22px;
      }

      .icon-box {
        width: 56px;
        height: 56px;
      }

      .icon-box span {
        font-size: 24px;
      }

      .cta-button {
        padding: 12px 28px;
        font-size: 14px;
        display: block;
        width: 100%;
      }

      .password-tips {
        padding: 16px;
      }
    }

    @media only screen and (max-width: 400px) {
      .otp-code {
        font-size: 22px;
        padding: 14px 18px 14px 28px;
        letter-spacing: 6px;
      }

      .brand-logo {
        font-size: 18px;
        gap: 8px;
      }

      .brand-logo img {
        max-height: 32px;
      }
    }
  </style>
</head>

<body>
  <table width="100%" cellspacing="0" cellpadding="0" border="0" align="center" bgcolor="#f5f2ed">
    <tbody>
      <tr>
        <td valign="top" align="center">
          <table class="container" width="560" cellspacing="0" cellpadding="0" border="0">
            <tbody>
              <tr>
                <td class="brand-header">
                  <a href="https://mondalexport.com" class="brand-logo">
                    <img src="https://mondalexport.com/images/logo-white.png" alt="Mondal Export Zone" />
                    <span class="brand-logo-text">Mondal Export Zone</span>
                  </a>
                </td>
              </tr>
              <tr>
                <td class="main-content">
                  <table width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tbody>
                      <tr>
                        <td class="title-section">
                          <div class="icon-box">
                            <span>🔒</span>
                          </div>
                          <h1 class="title">Reset Your Password</h1>
                          <p class="subtitle">Secure your account with a new password</p>
                        </td>
                      </tr>
                      
                      <tr>
                        <td>
                          <p class="text">We received a request to reset the password for your <strong>Mondal Export Zone</strong> account associated with: <span class="highlight">{{email}}</span></p>
                          <p class="text">Use the verification code below to proceed with resetting your password.</p>
                        </td>
                      </tr>
                      
                      <tr>
                        <td class="otp-section">
                          <div class="otp-label">Reset Code</div>
                          <div class="otp-code">{{otp}}</div>
                          <p style="font-size: 13px; color: #4a4a5a; margin-top: 14px; font-weight: 500;">Code expires in 10 minutes</p>
                        </td>
                      </tr>
                      
                      <tr>
                        <td>
                          <div class="security-note">
                            <strong>⚠️ Security Alert</strong>
                            If you did not initiate this password reset, secure your account immediately by contacting our support team.
                          </div>
                        </td>
                      </tr>
                      
                      <tr>
                        <td>
                          <div class="password-tips">
                            <h3>🔐 Password Security Tips</h3>
                            <ul>
                              <li>Use 12+ characters with uppercase, lowercase, numbers & symbols</li>
                              <li>Avoid reusing passwords from other accounts</li>
                              <li>Consider using a password manager</li>
                              <li>Enable two-factor authentication for extra security</li>
                            </ul>
                          </div>
                        </td>
                      </tr>
                      
                      <tr>
                        <td style="text-align: center;">
                          <a href="{{resetUrl}}" class="cta-button">Reset Password</a>
                        </td>
                      </tr>
                      
                      <tr>
                        <td>
                          <div class="divider"></div>
                          <p class="text" style="font-size: 14px; color: #4a4a5a; text-align: center;">
                            This link expires in 10 minutes. Request a new reset link from the login page if needed.
                          </p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
              
              <tr>
                <td class="footer">
                  <p style="margin: 0 0 6px; font-weight: 600; color: #1a1a2e;">Mondal Export Zone</p>
                  <p class="company-info">Security Team</p>
                  
                  <div class="footer-links">
                    <a href="https://mondalexport.com/security">Security</a>
                    <a href="https://mondalexport.com/support">Help Center</a>
                    <a href="https://mondalexport.com/privacy">Privacy</a>
                    <a href="{{unsubscribeUrl}}">Unsubscribe</a>
                  </div>
                  
                  <p style="margin: 6px 0; font-size: 12px; color: #6b6b80;">
                    © 2024 Mondal Export Zone. All rights reserved.
                  </p>
                  
                  <div class="support-note">
                    Automated security message. Do not reply.<br>
                    Security: <a href="mailto:security@mondalexport.com">security@mondalexport.com</a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
</body>
</html>
`;