## Environment Setup

1. Copy the provided sample file and rename it to `.env` inside the `backend` directory:
```bash
cp backend/.env.example backend/.env
```

2. Open `backend/.env` and replace the placeholder values with your real credentials.

The `.env.example` file lists every variable required by the backend, including database credentials (`MONGODB_URI`), authentication settings (`JWT_SECRET`) and services like Cloudinary.

### SMS Configuration

To enable SMS sending, set the following variables in your `.env` file:

```ini
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

These credentials are used by the `/api/sms/send` endpoint to deliver messages within Bangladesh. You can also check Twilio configuration health via `/api/sms/status`.
### Consent Requirements

When signing up via `/api/users/register`, include the following boolean fields in the request body:

- **`marketingConsent`** – indicates that the user agrees to receive marketing messages.
- **`privacyAccepted`** – confirms acceptance of the privacy policy.

Both fields must be present and set to `true`; otherwise the server returns a `400` status code.

### Server Source

The main API server lives in `backend/server.js`. Older copies of the
server files that previously existed in the repository root have been
removed to keep this directory as the single source of truth.

When the frontend and backend are hosted on different domains, configure your `.env` file with:

COOKIE_SAMESITE=None
COOKIE_SECURE=true

These settings ensure authentication cookies work correctly across domains.

### Social Login Redirect URIs

If Google/Facebook login shows `redirect_uri_mismatch`, make sure your backend sends the exact callback URL that is registered in the provider console.

Set these environment variables in `backend/.env`:

```ini
BACKEND_URL=https://your-api-domain.com
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
# Optional override (recommended when your provider requires one exact URL)
GOOGLE_REDIRECT_URI=https://your-api-domain.com/api/user/auth/google/callback

FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
# Optional override
FACEBOOK_REDIRECT_URI=https://your-api-domain.com/api/user/auth/facebook/callback
```

Notes:
- `GOOGLE_REDIRECT_URI` and `FACEBOOK_REDIRECT_URI` are optional overrides.
- If overrides are not set, the backend builds callback URLs from `BACKEND_URL` (or the incoming request host/protocol).
- The final callback must match exactly what is configured in Google/Facebook developer settings.