// utils/emailWrapper.js
const emailWrapper = (title, body, options = {}) => {
  const {
    preheader = 'Important update from Mondal Export Zone',
    highlight = 'Trusted by exporters and buyers worldwide',
    supportEmail = 'support@mondalexportzone.com'
  } = options;

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title}</title>
      </head>
      <body style="margin:0;padding:0;background-color:#f3f5f9;font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;">
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;visibility:hidden;">
          ${preheader}
        </div>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;background-color:#f3f5f9;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 12px 36px rgba(17,24,39,0.08);">
                <tr>
                  <td style="background:linear-gradient(135deg,#b91c1c,#7f1d1d);padding:28px 32px;color:#ffffff;">
                    <p style="margin:0;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.9;">Mondal Export Zone</p>
                    <h1 style="margin:10px 0 6px;font-size:26px;line-height:1.2;font-weight:700;">${title}</h1>
                    <p style="margin:0;font-size:14px;line-height:1.45;opacity:0.95;">${highlight}</p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:28px 32px;color:#111827;font-size:15px;line-height:1.7;">
                    ${body}
                  </td>
                </tr>

                <tr>
                  <td style="padding:0 32px 24px;">
                    <hr style="border:none;border-top:1px solid #e5e7eb;margin:0;" />
                  </td>
                </tr>

                <tr>
                  <td style="padding:0 32px 28px;color:#6b7280;font-size:13px;line-height:1.65;">
                    <p style="margin:0 0 8px;">Need help? Reach us at <a href="mailto:${supportEmail}" style="color:#b91c1c;text-decoration:none;font-weight:600;">${supportEmail}</a>.</p>
                    <p style="margin:0;">© ${new Date().getFullYear()} Mondal Export Zone. All rights reserved.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
};

export default emailWrapper;