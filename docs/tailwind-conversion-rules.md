# Bootstrap → Tailwind v4 Conversion Rules (Sohojogi Frontend)

You are converting Next.js page components from Bootstrap classes to Tailwind CSS.
Bootstrap CSS/JS/jQuery have been REMOVED from the app. Tailwind v4 is the only styling system.

## Global facts
- Tailwind v4 with custom breakpoints (already configured in `src/app/globals.css`):
  `xs:400px sm:576px md:768px lg:992px xl:1200px 2xl:1400px` — they mirror Bootstrap, so `md:`/`lg:` map 1:1.
- Brand tokens available as utilities: `bg-brand` (#14532D), `text-brand`, `bg-brand-deep`, `text-brand-mid`/`bg-brand-mid` (#059669), `bg-brand-soft` (#ECF5EF-ish emerald-50), `bg-accent`/`text-accent` (#F97316), `bg-accent-soft`.
- `body { overflow-x: clip }` already set — never add global overflow hacks.

## Pre-built component classes (use these, do NOT redefine)
Defined in globals.css as Tailwind utilities:
- Layout: `page-container` (mx-auto max-w-[1320px] px-4 sm:px-5), `section-pad` (py-10 md:py-14)
- Cards: `card-tl` (rounded-2xl white bordered card), `card-glass`
- Buttons: `btn` (base) + variants `btn-primary` (brand green), `btn-accent` (orange), `btn-outline`, `btn-outline-danger`, `btn-outline-success`, `btn-danger`, `btn-ghost`, sizes `btn-sm`, `btn-lg`
- Forms: `input-tl`, `select-tl`, `label-tl`
- Badges: `badge`, `badge-green`, `badge-red`, `badge-amber`, `badge-slate`, `badge-blue`
- Chips: `chip`, `chip-active`
- Tables: `table-wrap` (overflow-x-auto wrapper), `table-tl` (styled table, add `min-w-[640px]` feel built-in)
- Alerts: `alert-success`, `alert-danger`, `alert-warning`, `alert-info`
- Misc: `spinner`, `section-title`, `section-subtitle`, `icon-btn`, `hover-elevate`, `skeleton`, `skeleton-circle`, `snap-x-row` (mobile horizontal scroller with snap), `pulse-dot`, `pulse-dot-danger`, `hero-mesh-bg`, `gradient-text-emerald`, `health-card-metallic`, `chip-gold`, `animate-fade`, `animate-modal`
- Modal (React): import `Modal` + `ModalCloseButton` from `@/components/common/Modal`; global modals (login/join/location) open via `useUIStore` (`@/store/uiStore`): `openModal('login')`, `openModal('join')`, `openModal('location')`.

## Class mapping (Bootstrap → Tailwind)
Spacing scale changes! Bootstrap `3` = 1rem = Tailwind `4`. Map:
`1→1 (0.25rem)`, `2→2 (0.5rem)`, `3→4`, `4→6`, `5→12`. Half-steps (`1.5`,`2.5`,`3.5`) keep the same numeric value (Tailwind v4 supports them).

- `container` / `container-fluid` / custom 1320px container → `page-container`
- `row g-3` + `col-md-6 col-lg-4` → `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4` (g-2→gap-2, g-3→gap-4, g-4→gap-6, g-5→gap-12). Keep children order; drop `col-*` classes.
- `col-12 col-sm-6 col-lg-4` → single grid on parent, OR child `w-full sm:w-1/2` inside `flex flex-wrap gap-*`. Prefer grid.
- `d-flex`→`flex`; `d-none`→`hidden`; `d-block`→`block`; `d-inline-block`→`inline-block`; `d-inline-flex`→`inline-flex`; `d-grid`→`grid`
- `d-{bp}-flex` etc → `{bp}:flex` (e.g. `d-lg-none`→`lg:hidden`, `d-none d-md-block`→`hidden md:block`)
- `flex-column`→`flex-col`; `flex-wrap`→`flex-wrap`; `flex-grow-1`→`flex-1`; `flex-shrink-0`→`shrink-0`; `flex-fill`→`flex-1`
- `align-items-center`→`items-center`; `align-items-start/end/baseline/stretch`→`items-start/end/baseline/stretch`; `justify-content-between/center/end/start`→`justify-between/center/end/start`
- `align-self-center`→`self-center`
- `gap-2`→`gap-2` (flex gap same scale in v4)
- `mt-3`→`mt-4`, `mb-2`→`mb-2`, `ms-auto`→`ml-auto`, `me-2`→`mr-2`, `mx-auto`→`mx-auto`, `my-4`→`my-6`
- `p-3`→`p-4`, `px-4 py-2`→`px-6 py-2`? NO — padding uses same map: `p-4`→`p-6`, `px-4`→`px-6`, `py-2`→`py-2`.
- `text-center`→`text-center`; `text-start`→`text-left`; `text-end`→`text-right`; `text-truncate`→`truncate`
- `fw-bold`→`font-bold`; `fw-semibold`→`font-semibold`; `fw-medium`→`font-medium`; `fst-italic`→`italic`
- `small`→`text-sm`; `fs-1→text-4xl`, `fs-2→text-3xl`, `fs-3→text-2xl`, `fs-4→text-xl`, `fs-5→text-lg`, `fs-6→text-base`
- `text-muted`→`text-slate-500`; `text-dark`→`text-slate-900`; `text-body`→`text-slate-700`; `text-primary`→`text-blue-600`; `text-success`→`text-emerald-600`; `text-danger`→`text-red-600`; `text-warning`→`text-amber-500`; `text-info`→`text-cyan-600`; `text-secondary`→`text-slate-500`
- `bg-light`→`bg-slate-100`; `bg-white`→`bg-white`; `bg-body`→`bg-white`; `bg-primary`→`bg-blue-600`; `bg-success`→`bg-emerald-600`; `bg-danger`→`bg-red-600`; `bg-warning`→`bg-amber-400`; `bg-info`→`bg-cyan-500`; `bg-secondary`→`bg-slate-500`; `bg-dark`→`bg-slate-900`
- `bg-success-subtle`→`bg-emerald-50`; `bg-danger-subtle`→`bg-red-50`; `bg-warning-subtle`→`bg-amber-50`; `bg-info-subtle`→`bg-cyan-50`; `bg-primary-subtle`→`bg-blue-50`; `bg-secondary-subtle`→`bg-slate-100`
- `bg-{color}-bg-opacity-10` → e.g. `bg-emerald-600/10` (Tailwind opacity slash)
- `border`→`border border-slate-200`; `border-0`→`border-0`; `border-bottom`→`border-b border-slate-200`; `border-top`→`border-t border-slate-200`; `border-start`→`border-l`; `border-end`→`border-r`; `border-light`→`border-slate-100`; `border-light-subtle`→`border-slate-100`; `border-{color}-subtle`→`border-emerald-200` etc; `border-dashed`→`border-dashed`
- `rounded-1→rounded-md`, `rounded-2→rounded-lg`, `rounded-3→rounded-xl`, `rounded-4→rounded-2xl`, `rounded-5→rounded-3xl`, `rounded-circle`→`rounded-full`, `rounded-pill`→`rounded-full`, `rounded-top`→`rounded-t-xl`
- `shadow-sm`→`shadow-sm`; `shadow`→`shadow`; `shadow-lg`→`shadow-lg`; `border-0 shadow-sm card` → `card-tl !border-0` or plain utilities
- `card` (+`card-body`) → `card-tl` on wrapper + `p-4`/`p-5` inside; `card-header`→`border-b border-slate-100 px-4 py-3`; `card-footer`→`border-t ...`
- `btn btn-primary` → `btn-primary` (brand green). `btn btn-outline-primary`→`btn-outline`. `btn btn-sm`→`btn-sm` (it includes btn). `btn btn-light`→`btn-outline`. `btn-close`→ use `icon-btn` with `<span className="material-symbols-rounded">close</span>`.
- `form-control`→`input-tl`; `form-select`→`select-tl`; `form-label`→`label-tl`; `form-check`/`form-check-input`→`h-4 w-4 accent-emerald-600`; `input-group`→`flex` with joined rounded classes
- `table`→`table-tl` inside `table-wrap`; `table-responsive`→`table-wrap`; `table-sm`→drop (already compact); `thead-light`→drop
- `badge bg-*`→`badge-green/red/amber/slate/blue` or `badge` + bg/text utilities
- `alert alert-*`→`alert-success` etc; `alert-dismissible`→flex with close button
- `nav nav-pills`→`flex gap-1` with `btn`-like items; active pill = `bg-brand text-white`
- `modal`/`data-bs-toggle="modal" data-bs-target="#x"` → React state + `Modal` component (local modal) or `useUIStore` (global login/join/location). Remove ALL `data-bs-*` attributes.
- `collapse`/`data-bs-toggle="collapse"` → `useState` boolean, conditionally render or `hidden`.
- `dropdown`/`data-bs-toggle="dropdown"` → `useState` + conditional panel + outside-click close.
- `position-relative`→`relative`; `position-absolute`→`absolute`; `position-fixed`→`fixed`; `position-sticky`→`sticky`; `top-0/bottom-0/start-0/end-0`→`top-0/bottom-0/left-0/right-0`; `translate-middle`→`-translate-x-1/2 -translate-y-1/2`
- `z-1 z-2 z-3`→`z-10 z-20 z-30`; `z-index` inline styles keep
- `w-100`→`w-full`; `h-100`→`h-full`; `min-vh-100`→`min-h-screen`; `vh-100`→`h-screen`; `mw-100`→`max-w-full`
- `text-nowrap`→`whitespace-nowrap`; `text-break`→`break-words`; `user-select-none`→`select-none`
- `overflow-hidden`→`overflow-hidden`; `pe-none`→`pointer-events-none`
- `spinner-border`→`spinner` (+ color class); `spinner-grow`→`spinner`
- `list-group`→`divide-y divide-slate-100`; `list-group-item`→`block px-4 py-3` children; `list-unstyled`→`list-none p-0`
- `img-fluid`→`max-w-full h-auto`; `ratio ratio-16x9`→`aspect-video`
- `col-auto`→`w-auto`; `row-cols-1 row-cols-md-2`→`grid-cols-1 md:grid-cols-2`
- `g-*` gutters on `row` → `gap-*` on grid per the map above.

## Style attribute handling
- Convert meaningful inline `style={{...}}` to Tailwind arbitrary values when clean (`style={{width:'42px'}}`→`w-[42px]`), keep dynamic ones (`style={{width: pct+'%'}}`).
- Remove Bootstrap-only hacks (`!important` overrides for bs classes, `data-bs-*`).

## Responsive redesign requirements (mobile-first)
- Every `grid`/`flex` row must stack on mobile: base = 1 column, then `sm:`, `md:`, `lg:` as needed.
- Buttons in mobile rows: `w-full sm:w-auto` where a row of actions wraps.
- Tables: always wrap in `table-wrap` + `table-tl` (horizontal scroll, never page overflow).
- Hero/banner text: `text-2xl sm:text-3xl md:text-4xl` scale, `px` via `page-container`.
- Modals/dialogs: rely on `Modal` component (bottom-sheet on mobile automatically).
- Horizontal card lists on mobile: use `snap-x-row` instead of cramped grids.
- Do NOT change business logic, API calls, data flow, routes, or Bengali copy. Only markup/classes.

## Icons
Keep icon fonts as-is: `material-symbols-rounded` spans, `bi bi-*`, `fa-*` classes (CDNs still loaded).

## Definition of done per file
1. Zero `data-bs-*`, zero Bootstrap class names (grep: `btn-|form-control|col-|row|container|d-flex|d-none|text-muted|bg-light|rounded-3|shadow-sm` — the BS-specific ones).
2. Compiles: run `npx tsc --noEmit -p tsconfig.json` from `D:/Sohojogi/frontend` at the end and fix YOUR file errors.
3. No new dependencies. No changes outside your assigned files.
4. Bengali text unchanged.
