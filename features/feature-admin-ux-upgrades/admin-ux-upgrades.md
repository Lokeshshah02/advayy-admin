# Feature Context: Admin UX Upgrades (`F-7`)

## Summary
Upgrade `advayy-admin` operational workflows:
1. **Global Command Palette (`Ctrl+K` / `Cmd+K`)**: Instant keyboard/click navigation across all admin workspaces from `AdminLayout`.
2. **Slide-Over Detail Drawer (`OrdersPage`, `StoresPage`)**: Inspect full itemized order breakdowns (slots, coupon discounts, wallet deductions, substitutions) and store details without leaving the table.
3. **Store Verification Control (`StoresPage`)**: Toggle `verified` status (`VERIFIED` / `UNVERIFIED`) on registered stores.
4. **Complaints Wallet Credit (`ComplaintsPage`)**: Issue optional ₹ goodwill wallet credit directly while updating or resolving complaint tickets.
5. **Coupons & Audit Trail (`CouponsAuditPage`)**: Create/toggle promo coupons (`/api/coupons`) and inspect the immutable admin action log (`/api/admin/audit-logs`).
