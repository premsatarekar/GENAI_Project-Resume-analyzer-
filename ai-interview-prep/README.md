# AI Interview Prep

A multi-user web app where you create interview question sets, choose how every answer should be structured, and let AI write the answers.

## Features

- Email and password signup with email verification, Google login, forgot and reset password, change password
- Secure sessions: httpOnly cookies, short-lived access token, rotating refresh token, login lockout
- Question sets: up to 10 questions per set, technology, experience level, choose answer sections
- AI answers in your chosen structure (validated JSON), live progress, regenerate one answer, copy code
- Daily usage limit (enforced on the server), every user sees only their own data

## Tech stack

- Frontend: React (Vite), Tailwind CSS, React Router, React Hook Form, Zod, Axios
- Backend: Node.js, Express, MongoDB Atlas (Mongoose), Zod, JWT, Nodemailer
- AI: Google Gemini API (behind `server/src/services/aiService.js`)

## Setup

Requirements: Node.js 20 or newer, a MongoDB Atlas database, a Google AI Studio API key.
Optional for full features: Mailtrap (test emails) and a Google OAuth client (Google login).

1. Server

```bash
cd server
npm install
cp .env.example .env
# fill in the values in .env
npm run dev
```

2. Client (in a second terminal)

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

## Environment variables

Server (`server/.env`): NODE_ENV, PORT, MONGODB_URI, CLIENT_URL, JWT_ACCESS_SECRET,
SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM,
GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL,
AI_API_KEY, AI_MODEL, AI_TIMEOUT_MS, AI_MAX_OUTPUT_TOKENS.

Client (`client/.env`): VITE_API_URL.

Never commit real `.env` files.

## Useful scripts (run inside `server`)

- `npm run test:ai` makes one real AI call
- `npm run test:prompt` checks prompt building and answer validation (no AI call)
- `npm run test:prompt:ai` runs the same with real AI calls
- `npm run test:models` checks the database models and the daily limit logic

## Project structure

- `server/src`: config, constants, controllers, middleware, models, routes, services, utils, validators
- `client/src`: api, components, constants, context, data (all UI text), hooks, layouts, pages, routes, schemas, utils

## Notes

- Limits: 10 questions per set, 50 sets per user, 30 AI answers per day (3 full sets).
- AI answers can contain mistakes. Verify important details.
