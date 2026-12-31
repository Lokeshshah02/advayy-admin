# Error Fix: Netlify 404 "Page not found" on Browser Refresh (`E-5`)

## Symptom
Refreshing or directly opening any non-root React Router path (for example `/orders`, `/users`, `/stores`, `/rider-bookings`, `/complaints`) on Netlify returned Netlify's **"Page not found" (404)** screen.

## Root Cause
`advayy-admin` uses client-side routing via `BrowserRouter`, which changes the browser URL path without creating separate HTML files in `dist/`. On full page refresh, Netlify requested that path from static hosting and failed with 404 because no SPA rewrite rule was configured.

## Fix
1. Added `public/_redirects` (`/* /index.html 200`) so Vite copies the redirect rule into `dist/_redirects`.
2. Added `netlify.toml` defining `[build]` (`command = "npm run build"`, `publish = "dist"`) and `[[redirects]]` fallback to `/index.html` with status `200`.
