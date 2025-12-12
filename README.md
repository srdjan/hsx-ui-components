# hsx-ui (semantic edition)

Fizzy-inspired, framework-free UI component library for boards, columns, and cards, with a strong
bias towards **semantic HTML** and **attribute-driven CSS**.

Key ideas:

- Use native elements (`header`, `main`, `nav`, `section`, `article`, `ol/li`, `time`, `form`,
  `fieldset`) everywhere.
- Use **a small vocabulary of attributes** to express component structure and state:
  - Component attributes (no prefix): `board`, `column`, `card`, `toggle`, `filter`, etc.
  - State attributes (`data-` prefix): `data-expanded`, `data-collapsed`, `data-progress` (e.g.,
    `close-bar`), etc.
  - Numeric component values use CSS custom properties when needed (e.g., `progress` uses
    `--hsx-progress: 0..1`).
- Let **CSS handle state** (`:has()`, container queries, custom properties).
- Keep classes mostly for skinning (e.g. `btn`, `mark`), not structural layout.

This is a clean starting point – no migration layer, no legacy BEM classes.

---

## Getting started

### 1. Include the CSS

```html
<link rel="stylesheet" href="/css/hsx-foundation.css" />
<link rel="stylesheet" href="/css/hsx-layout.css" />
<link rel="stylesheet" href="/css/hsx-board.css" />
<link rel="stylesheet" href="/css/hsx-card.css" />
<link rel="stylesheet" href="/css/hsx-button.css" />
<link rel="stylesheet" href="/css/hsx-tray.css" />
<link rel="stylesheet" href="/css/hsx-dialog.css" />
<link rel="stylesheet" href="/css/hsx-spinner.css" />
<link rel="stylesheet" href="/css/hsx-mark.css" />
<link rel="stylesheet" href="/css/hsx-close-bar.css" />
```

You can also concatenate these into a single `hsx-ui.css`.

### 2. Open the example

Open `examples/board-semantic.html` in your browser.

It demonstrates:

- Shell with top bar, sidebar, main board, and bottom nav
- Board with 3 columns (Not now, Maybe?, Done)
- Cards with:
  - CSS-only selection and inline summary
  - Golden card highlighting
  - Auto-close progress bar
- CSS-only state:
  - Show/hide Done column
  - Focus expanded column
  - Cozy/compact density
  - Golden filter emphasis

See `docs/index.html` for the full component and attribute reference.

### 3. Drive it from your backend / HTMX

hsx-ui is **SSR-first and framework-agnostic**:

- Render HTML with semantic elements and the right attributes.
- Use HTMX or your own JS only to fetch new HTML; **CSS handles UI state** where possible.
- See `docs/user-guide.md` and `docs/state-contracts.md` for the attribute “contract”.

---

## Layout

```text
hsx-ui-lib-semantic/
  css/
    hsx-foundation.css   # tokens, colors, base reset
    hsx-layout.css       # shell, topbar, sidebar, bottom nav
    hsx-board.css        # board, columns, filters, toggles, density, focus
    hsx-card.css         # cards, selection, golden, summary
    hsx-button.css       # button skins
    hsx-tray.css         # pinned & notification trays
    hsx-dialog.css       # <dialog> animations
    hsx-spinner.css      # 3-dot loading spinner
    hsx-mark.css         # circled mark highlight
    hsx-close-bar.css    # time-until-close microbar
    hsx-accordion.css    # collapsible sections (details/summary)
    hsx-alert.css        # feedback messages, dismissible banners
    hsx-badge.css        # status indicators, labels, dots
    hsx-progress.css     # progress bars, stepped progress
    hsx-tooltip.css      # CSS-only hover tooltips
    hsx-empty-state.css  # placeholder content for empty views
  examples/
    board-semantic.html       # main board demo
    components-showcase.html  # feedback & content components demo
  docs/
    user-guide.md       # narrative docs
    state-contracts.md  # exact attribute contract reference
```

## Theme switching

Colors are defined once with `light-dark()` in `hsx-foundation.css`. By default hsx-ui follows
system preference. To force a mode, set `data-theme="light"` or `data-theme="dark"` on `<html>`.

Optional CSS-only switcher (works on `file://` pages):

```html
<fieldset theme-switch aria-label="Theme">
  <label theme-light><input type="radio" name="theme" value="light" /></label>
  <label theme-auto><input type="radio" name="theme" value="auto" checked /></label>
  <label theme-dark><input type="radio" name="theme" value="dark" /></label>
</fieldset>
```

This affects the current page only. For persistence, render `data-theme` on `<html>` from your
backend.

For the multi-page docs site with persistent theme switching via links (`/__theme?...`), run:

`deno task docs:serve`

## Browser support

hsx-ui relies on modern CSS features:

- `:has()` for stateful styling.
- Container queries and `cqi` units for responsive layouts.
- OKLCH colors and `light-dark()` for automatic theming.

Use current stable Chrome/Edge, Safari, or Firefox. Typed `attr()` and `@function` utilities are
optional enhancements with fallbacks.
