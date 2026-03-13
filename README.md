# Auto-Capture Lead Form & Form Interaction Tracking System

Modern full-stack SaaS demo built with Next.js, MongoDB, Chart.js, Tailwind CSS, and Socket.io. The app simulates how marketing software tracks visitor form interaction, detects browser autofill, and stores draft leads even when a visitor never clicks submit.

## Features

- Landing page with premium SaaS UI and delayed popup lead form
- 60-second popup trigger plus manual demo launch CTA
- Draft lead autosave on typing, field changes, and autofill detection
- Immediate draft save when the phone field becomes non-empty
- Visitor session tracking for device, browser, language, timezone, and duration
- Admin dashboard with KPI cards, Chart.js analytics, live socket refresh, filters, search, pagination, and CSV export

## Stack

- Next.js App Router with TypeScript
- MongoDB with Mongoose
- Socket.io for real-time updates
- Tailwind CSS v4
- Chart.js via react-chartjs-2

## Setup

1. Create a `.env.local` or `.env` file from `.env.example`.
2. Start MongoDB locally or provide a hosted MongoDB URI.
3. Install dependencies with `npm install`.
4. Run the app with `npm run dev`.
5. Open `http://localhost:3000` for the landing demo and `http://localhost:3000/dashboard` for the admin console.

## Core API Routes

- `POST /api/session`
- `POST /api/draft-lead`
- `POST /api/submit-lead`
- `GET /api/leads`
- `GET /api/leads/export`
- `GET /api/analytics`

## Notes

- The app uses a custom Next.js server so Socket.io and route handlers share one process.
- The dashboard intentionally has no auth in this iteration because the scope was explicitly changed during planning.
- Draft leads upsert by `sessionId`, which keeps repeated edits in a single lead row for the active visitor session.
