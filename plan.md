# Personal Expense Tracker — UI Build Plan

## Goal
A single-page, dependency-light expense tracker built with **HTML + CSS + JS**, Tailwind via CDN, Chart.js via CDN. Data persists in **browser localStorage**. Register is **Product** (an instrument, not a marketing page): the ledger table is the spine, the summary is the readout.

## Design direction (anti-slop)
A **ledger / receipt** aesthetic, not a SaaS dashboard.

- **Palette:** warm paper neutrals + ink, tinted toward the accent. No purple/blue gradients, no glassmorphism, no neon.
  - `--paper` warm off-white, `--surface` slightly raised paper, `--ink` near-black, `--muted` gray-ink, `--line` hairline rule.
  - `--accent` deep **ochre/terracotta** (`oklch(0.562 0.127 51.7)` = `#ae5c22`) for primary actions, the active filter, and the lead chart slice. Used sparingly (≤10% of surface).
  - Small categorical chart palette (8 muted hues) for category slices.
- **Type:** system font stack (no Inter/Roboto/DM+Serif reflex). Numbers use `font-variant-numeric: tabular-nums` so the ledger columns align. Display/amount sizes step ≥1.3 ratio.
- **Radius:** small and deliberate — 4px on inputs/buttons, 6px on panels, 10px on the summary panel and dialog. No 9999px pills.
- **Depth:** hairlines and one subtle panel border instead of heavy drop shadows. No floating stat cards.
- **Copy:** sentence case, no emoji, no exclamation points, no uppercase eyebrow labels. Empty/error states teach the space.

## Work patterns → composition
- **Compare** (browse/judge expenses): a real `<table>` ledger with row dividers, tabular numbers, right-aligned amounts.
- **Explore** (filter): a single filter bar above the table; reversible, results count shown.
- **Monitor** (summary): a right-hand panel with total, per-category average, and charts.
- Desktop: two columns (ledger left/main, summary right, sticky). Mobile (<768px): summary collapses to a top block, table reflows into stacked rows. Layout changes composition, it does not just shrink.

## Files

### `index.html`
- Semantic structure: `<header>` (wordmark, "Add expense" button), `<main>` with `<section>` for filter bar, ledger, and summary. Real landmarks and labels.
- **CDN:** Tailwind (Play CDN), Chart.js UMD.
- **Add/Edit form:** a `<dialog>` (native modal) with labeled fields — date, category (`<select>`), amount (`<input type="number" step="0.01">`), description (`<input>`). Labels are always visible; placeholders only show format. Inline validation messages.
- **Filter bar:** category select, date-from/date-to, min/max amount. Results count and clear-filters button appear only when filters are active.
- **Ledger:** `<table>` with `<thead>` columns: Date, Category, Description, Amount, Actions (edit/delete).
- **Summary panel:** total spent (large), average per category, category-breakdown donut `<canvas>`, spending-over-time bar `<canvas>`.
- **Empty state** inside the ledger and a **no-results** state for filtered-out.

### `styles.css`
- `:root` design tokens (colors, spacing scale 4/8/12/16/24/36, radii, shadows).
- Tailwind Play CDN config block to extend theme with the tokens so classes reference real tokens, not repeated literals.
- Component styles for ledger rows, the `<dialog>`, focus rings (`:focus-visible`, 2px accent outline + offset), and hover states.
- States: idle, hover, active, focus, empty, error, disabled, overflow (long descriptions truncate with title tooltip).
- Responsive breakpoint for the two-column → stacked reflow.
- `@media (prefers-reduced-motion: reduce)` disabling chart animation and transitions.

### `app.js`
- **State:** `expenses = [{ id, date, category, amount, description, createdAt }]`, `filters = { category, from, to, min, max }`, `editingId`.
- **Storage:** `load()` / `save()` to `localStorage` key `expense-tracker:v1`. Starts empty so the true empty state is part of the first run.
- **CRUD:** add, edit, delete. Delete uses **undo** (a 6-second "Expense deleted — Undo" toast) rather than a confirm dialog.
- **Derived data:** `getFiltered()` (category + date range + amount range), `summarize()` (total, per-category total/count/average/share).
- **Rendering:** `renderLedger()`, `renderSummary()`, `renderCharts()`, re-render on any state change.
- **Charts (Chart.js):** one donut (spend by category) and one bar (spend over time, grouped by month when the span exceeds 62 days, else by day). Colors read from CSS tokens at runtime; charts update rather than being recreated destructively. Respects reduced motion (animation off).
- **Formatting:** `Intl.NumberFormat` for currency and `Intl.DateTimeFormat` for dates.
- **A11y:** keyboard-complete (dialog moves focus in and returns it to the trigger; Escape closes), `aria-live` region announcing add/edit/delete and result counts.

## Steps
1. `index.html` — structure + CDN links + semantic skeleton for all four regions and the `<dialog>` form.
2. `styles.css` — tokens, Tailwind theme extension, base + components + states + responsive + reduced-motion.
3. `app.js` — storage, CRUD, filters, derived stats, render functions.
4. Wire Chart.js (donut + bar) with the token palette.
5. Write `.commandcode/design/design-system.md` + `design-system.html` extracting the real tokens.

## Verification
- Open `index.html` in a browser (Tailwind + Chart.js load from CDN, so a network connection is needed).
- Add an expense → appears in ledger, totals and both charts update; refresh → data persists.
- Edit a row → values prefill the dialog, save updates the row and stats.
- Delete a row → removed and undo restores it.
- Filter by category / date range / amount → ledger and summary both reflect the filter; clear resets; results count is correct.
- Empty state shows with no data; no-results state shows when filters exclude everything.
- Keyboard only: Tab through filter bar, open dialog, submit, close with Escape, focus returns to trigger.
- Resize to 320px / 375px / 768px / 1440px — layout reflows, table stays legible, inputs ≥16px on small screens (no iOS zoom).
- Run the design skill's `scripts/check.mjs` against the project; fix any contrast FAIL inside this build.
- Squint test: total spent and the ledger read as the two dominant things.
