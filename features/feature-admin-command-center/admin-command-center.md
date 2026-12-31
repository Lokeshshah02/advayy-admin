# Feature: Advayy Command — Admin Control & Analytics Web App

- Feature ID: `F-1`
- Target Area: `advayy-admin`
- Tool Name: **Advayy Command**
- Status: Completed

## Goal

Build a Vite + React + TypeScript administration and analytics web application giving platform admins full visibility and operational control over the live Advayy ecosystem via `https://advayy-backend.onrender.com`.

## Scope & Modules

1. **Metrics & Executive Dashboard (`DashboardPage`)**:
   - Real-time KPI cards (GMV, Total Orders, Completed Orders, Failure/Cancellation Rate, Active Pending Queue, Active Users, Deleted Profiles, Open Stores, Low/Out-of-Stock Products).
   - 14-day interactive Order & Revenue trend visualization, Order Outcome Donut (`Success` vs `Pending` vs `Failures`), Payment Method & Self-Pickup mix, Top Stores leaderboard, Low-Stock alert feed, and Delivery Partner performance summary.
2. **Order Operations & Failure/Success/Pending Monitor (`OrdersPage`)**:
   - Filter orders across **`All`**, **`Pending (Active)`**, **`Success (Delivered)`**, and **`Failures (Cancelled / Payment Failed)`**, search by ID/store, inspect line items, override status, and export CSV reports.
3. **User Directory & Role Governance (`UsersPage`)**:
   - Search and filter users by role, inspect activity metrics, update user roles, or remove accounts cleanly.
4. **Deleted Profiles Archive (`DeletedProfilesPage`)**:
   - Audit trail of self-deleted and admin-deleted accounts (`email`, `role`, `deletedBy`, `reason`, `deletedAt`, historical stores/orders counts).
5. **Stores Control (`StoresPage`)**:
   - View every registered store, location, rating, products count, revenue, pause/open status; force-open/close stores or remove invalid listings.
6. **Master Product Catalog & Inventory Alerts (`ProductsPage`)**:
   - Inspect all SKUs across all stores, filter by `Low Stock (<=5)`, `Out of Stock`, `Discounted`, or `Unavailable`, toggle availability/stock/discount pricing inline, or delete SKUs.
7. **Delivery Fleet Ledger (`DeliveriesPage`)**:
   - Track live and historical delivery dispatches (`PENDING`, `ACCEPTED`, `PICKED_UP`, `IN_TRANSIT`, `DELIVERED`, `REJECTED`), rider earnings, and distances.
8. **Help, Shortcuts & Complaints Desk (`HelpManagerPage` & `ComplaintsPage`)**:
   - View, create (`POST /api/help/shortcuts`), edit, enable/disable, and delete role-specific Help Instructions and Quick Shortcuts consumed by the mobile app, plus documented AI Chatbot implementation effort tracker.
   - Triage and resolve customer/merchant/driver complaints raised from the mobile Help screen with priority filters and resolution notes.
