# fz-ui (semantic edition)

Fizzy-inspired, framework-free UI component library for boards, columns, and cards,
with a strong bias towards **semantic HTML** and **data-attribute–driven CSS**.

Key ideas:

- Use native elements (`header`, `main`, `nav`, `section`, `article`, `ol/li`, `time`, `form`, `fieldset`) everywhere.
- Use **a small vocabulary of `data-*` attributes** to express UI state and structure.
- Let **CSS handle state** (`:has()`, container queries, custom properties).
- Keep classes mostly for skinning (e.g. `.fz-btn`, `.fz-mark`), not structural layout.

This is a clean starting point – no migration layer, no legacy BEM classes.

---

## Getting started

### 1. Include the CSS

```html
<link rel="stylesheet" href="/css/fz-foundation.css" />
<link rel="stylesheet" href="/css/fz-layout.css" />
<link rel="stylesheet" href="/css/fz-board.css" />
<link rel="stylesheet" href="/css/fz-card.css" />
<link rel="stylesheet" href="/css/fz-button.css" />
<link rel="stylesheet" href="/css/fz-tray.css" />
<link rel="stylesheet" href="/css/fz-dialog.css" />
<link rel="stylesheet" href="/css/fz-spinner.css" />
<link rel="stylesheet" href="/css/fz-mark.css" />
<link rel="stylesheet" href="/css/fz-close-bar.css" />
```

You can also concatenate these into a single `fz-ui.css`.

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

### 3. Drive it from your backend / HTMX

fz-ui is **SSR-first and framework-agnostic**:

- Render HTML with semantic elements and the right `data-*` attributes.
- Use HTMX or your own JS only to fetch new HTML; **CSS handles UI state** where possible.
- See `docs/user-guide.md` and `docs/state-contracts.md` for the attribute “contract”.

---

## Layout

```text
fz-ui-lib-semantic/
  css/
    fz-foundation.css   # tokens, colors, base reset
    fz-layout.css       # shell, topbar, sidebar, bottom nav
    fz-board.css        # board, columns, filters, toggles, density, focus
    fz-card.css         # cards, selection, golden, summary
    fz-button.css       # button skins
    fz-tray.css         # pinned & notification trays
    fz-dialog.css       # <dialog> animations
    fz-spinner.css      # 3-dot loading spinner
    fz-mark.css         # circled mark highlight
    fz-close-bar.css    # time-until-close microbar
  examples/
    board-semantic.html # main demo
  docs/
    user-guide.md       # narrative docs
    state-contracts.md  # exact data-* contract reference
