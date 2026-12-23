# UI Design System + Dashboard Kit

**Lab project** (frontend / UI-UX track) by **Ayomide Titus Alonge**, Ibadan, Nigeria.
Zero dependencies, no CDN, no build step: vanilla HTML, CSS and JavaScript only.
All sample data is fictional and labelled as such. No client used this kit — it
exists to prove design-system and accessibility fundamentals in the open.

## The problem

Product teams re-decide the same things on every screen: colours, spacing,
button states, error handling, dark mode, focus behaviour. The result is drift —
inconsistent UI, inaccessible corners, and slow reviews. A design system fixes
this by making decisions once, as tokens and components, and reusing them.

This lab builds that system from scratch, without a framework hiding the
fundamentals, then proves it by composing a full dashboard from the same parts.

## What's here

| Page | Purpose |
|---|---|
| `index.html` | Component gallery: every component live, with usage notes and do/don't guidance |
| `dashboard.html` | Composed dashboard: sidebar nav, KPI cards, SVG bar+line chart with data-table alternative, filterable/sortable/paginated activity table |
| `css/tokens.css` | Design tokens (single source of truth) |
| `css/components.css` | Component + layout styles, token-driven only |
| `js/kit.js` | Theme, modal (focus trap), tabs, accordion, toasts, form demo, sortable/paginated table helper |
| `js/gallery.js` / `js/dashboard.js` | Page data and wiring (fictional data) |
| `server.mjs` | Tiny zero-dependency static server for preview |
| `tests/run-tests.mjs` | Automated checks (Node built-ins only) |

## Design principles

1. **Tokens before components.** Colour, type, spacing, radius, shadow and
   motion are CSS custom properties. Components never hard-code a hex or a
   pixel spacing value, so re-theming touches one file.
2. **Semantic HTML first, ARIA second.** Real `<button>`, `<label>`, `<table>`,
   `<nav>`; ARIA only where native semantics run out (tabs, dialog, progressbar,
   sort state).
3. **State lives in the DOM contract.** `aria-expanded`, `aria-selected`,
   `aria-invalid`, `data-theme` — so the kit ports to React/Vue later without
   changing behaviour.
4. **Colour is never the only signal.** Status is always text + colour; errors
   are text + `aria-invalid`, not a red border alone.
5. **Honest scope.** Lab label on every page, fictional data labelled, known
   limitations listed below instead of hidden.

## Token architecture

- **Colour:** 27 `--color-*` tokens, defined for light (`:root`) and fully
  overridden for dark (`:root[data-theme="dark"]`) — including a dedicated
  `--color-link`, because the primary button blue that works as a background
  fails AA as link text on a dark surface (the test suite caught exactly this:
  3.28:1, fixed to 9.41:1).
- **Type:** 1.25-ratio scale, `--text-xs` → `--text-3xl`, system font stack
  (zero webfont downloads).
- **Spacing:** 4px base, `--space-1` → `--space-12`.
- **Radius / shadow / motion / layout / z-index:** tokenised, including
  `--motion-*` durations that collapse under `prefers-reduced-motion`.
- **Theme choice:** stored user preference (`localStorage`) wins, otherwise
  `prefers-color-scheme`; the toggle exposes `aria-pressed`.

## Component inventory (20)

Buttons (primary/secondary/accent/danger/ghost, disabled, loading with
`aria-busy`) · text input · select · textarea (all with label, hint, error
text) · checkbox · radio · switch (`role="switch"`) · badges · alerts
(info/success/warning/danger) · cards (+raised, KPI) · avatar · breadcrumb ·
pagination · data table (sorting with `aria-sort`, pagination, empty state) ·
modal/dialog (focus trap, Esc, backdrop close, focus restore) · toasts
(`aria-live`) · tabs (arrow-key/Home/End, roving tabindex) · accordion
(`aria-expanded`) · progress bar · skeleton loaders. The dashboard adds
composed patterns: sidebar nav, KPI grid, filter bar, inline-SVG chart.

## Accessibility decisions

- Skip link to `#main` on both pages; visible `:focus-visible` outline in a
  dedicated focus token for both themes.
- Keyboard: modal traps Tab and closes on Esc, returning focus to the opener;
  tabs follow the ARIA Authoring Practices pattern; table sort and pagination
  are real buttons.
- Chart: `role="img"` with a descriptive label **plus** a full data table
  alternative in a `<details>` element — the chart is never the only route to
  the numbers.
- `prefers-reduced-motion` disables animation/transition durations globally.
- Contrast is **computed, not eyeballed**: the test script parses the token
  hex values and calculates WCAG relative-luminance ratios. Measured results
  (all ≥ 4.5:1, WCAG AA for normal text):

  | Pair | Light | Dark |
  |---|---:|---:|
  | text on background | 15.20:1 | 17.15:1 |
  | text on surface | 16.27:1 | 15.58:1 |
  | muted text on background | 7.34:1 | 10.99:1 |
  | muted text on surface | 7.86:1 | 9.99:1 |
  | link on surface | 6.70:1 | 9.41:1 |
  | link on background | 6.26:1 | 10.36:1 |
  | on-primary on primary (button) | 6.70:1 | 5.17:1 |
  | on-accent on accent (button) | 5.18:1 | 5.18:1 |
  | success badge | 6.49:1 | 6.49:1 |
  | warning badge | 6.37:1 | 6.01:1 |
  | danger badge | 5.30:1 | 5.28:1 |
  | info badge | 7.15:1 | 5.74:1 |

## Run it

```bash
# Option A — just open the files
open index.html            # gallery; dashboard.html is linked from it

# Option B — tiny static server (Node, no install)
node server.mjs            # http://localhost:4173/ and /dashboard.html

# Tests
node tests/run-tests.mjs   # 64 checks
```

## Tests actually run

`node tests/run-tests.mjs` → **64 passed, 0 failed**. The suite verifies:
both themes define/override all 27 colour tokens; token groups exist;
24 computed contrast pairs ≥ 4.5:1; every class used in the HTML (74 in the
gallery, 44 in the dashboard) is defined in CSS; zero external URLs in any
HTML/CSS/JS file; lang/title/skip-link/ARIA wiring on both pages; JS parses.
Smoke-verified over HTTP: `/`, `/dashboard.html` and all CSS/JS assets return
200 from `server.mjs`, then the server was stopped. No browser-render or
screen-reader pass has been run yet — that is a stated limitation, not a claim.

## Limitations

- Lab/concept scope: no date picker, combobox/autocomplete, rich text, or
  data-grid virtualisation — deliberately out of scope.
- Table helper renders client-side from in-memory rows; no server pagination,
  column resizing, or row selection.
- Chart is a single fixed-scale SVG (max 50) built for the demo data, not a
  general charting library.
- Accessibility is verified by computed contrast + code checks + keyboard
  patterns, not yet by a real screen reader (NVDA/VoiceOver) or automated
  axe/Lighthouse audit.
- Theme persists via `localStorage` only; no system-theme change listener
  after first load, no per-user server preference.

## Production next steps

1. Port components to the target framework (React/Vue) keeping the same token
   names and ARIA contracts; publish tokens as a versioned package.
2. Storybook (or equivalent) with per-component stories, controls and docs
   generated from the gallery content.
3. Visual-regression tests (Playwright/Chromatic) across both themes and
   breakpoints; axe-core in CI; screen-reader pass before first client use.
4. Add the missing complex components (combobox, date picker) following the
   same token/ARIA rules, each landing with tests.

## Interview talking points

- Why tokens first, and how the dark-theme link-colour failure (3.28:1 → fixed
  with a dedicated token) shows why contrast must be computed in CI.
- Focus management: what a modal owes keyboard users (trap, Esc, restore) and
  how little code it actually takes.
- Why state in ARIA attributes makes a vanilla kit framework-portable.
- Chart accessibility: label + data table beats `aria-label` alone.
- What I deliberately left out, and the order I would add it back.

---
Author: Ayomide Titus Alonge · Ibadan, Nigeria · Lab project — sample data fictional.
