# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript and enable type-aware lint rules. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Referral Program

When signing up you can optionally enter a friend's referral code. After you create an account and log in, your own referral code will be shown so you can share it with others. You can also view it anytime from the **My Profile** page.

# Mondal Export Zone

This repository contains the source code for the Mondal Export Zone application.

## Environment Setup

1. Copy the example environment file and rename it to `.env` inside the `backend` directory:

```bash
cp backend/.env.example backend/.env
```

2. Open `backend/.env` and replace the placeholder values with your real credentials.

The backend requires values such as your MongoDB connection string, SMTP settings and `LOW_STOCK_THRESHOLD`.

When the frontend and backend are hosted on different domains, configure your `.env` file with:

```
COOKIE_SAMESITE=None
COOKIE_SECURE=true
```

These settings ensure authentication cookies work correctly across domains.

### Language and currency

Use the selector in the navigation bar to manually choose your preferred language and currency. Your selection is saved locally so it is remembered on your next visit.

## SSE Token Requirement

Real-time updates are delivered via Server-Sent Events (SSE). The frontend now
includes the authentication token as a `token` query parameter when opening the
SSE connection. Make sure that any deployment or local build uses a recent
version of the frontend so that this parameter is included. After updating, run
the build process again (e.g. `npm run build`) and redeploy the generated
assets.


