const emailWrapper = (title, body) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif; background-color: #f8fafc; padding: 0; margin: 0; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;">
    <div style="max-width: 100%; padding: 40px 20px;">
        <!-- Company Header -->
        <div style="max-width: 600px; margin: 0 auto 30px auto; text-align: center;">
            <div style="margin-bottom: 20px;">
                <div style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); border-radius: 12px; margin-bottom: 15px;">
                    <span style="color: white; font-size: 20px; font-weight: 700; letter-spacing: -0.5px;">MEZ</span>
                </div>
            </div>
            <h1 style="font-size: 28px; font-weight: 700; color: #1e293b; margin: 0 0 10px 0; line-height: 1.2;">Mondal Export Zone</h1>
            <p style="font-size: 14px; color: #64748b; margin: 0; font-weight: 400;">Global Export Solutions</p>
        </div>
        
        <!-- Email Content Container -->
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08); border: 1px solid #e2e8f0;">
            
            <!-- Email Title Section -->
            <div style="padding: 40px 40px 20px 40px; background: linear-gradient(to right, #f8fafc, #ffffff); border-bottom: 1px solid #f1f5f9;">
                <h2 style="margin: 0; font-size: 22px; font-weight: 600; color: #1e293b; text-align: center;">${title}</h2>
                <div style="text-align: center; margin-top: 15px;">
                    <span style="display: inline-block; width: 60px; height: 4px; background: linear-gradient(to right, #4f46e5, #7c3aed); border-radius: 2px;"></span>
                </div>
            </div>
            
            <!-- Email Body Content -->
            <div style="padding: 35px 40px 40px 40px; color: #334155; font-size: 15px; line-height: 1.7;">
                ${body}
            </div>
            
            <!-- Contact Information -->
            <div style="padding: 30px 40px; background-color: #f8fafc; border-top: 1px solid #e2e8f0;">
                <div style="display: flex; flex-wrap: wrap; gap: 30px; justify-content: space-between; margin-bottom: 25px;">
                    <div>
                        <p style="font-size: 13px; color: #64748b; margin: 0 0 8px 0; font-weight: 600;">CONTACT</p>
                        <p style="font-size: 14px; color: #1e293b; margin: 0;">support@mondalexport.com</p>
                        <p style="font-size: 14px; color: #1e293b; margin: 5px 0 0 0;">+1 (555) 123-4567</p>
                    </div>
                    <div>
                        <p style="font-size: 13px; color: #64748b; margin: 0 0 8px 0; font-weight: 600;">ADDRESS</p>
                        <p style="font-size: 14px; color: #1e293b; margin: 0;">123 Business District</p>
                        <p style="font-size: 14px; color: #1e293b; margin: 5px 0 0 0;">New York, NY 10001</p>
                    </div>
                </div>
                <div style="border-top: 1px solid #e2e8f0; padding-top: 20px;">
                    <p style="font-size: 12px; color: #94a3b8; margin: 0 0 10px 0; text-align: center;">
                        This email was sent to you as a registered contact of Mondal Export Zone
                    </p>
                </div>
            </div>
        </div>
        
        <!-- Footer -->
        <div style="max-width: 600px; margin: 30px auto 0 auto; text-align: center;">
            <div style="margin-bottom: 20px;">
                <a href="#" style="display: inline-block; margin: 0 10px; text-decoration: none;">
                    <img src="https://img.icons8.com/ios/50/4f46e5/linkedin.png" alt="LinkedIn" width="20" style="vertical-align: middle;">
                </a>
                <a href="#" style="display: inline-block; margin: 0 10px; text-decoration: none;">
                    <img src="https://img.icons8.com/ios/50/4f46e5/twitter.png" alt="Twitter" width="20" style="vertical-align: middle;">
                </a>
                <a href="#" style="display: inline-block; margin: 0 10px; text-decoration: none;">
                    <img src="https://img.icons8.com/ios/50/4f46e5/facebook.png" alt="Facebook" width="20" style="vertical-align: middle;">
                </a>
                <a href="#" style="display: inline-block; margin: 0 10px; text-decoration: none;">
                    <img src="https://img.icons8.com/ios/50/4f46e5/globe.png" alt="Website" width="20" style="vertical-align: middle;">
                </a>
            </div>
            <p style="font-size: 12px; color: #94a3b8; margin: 0; line-height: 1.5;">
                &copy; ${new Date().getFullYear()} Mondal Export Zone. All rights reserved.<br>
                <a href="#" style="color: #4f46e5; text-decoration: none;">Privacy Policy</a> • 
                <a href="#" style="color: #4f46e5; text-decoration: none;">Terms of Service</a> • 
                <a href="#" style="color: #4f46e5; text-decoration: none;">Unsubscribe</a>
            </p>
        </div>
    </div>
</body>
</html>
`;

export default emailWrapper;