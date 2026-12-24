# Linkly — URL Shortener Frontend

A production-ready React dashboard for the existing Express URL-shortener API. Built with Vite, React, Tailwind CSS, Axios, React Router, Lucide and Recharts.

The backend is **not** included or modified here — this app consumes the deployed API only.

## Getting started

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The dev server runs at `http://localhost:5173` by default. That origin is already allowed by the backend's CORS configuration.

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | Backend API base URL including `/api`, e.g. `https://url-shortner-de8t.onrender.com/api` or `http://localhost:3000/api`. The client avoids duplicating `/api` if already present and appends it if omitted. Defaults to `http://localhost:3000/api` when unset. |
| `VITE_SHORT_URL_BASE_URL` | No | Public host used to display/copy short links from the table or when the create response lacks a valid `shortUrl`. Defaults to the origin of `VITE_API_BASE_URL`. |

All API calls go through `src/lib/apiClient.js`, so the backend URL is defined in exactly one place.

## Scripts

- `npm run dev` — start Vite in development mode
- `npm run build` — build for production into `dist/`
- `npm run preview` — serve the production build locally

## Features

- **Dashboard** — totals from `/api/analytics`, five newest links from `/api/urls`, quick shortening form, and a real click chart.
- **Create** — client-side URL validation, loading/success/error states, generated link, copy and open actions.
- **Manage URLs** — paginated table (10/25/50/100 rows), copy, per-URL stats and delete with confirmation. Includes loading skeletons and empty/error states.
- **Analytics** — totals, derived averages/shares, clicks-per-link bar chart, click-distribution donut, and ranked URL performance.
- **UX** — toast notifications, responsive dark sidebar, mobile navigation, reusable components, centralised API service layer and shared data refresh after mutations.

## API contract used

| Endpoint | Frontend usage |
| --- | --- |
| `POST /api/shorten` `{ url }` | Create form. Uses returned `originalUrl`, `shortCode`, `shortUrl`. |
| `GET /api/urls?page&limit` | Manage table and recent links. Uses `page`, `totalPages`, `totalUrls`, `data`. |
| `GET /api/stats/:shortCode` | Per-link statistics dialog. Uses `data` from the response. |
| `DELETE /api/urls/:shortCode` | Delete confirmation flow. |
| `GET /api/analytics` | Dashboard/analytics. Uses `dashboard.totalUrls`, `dashboard.totalClicks`, `popularUrls`. |

The backend does **not** provide time-series data. Charts are therefore built only from `popularUrls` (clicks per top link and click share). Averages and percentages are derived from those real totals; no synthetic metrics are rendered.

## Structure

```text
frontend/
├── .env.example
├── index.html
├── vite.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── charts/     Recharts visualizations
    │   ├── layout/     Sidebar, topbar, app shell
    │   ├── ui/         Buttons, cards, inputs, modal, toasts, skeletons
    │   └── urls/       Create form, table, stats and delete dialogs
    ├── context/        Toast + shared refresh state
    ├── hooks/          Async data loader
    ├── lib/            Axios client, API services, formatting/validation helpers
    └── pages/          Dashboard, Create, Manage URLs, Analytics
```
