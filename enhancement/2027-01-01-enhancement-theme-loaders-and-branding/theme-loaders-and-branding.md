# Enhancement: Dark & Light Theme, Branding Cleanup, and Screen Loaders (`EN-4`)

## Summary
- **Dark & Light Mode (`ThemeContext`)**: Add persistent light/dark theme switching (`@advayy_command/theme` in `localStorage`) with full CSS custom-property coverage across sidebar, cards, tables, charts, inputs, badges, and login screen, plus a theme toggle control in `AdminLayout` and `LoginPage`.
- **Branding Cleanup**: Remove the `Platform Control OS` subtitle from `AdminLayout.tsx` so the portal cleanly identifies as **Advayy Command**.
- **Loaders & Anti-Glitch UX**:
  - Create reusable `Loader`, `SkeletonTable`, and `DashboardSkeleton` components in `src/components/common/Loader.tsx`.
  - Upgrade `DataTable.tsx` to accept `isLoading` and `loadingMessage` so tables show skeleton rows on initial load (eliminating the `"No records..."` flash) and a subtle top syncing bar during refetches.
  - Add skeleton/loading states across `DashboardPage`, `OrdersPage`, `UsersPage`, `DeletedProfilesPage`, `StoresPage`, `ProductsPage`, `DeliveriesPage`, `RiderBookingsPage`, `ComplaintsPage`, and `HelpManagerPage`.
  - Add `src/hooks/useDebouncedValue.ts` so search inputs debounce API requests and avoid rapid loading flicker/stale-response glitches.

## State Management Note
- `advayy-admin` currently uses React Context (`AuthContext`, `ThemeContext`) for cross-app UI/session state and component hooks (`useState` / `useEffect` / `useCallback`) backed by domain services (`adminService`, `helpService`, `authService`). Neither Redux nor TanStack Query is currently installed.
