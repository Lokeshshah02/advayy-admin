# Feature: Hourly Rider Bookings & Shift Analytics

- Feature ID: `F-2`
- Target Area: `advayy-admin` (Advayy Command)
- Status: Completed

## Goal

Surface comprehensive platform analytics and operational control in **Advayy Command** for Store Manager hourly rider bookings (₹200/hr bulk delivery shifts).

## Scope

1. Extend `DashboardPage.tsx` with:
   - Hourly Shift Revenue, Booked Hours, Active/Requested Shifts, and Average Bulk Orders per Hour KPI card
   - Hourly Booking Duration Breakdown chart (`1 hr`, `2 hrs`, `3+ hrs`).
2. Add `RiderBookingsPage.tsx` (`/rider-bookings`) in sidebar navigation:
   - Filter by status (`ALL`, `REQUESTED`, `ACCEPTED`, `ACTIVE`, `COMPLETED`, `CANCELLED`), search by store/partner/city
   - View shift hours, ₹200/hr total payout, cost per bulk order, check-in PIN, and Admin status override (`COMPLETED` / `CANCELLED`)
   - CSV export of hourly rider bookings.
