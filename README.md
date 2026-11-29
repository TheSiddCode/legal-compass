# Legal Compass AI

Legal Compass is a React + TypeScript legal information application with an Express API for authentication, AI chat, and Razorpay payments.

## Requirements

- Node.js 20 or newer
- MongoDB
- A Gemini API key for AI chat
- Razorpay API keys for payments
- Supabase project URL and publishable/anon key if the Supabase integration is used

## Local setup

1. Install frontend dependencies from the repository root:

```bash
npm install
```

2. Install backend dependencies:

```bash
cd backend
npm install
cd ..
```

3. Copy `.env.example` to `.env` at the repository root and `backend/.env.example` to `backend/.env`. Fill in the values from your own services. Never commit either `.env` file.

4. Start the API:

```bash
cd backend
npm run dev
```

5. In a second terminal, start the frontend:

```bash
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:5001`. For deployment, set `VITE_API_URL` to the API origin only (for example, `https://api.example.com`, without a trailing `/api`).

## Backend environment

See `backend/.env.example` for all required variables:

- `MONGODB_URI` — MongoDB connection string.
- `JWT_SECRET` — random secret with at least 32 characters.
- `CLIENT_URL` — comma-separated allowed frontend origins in production.
- `GEMINI_API_KEY` — server-only Gemini API key. It must never use a `VITE_` prefix.
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` — server-side Razorpay credentials.

## Frontend environment

See `.env.example`. The Supabase publishable/anon key is intended for browser use, but database access must still be protected by correct Supabase Row Level Security policies. Do not put service-role keys in frontend variables.

## API endpoints

- `GET /api/health`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/verify`
- `POST /api/ai/chat`
- `POST /api/payments/create-order` (authenticated)
- `POST /api/payments/verify` (authenticated)

## Security notes

- Rotate any credentials that were ever committed to Git history. Removing a secret from the latest commit does not remove it from previous commits.
- Use unique production secrets and restrict MongoDB network access.
- Configure Supabase Row Level Security before using client-side database access.
- Use Razorpay test keys and test transactions before enabling live payments.
