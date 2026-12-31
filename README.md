# Advayy Command (`advayy-admin`)

Vite + React + TypeScript administration and analytics portal for **Advayy**, connected by default to `https://advayy-backend.onrender.com`.

## Modules
- **Dashboard & Metrics**: Revenue, GMV, order success/failure/pending breakdown, 14-day trend pulse, category stockouts, top stores, and delivery fleet leaderboard.
- **Orders Monitor**: Filter by `ALL`, `PENDING`, `SUCCESS`, or `FAILURE`, override statuses, and export CSVs.
- **Users & Role Governance**: Search accounts, update roles, and archive removed accounts cleanly.
- **Deleted Profiles Archive**: Audit trail of self-deleted and admin-removed accounts.
- **Stores & Products Control**: Open/close stores, monitor low/out-of-stock SKUs, toggle availability, and remove items.
- **Complaints Desk & Help Shortcuts**: Triage raised user/manager/driver tickets and publish role-based mobile help shortcuts via `POST /api/help/shortcuts`.

## Scripts
```powershell
npm install
npm run dev      # http://localhost:5173
npm run build
npm test
```
