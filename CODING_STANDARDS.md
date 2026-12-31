# Advayy Command Coding Standards (`advayy-admin`)

These standards govern all Vite + React + TypeScript development in the `advayy-admin` repository. Read and follow them alongside [.github/copilot-instructions.md](./.github/copilot-instructions.md) before starting any work.

---

## 1. Reuse-First & Modular Component Design

- **Inspect existing components first**: Before building new cards, metric tiles, tables, badges, filters, charts, modals, or empty/loading states, check `src/components/common/` and `src/utils/`.
- **Single-responsibility modules**: Keep page views under `src/pages/` thin—delegate API transport to `src/services/`, state management to `src/contexts/` or `src/hooks/`, and reusable visual blocks to `src/components/`.
- **Data-driven UI**: Use typed column definitions (`DataTable`), typed status maps (`STATUS_BADGE_MAP`), and centralized formatting helpers (`formatCurrency`, `formatDateTime`, `formatPercent`) rather than duplicating conditional switches inside JSX.

---

## 2. Directory Structure

- `src/config/` — Runtime environment constants (`api.ts` targeting `VITE_API_BASE_URL` or Render production).
- `src/types/` — Shared TypeScript interfaces and union types re-exported from `src/types/index.ts`.
- `src/api/` — Centralized `apiRequest` HTTP client attaching Bearer JWT tokens and handling non-OK errors consistently.
- `src/services/` — Per-domain service wrappers (`authService.ts`, `adminService.ts`, `helpService.ts`). Never call `fetch` directly inside pages or components.
- `src/contexts/` — Authentication session state (`AuthContext.tsx`) with `localStorage` persistence.
- `src/components/layout/` — App shell (`AdminLayout.tsx`, collapsible sidebar, top bar with environment badge & live refresh trigger).
- `src/components/common/` — Reusable building blocks (`StatCard.tsx`, `StatusBadge.tsx`, `DataTable.tsx`, `SearchFilterBar.tsx`, `ModalDialog.tsx`, `FeedbackBanner.tsx`).
- `src/components/charts/` — Lightweight SVG visualizations (`OrderTrendChart.tsx`, `CategoryBreakdownBars.tsx`, `OrderOutcomeDonut.tsx`).
- `src/pages/` — Top-level admin views (`LoginPage.tsx`, `DashboardPage.tsx`, `OrdersPage.tsx`, `UsersPage.tsx`, `DeletedProfilesPage.tsx`, `StoresPage.tsx`, `ProductsPage.tsx`, `DeliveriesPage.tsx`, `HelpManagerPage.tsx`).
- `src/utils/` — Pure formatting and CSV export utilities (`formatters.ts`, `csvExport.ts`).
- `src/test/` — Unit and component tests mirroring core helpers and pages.

---

## 3. Naming Conventions

| Entity | Convention | Examples |
| :--- | :--- | :--- |
| Components & Pages | `PascalCase.tsx`, named export matching filename | `DashboardPage.tsx`, `StatCard.tsx`, `DataTable.tsx` |
| Services, utils, config | `camelCase.ts` | `adminService.ts`, `formatters.ts`, `api.ts` |
| Types | `<domain>.types.ts` (re-exported in `src/types/index.ts`) | `admin.types.ts`, `help.types.ts` |
| Constants | `UPPER_SNAKE_CASE` | `PRODUCTION_API_URL`, `ORDER_STATUS_OPTIONS` |
| Handlers & props | `handle<Action>` internally; `on<Event>` for callbacks | `handleRefresh`, `onStatusChange` |
| Booleans | `is` / `has` / `can` prefix | `isLoading`, `isSubmitting`, `hasError` |

---

## 4. Security & Operational Discipline

- Require authenticated `ADMIN` JWT tokens for all control operations; automatically sign out or surface session expiry on `401`/`403`.
- Never embed hardcoded admin passwords or secrets in frontend source or production bundles.
- Encode query parameters with `encodeURIComponent` and validate numeric inputs before dispatching mutations.
