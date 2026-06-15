---
name: Badget large feature set
description: Architecture decisions from the major feature upgrade (payment flow, suspend, context panel, card visual overhaul)
---

## Key patterns

**PayDialog / SuspendDialog:** Both are rendered at App.tsx level via `pendingPayId` / `suspendTargetId` state. `handleTogglePaid` in App.tsx intercepts the toggle for unpaid items and opens PayDialog instead of calling markPaid directly.

**calcNextDate:** Exported from `store.tsx` — used in PayDialog to show next recurring payment date.

**unmarkPaid / suspendRegistro / reactivateRegistro:** Added to StoreCtx. App.tsx passes these as callbacks (`onUnmarkPaid`, `onSuspend`, `onReactivate`) down to Dashboard and Gastos, then into ExpenseItem. ExpenseItem shows a config ⋮ menu that exposes these actions.

**ContextPanel:** Shown at ≥1400px via CSS media query. Lives in `.main-content-wrap` as a flex sibling to `.main-content-inner`. Receives `hoveredRecord` from App.tsx state set by `onHover` callbacks threaded through pages → ExpenseItem. Shows financial health ring, upcoming payments, or hovered item details.

**Tarjetas.tsx:** Now calls `useStore()` directly (addCard, updateCard, deleteCard) — it's rendered inside StoreProvider so this is safe. Does NOT receive cards/add/update as props from App.tsx.

**EncryptedBlock:** React component using setInterval to cycle random chars; creates scanning/encrypting effect on card numbers. Only last 4 digits are shown clearly.

**Month color coding (Gastos history):** 3-color palette (blue/violet/amber) assigned by `(year*12+month) % 3`. Applied as `borderLeftColor` on historial-month-header.

**Near-due threshold:** 15 days. Items <15d from due go to "⚡ Por vencerse", ≥15d go to "📅 Mensualidades pendientes".

**Why calcNextDate is exported:** PayDialog needs it to show the next recurring date before the user confirms payment.

**How to apply:** When adding new payment-related dialogs, follow the same App-level state intercept pattern. Never call store actions directly from leaf components unless they don't need prop callbacks (like Tarjetas).
