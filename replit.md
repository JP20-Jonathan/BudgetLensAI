# Badget

Personal budget tracker — a dark glassmorphic web app for tracking monthly expenses, income, and budget breakdowns with charts.

## Run & Operate

- `pnpm --filter @workspace/badget run dev` — run the frontend (port auto-assigned)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- Required env: `DATABASE_URL` — Postgres connection string (not used yet; app uses IndexedDB)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind (dark theme via custom CSS vars)
- Charts: Recharts (PieChart, BarChart, AreaChart, RadarChart)
- Persistence: IndexedDB (via custom DB helper, no backend needed)
- API: Express 5 (scaffolded, not yet used)
- DB: PostgreSQL + Drizzle ORM (scaffolded, not yet used)

## Where things live

- `artifacts/badget/src/` — all frontend code
- `artifacts/badget/src/lib/constants.ts` — CATS (categories with emojis), FREQS, types
- `artifacts/badget/src/lib/utils.ts` — fCOP formatter, number parser, date helpers
- `artifacts/badget/src/lib/db.ts` — IndexedDB wrapper
- `artifacts/badget/src/lib/store.tsx` — React context / state management + toasts
- `artifacts/badget/src/pages/` — Dashboard, Gastos, Presupuesto, Ingresos
- `artifacts/badget/src/components/` — Sidebar, AddModal, ExpenseItem, BgCanvas, ConfirmDialog

## Architecture decisions

- **IndexedDB for persistence** — no backend needed for a personal finance tool; data lives in the browser.
- **Custom dark CSS theme** — uses CSS custom properties (`--bg0`, `--t1`, `--blue`, etc.) instead of Tailwind defaults, matching the original dark glassmorphic design.
- **Live number formatting** — `formatAmountInput()` strips non-digits and re-formats with `toLocaleString('es-CO')` on every keystroke.
- **Recharts for charts** — PieChart/BarChart/AreaChart/RadarChart across Dashboard, Presupuesto, and Ingresos pages.
- **React context** for global state (`StoreProvider`) — wraps the whole app and exposes registros, CRUD operations, and toast notifications.

## Product

- Dashboard with stat cards (fijos, variables, ingresos, balance), donut distribution chart, recent entries, upcoming payments, and category bar chart
- Gastos page with filter tabs (all/fijo/variable/imprevisto/ingreso) and full CRUD
- Presupuesto page with stacked bar chart and radar chart by category
- Ingresos page with area chart (income evolution) and income CRUD
- Add/Edit modal with type selector, frequency picker (semanal/quincenal/mensual/anual/custom), live amount formatting, range support for variable expenses

## User preferences

- Spanish UI throughout
- Colombian peso formatting (es-CO locale, no decimal places)
- Dark theme only
- Emoji category icons (not generic icons)

## Gotchas

- `formatAmountInput()` strips all non-digit characters before formatting — keep this consistent across all amount inputs
- The `monthlyCost()` utility normalizes all frequency types to a monthly equivalent for dashboard totals
- CSS custom variables define the entire dark theme — do not use Tailwind color utilities for the main layout

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
