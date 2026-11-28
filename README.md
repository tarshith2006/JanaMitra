# GramSeva Digital — Empowering Rural India, Digitally

A full-stack, multilingual (English, Telugu, Hindi) digital governance and rural awareness platform built from the B.Tech Community Service Project **"Digital Governance for Rural Development"** (Dept. of CSE, SITAM, Vizianagaram, Andhra Pradesh).

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Seed SQLite database with workshops, sample field survey entries (n = 42), and sample help-desk tickets
npm run seed

# 3. Start full-stack dev server (Express API + Vite SPA on http://localhost:3000)
npm run dev

# 4. Run unit & component tests (Vitest + React Testing Library)
npm test

# 5. Type-check and build production bundle
npm run lint
npm run build
```

---

## Architecture Overview

- **`/src` (Client SPA — React + TypeScript + Vite + Tailwind CSS v4)**
  - Procedural 3D rural-to-digital floating village island (`@react-three/fiber` + `@react-three/drei` + Three.js) with scroll-driven day-to-night lighting (GSAP ScrollTrigger + Lenis) and automatic 2D SVG/CSS fallback for reduced motion or non-WebGL devices.
  - Multilingual UI (`i18next` in English, Telugu `తెలుగు`, Hindi `हिन्दी`) with a switcher on every page.
  - Offline-ready PWA (`vite-plugin-pwa`) with manifest, PNG icons, in-app install button, offline banner, and automatic offline survey queue syncing.
- **`/server` & `/server.ts` (Backend API — Express + TypeScript + SQLite)**
  - Parameterized SQLite persistence via `better-sqlite3` (mirroring `/prisma/schema.prisma` for zero-download startup).
  - Security: `bcrypt` password hashing, JWT in `HttpOnly` cookies (`Secure; SameSite=None; Partitioned` over HTTPS), `helmet`, strict CORS, rate limiting, CSRF origin/header guard, Zod input validation, and a privacy regex guard rejecting 12-digit Aadhaar numbers.
- **`/shared`**
  - Shared Zod validation schemas, official `.gov.in`/`.nic.in` portal allowlist, curated services/schemes/lessons/safety/chatbot datasets, and the cleanly isolated Farmer Hub sample service layer.

---

## API Reference

| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register `citizen` or `volunteer` account |
| `POST` | `/api/auth/login` | Public | Authenticate and set `HttpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/auth/me` | Public | Return current authenticated user or `null` |
| `POST` | `/api/auth/claim-admin` | One-time / Passcode | Claim initial Administrator account |
| `POST` | `/api/surveys` | Public (consent required) | Submit anonymous field survey response |
| `POST` | `/api/surveys/batch` | Public | Sync queued offline survey responses |
| `GET` | `/api/surveys/public-highlights` | Public | Aggregate respondent count (`n`) and top barrier |
| `GET` | `/api/surveys/summary` | Volunteer / Admin | Aggregated chart metrics with `n` & small-sample note |
| `GET` | `/api/surveys/export` | Volunteer / Admin | Download CSV export (formula-injection safe) |
| `GET` | `/api/events` | Public | List awareness workshops and registered counts |
| `POST` | `/api/events/:id/register` | Public | Reserve free workshop seat |
| `POST` | `/api/events/volunteers` | Public | Submit student volunteer application |
| `GET` | `/api/grievances` | Public / Role-scoped | List recent anonymized tickets or staff queue |
| `POST` | `/api/grievances` | Public / Authed | Lodge a help-desk ticket and get tracking code |
| `GET` | `/api/grievances/track/:code` | Public | Track ticket status (`Submitted → In Review → Resolved`) |
| `PATCH` | `/api/grievances/:id/status` | Volunteer / Admin | Update ticket status & resolution note |
| `GET/POST` | `/api/literacy/progress` | Authenticated | Sync Digital Literacy Academy progress & quiz scores |

---

## Swapping Mocked / Sample Data for Live APIs

All Farmer Hub widgets are intentionally isolated in `/shared/data/farmer.ts` (`getFarmerHubSampleData`) and clearly labelled **Sample data** in the UI. To connect live feeds:

1. **Weather**: Replace the static `weather` return block with a server-side proxy calling IMD Mausam or Open-Meteo coordinates for Vizianagaram (`18.1067° N, 83.3956° E`).
2. **Mandi Prices**: Add a server-side `/api/farmer/mandi` proxy calling the Government of India `data.gov.in` Agmarknet resource using an API key stored in server-side `process.env.DATA_GOV_API_KEY`.
3. **Crop Advisories**: Fetch state agriculture bulletins or ICAR Krishi advisories through a cached backend endpoint.

---

## Deployment Guide

- **Unified Full-Stack (Render / Railway / Cloud Run)**:
  - Build command: `npm install && npm run build`
  - Start command: `NODE_ENV=production npm start`
  - Required env vars: `JWT_SECRET` (32+ random chars), `ADMIN_PASSCODE`, `DATABASE_URL` (mount a persistent volume for SQLite).
- **Split Deployment (Vercel/Netlify frontend + Render/Railway backend)**:
  - Deploy Vite `dist/` to Vercel/Netlify and proxy `/api/*` to the Express backend URL; configure `CORS_ORIGIN` on the backend to match the frontend origin.

---

## Project Team & Credits

- **Team**: Akula Sanjay Das, Bantupalli Tarshith, Karrothu Akash, Konduru Sailaja, Lenka Jayanthi
- **Mentor**: Mr. G. Sridhar, Dept. of CSE, SITAM, Vizianagaram, Andhra Pradesh
- **Data Citation**: India Inequality Report 2022 (Oxfam India), Figure 5.3.

---

## Self-Review Checklist & Honest Notes

- [x] Procedural 3D rural-to-digital floating island with R3F + Drei, scroll-driven day-to-night lighting, GSAP ScrollTrigger + Lenis, mouse parallax, DPR cap, tab/viewport pause, and 2D SVG/CSS fallback.
- [x] All 12 core pages built and wired: Home, Services Explorer (14 official `.gov.in`/`.nic.in` services), Scheme Finder (with informational banner), Digital Literacy Academy (6 lessons, Web Speech API narration, badges, PDF certificate), Stay Safe Online (3 scam simulators, Do/Don't cards, 5-question quiz, 1930 guide), Farmer Hub (explicitly labeled Sample Data), Awareness Workshops & Gallery Lightbox, Anonymous Field Survey with offline sync, Volunteer/Admin Insights Dashboard (5 Recharts charts with actual `n` + small-sample notice + CSV export), Grievance & Help Desk + trilingual Ask GramSeva chatbot, About SITAM Project, and Role-Based Auth.
- [x] **Honest architectural notes**:
  - Runtime SQLite persistence uses `better-sqlite3` with parameterized queries mirroring `/prisma/schema.prisma` (avoiding Prisma binary engine download failures in zero-config sandboxes while keeping full relational SQLite persistence).
  - Full-screen Three.js bloom post-processing (`@react-three/postprocessing`) was omitted in favor of PBR emissive materials + dynamic point lighting + `RoomEnvironment` reflections to maintain React 19 peer-dependency stability and smooth frame rates on rural/mid-range devices.
  - Playwright E2E spec is provided in `/e2e/gramseva.spec.ts` ready to run against `http://localhost:3000` (`npx playwright test`), while Vitest unit + React Testing Library component tests run directly via `npm test`.
