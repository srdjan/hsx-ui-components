# hsx-ui State Contracts (Semantic Edition)

This document defines the **attribute contracts** between your application and hsx-ui.

You render semantic HTML with specific attributes; hsx-ui's CSS:

- Styles the board, columns, and cards.
- Implements local UI behaviors using `:has()`, container queries, and custom properties.

No JS framework is required. HTMX or your own JS can be used only for fetching new HTML.

## Attribute Convention

hsx-ui uses two types of attributes:

**Component/Styling Attributes (no `data-` prefix)** - Set at render time:

- `board`, `column`, `card` - Component markers
- `column-type`, `status`, `golden` - Variants and styling
- `toggle`, `filter`, `filter-value` - Control identifiers
- `density`, `density-option` - Density settings

**State Attributes (`data-` prefix)** - Changed at runtime by your app (server or optional JS):

- `data-theme` - Theme override on `<html>` (`"light"` or `"dark"`)
- `data-expanded` - Column expansion state
- `data-collapsed` - Column collapsed state
- `data-progress` - Dynamic progress values

## Theme switching

By default hsx-ui follows system preference. To force a mode, set `data-theme="light"` or
`data-theme="dark"` on `<html>`.

Optional CSS-only switcher drives `color-scheme` via radios (works on `file://` pages):

```html
<fieldset theme-switch aria-label="Theme">
  <label theme-light><input type="radio" name="theme" value="light" /></label>
  <label theme-auto><input type="radio" name="theme" value="auto" checked /></label>
  <label theme-dark><input type="radio" name="theme" value="dark" /></label>
</fieldset>
```

This only affects the current page and does not persist. For persistence, render `data-theme` on
`<html>` from your backend (or implement a route like the docs server’s `/__theme`).

## CSS Custom Properties (Public API)

hsx-ui exposes a small set of **public override variables** prefixed with `--hsx-`. These are stable
knobs you can set globally (`:root`) or on component roots.

Examples:

- `--hsx-density` on `[board]` (1 = cozy, ~0.82 = compact).
- `--hsx-column-color-default|not-now|done` to theme columns.
- `--hsx-color-*`, `--hsx-text-*`, `--hsx-space-*`, `--hsx-radius-*` for palette and spacing.
- Component-specific knobs like `--hsx-spinner-size`, `--hsx-spinner-color`, and
  `--hsx-close-progress`.

Unprefixed variables (e.g., `--density`, `--card-gap`) are internal derived values and may change;
avoid depending on them directly.

---

## 1. Root & layout

### 1.1. Layout container

**HTML**

```html
<body>
  <header>…</header>
  <div layout>
    <aside>…</aside>
    <main>…</main>
  </div>
  <nav>…</nav>
</body>
```

**CSS**

Layout children are targeted by semantic elements:

- `body > header:first-child` - Topbar
- `[layout] > aside` - Sidebar
- `body > nav:last-of-type` - Bottom navigation

**Your responsibility**

- Use `layout` attribute around your sidebar and main content area.

---

### 1.2. Sidebar visibility

**HTML**

```html
<body>
  <header>
    <label sidebar-toggle>
      <input type="checkbox" aria-label="Toggle sidebar" />
      <span aria-hidden="true">☰</span>
      <span>Menu</span>
    </label>
  </header>
  <div layout>
    <aside>…</aside>
    <main>…</main>
  </div>
</body>
```

**CSS**

```css
header:has([sidebar-toggle] input:checked) + [layout] > aside { …slide in… }
header:has([sidebar-toggle] input:checked) + [layout] > main { filter: blur(1px); /* on narrow screens */ }
```

**Your responsibility**

- Include a `[sidebar-toggle]` control in the header.
- Keep the header directly before the `[layout]` container.
- Optional: mirror this state in URL or server-side preferences.

---

## 2. Board-level state

### 2.1. Board container

**HTML**

```html
<section board="kanban" aria-label="Kanban board">
  …
</section>
```

**CSS**

The board container (`[board]`) sets layout, background, card spacing variables, and defines the
`hsx-board` container for `@container` queries.

**Your responsibility**

- Use the `board` attribute on the main board section.
- Use `aria-label` or similar for accessibility.

---

### 2.2. Density (Cozy / Compact)

**HTML**

```html
<fieldset density>
  <legend class="sr-only">Density</legend>
  <label density-option="cozy">
    <input type="radio" name="density" value="cozy" checked />
    <span>Cozy</span>
  </label>
  <label density-option="compact">
    <input type="radio" name="density" value="compact" />
    <span>Compact</span>
  </label>
</fieldset>
```

**CSS**

```css
[board] {
  --hsx-density: 1; /* cozy baseline */
}
[board]:has([density-option="compact"] input:checked) {
  --hsx-density: 0.82;
}
/* Card + column internals derive padding/font-size/gaps from --hsx-density automatically */
```

These variables are consumed by `[card]` and `[column]`.

**Your responsibility**

- Set `checked` on exactly one density option.
- Optionally persist this choice server-side.

---

### 2.3. Show Done

**HTML**

```html
<label toggle="show-done">
  <input type="checkbox" checked />
  <span toggle-track><span toggle-thumb></span></span>
  <span>Show Done</span>
</label>
```

**CSS**

```css
[board]:has([toggle="show-done"] input:not(:checked)) [column][column-type="done"] {
  display: none;
}
```

**Your responsibility**

- Decide whether "Done" is visible by default and set `checked` accordingly.
- Optionally mirror the value in user settings.

---

### 2.4. Focus Mode

**HTML**

```html
<label toggle="focus">
  <input type="checkbox" />
  <span toggle-track><span toggle-thumb></span></span>
  <span>Focus expanded</span>
</label>
```

Columns:

```html
<section column column-type="maybe" data-expanded>…</section>
```

**CSS**

```css
[board]:has([toggle="focus"] input:checked):has([column][data-expanded])
[column] { …dim… }

[board]:has([toggle="focus"] input:checked):has([column][data-expanded])
[column][data-expanded] { …undim + shadow… }
```

**Your responsibility**

- Ensure at most one column has `data-expanded` (this is a **state attribute** changed at runtime).
- Optional: handle "which column should be expanded" via HTMX or your backend.

---

### 2.5. Golden filter

**HTML**

```html
<label filter filter-value="golden">
  <input type="radio" name="filter" value="golden" />
  <span>Golden</span>
</label>
```

Golden cards:

```html
<article card status="investigating" golden>…</article>
```

**CSS**

```css
[board]:has([filter][filter-value="golden"] input:checked) [card] {
  opacity: 0.55;
  transform: scale(0.98);
}

[board]:has([filter][filter-value="golden"] input:checked) [card][golden] {
  opacity: 1;
  transform: scale(1.02);
  z-index: 1;
}
```

**Your responsibility**

- Use `filter-value="golden"` for the Golden filter option.
- Apply the `golden` attribute to cards that should be treated as golden.

---

## 3. Column-level state

### 3.1. Column type & color

**HTML**

```html
<section column column-type="maybe">…</section>
<section column column-type="not-now">…</section>
<section column column-type="done">…</section>
```

**CSS**

```css
[column][column-type="maybe"] {
  --hsx-column-color: var(--hsx-column-color-default);
}
[column][column-type="not-now"] {
  --hsx-column-color: var(--hsx-column-color-not-now);
}
[column][column-type="done"] {
  --hsx-column-color: var(--hsx-column-color-done);
}
```

**Your responsibility**

- Choose a small set of column types and render `column-type` accordingly.
- Extend CSS if you add new types.

---

### 3.2. Expanded vs. Collapsed

**HTML**

```html
<section column column-type="maybe" data-expanded>…</section>
<section column column-type="done" data-collapsed>…</section>
```

**CSS**

- `data-expanded`:
  - Influences the grid layout (expanded column gets more width).
  - Interacts with Focus Mode dimming.
- `data-collapsed`:
  - Shrinks column body max height and reduces contrast.

**Your responsibility**

- Decide rules for `data-expanded` and `data-collapsed` and render them server-side or toggle them
  with JavaScript.
- These are **state attributes** because they change at runtime.

---

### 3.3. Column auto-close indicator

**HTML**

```html
<p column-auto-close auto-close-days="3"></p>
```

**CSS**

- Renders "Auto-close in 3d" using `::before`/`::after`.
- Changes color based on `auto-close-days` threshold ranges.

**Your responsibility**

- Provide integer `auto-close-days` per column.

---

## 4. Card-level state

### 4.1. Selection

**HTML**

```html
<label>
  <input
    type="radio"
    name="selected-card"
    value="FZ-1024"
    checked
    hidden
  />
  <article card status="investigating">…</article>
</label>
```

**CSS**

```css
[board]:has(input[name="selected-card"]:checked) [card] {
  opacity: 0.85;
}

[board]:has(input[name="selected-card"]:checked)
  label:has(input[name="selected-card"]:checked)
  [card] {
  opacity: 1;
  border-color: var(--hsx-color-link);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55);
}

[board] label:has(input[name="selected-card"]:checked) [card-summary] {
  display: flex;
}
```

**Your responsibility**

- Ensure all card selection radios share the same `name` (e.g. `selected-card`).
- Set `checked` on the one that should be active initially, if any.
- Optional: persist the selected card ID server-side.

---

### 4.2. Status

**HTML**

```html
<article card status="confirm">…</article>
```

**CSS**

```css
[card][status="on-hold"] [card-status-dot] {
  background: var(--hsx-color-negative);
}
[card][status="confirm"] [card-status-dot] {
  background: var(--hsx-color-positive);
}
```

**Your responsibility**

- Map your domain statuses to a small vocabulary of `status` values and extend CSS if needed.

---

### 4.3. Golden cards

**HTML**

```html
<article card status="investigating" golden>…</article>
```

**CSS**

- Adds glow, gold badge, and interacts with the Golden filter as described earlier.

**Your responsibility**

- Decide when a card is golden and add/remove the `golden` attribute.

---

### 4.4. Close progress bar

**HTML**

```html
<div card-summary>
  <p>
    <strong>Auto-close</strong>
    <span>in 5 days</span>
  </p>
  <div
    close-bar
    close-bucket="soon"
    data-progress="0.7"
  >
    <span close-bar-label>70%</span>
  </div>
</div>
```

**CSS**

- Uses `data-progress` to set `background-size` of the bar (falls back to `--hsx-close-progress`
  where `attr()` is unavailable).
- Uses `close-bucket` (`overdue`, `soon`, `later`) to adjust bar color.

**Your responsibility**

- Compute `data-progress` as a scalar in `[0, 1]` (this is a **state attribute** for dynamic
  values).
- Choose a `close-bucket` appropriate to your thresholds.

---

## 5. Filters

**HTML**

```html
<label filter filter-value="golden">
  <input type="radio" name="filter" value="golden" />
  <span>Golden</span>
</label>
```

**CSS**

- `label[filter]:has(input:checked)` is styled as active.
- The board-wide Golden behavior uses `[filter-value="golden"]`.

**Your responsibility**

- Use the `filter` attribute on all filter labels.
- Use `filter-value` to identify the logical filter key.

---

## 6. Pinned & notifications

**HTML**

```html
<nav>
  <div align="left">
    <div pinned>
      <button type="button" pinned-trigger>…</button>
      <div pinned-list>…</div>
    </div>
  </div>

  <div align="right">
    <div notifications>
      <span notification-dot></span>
      <button type="button" notification-trigger>Notifications · 5</button>
    </div>
  </div>
</nav>
```

**CSS**

- Applies layout and simple styling to `[pinned]`, `[pinned-trigger]`, `[pinned-list]`,
  `[notifications]`, `[notification-dot]`, and `[notification-trigger]`.

**Your responsibility**

- Decide actual behavior (e.g. open trays, lists) with HTMX or JS.

---

## 7. Dialog

**HTML**

```html
<dialog class="dialog" id="card-dialog">
  <form method="dialog">
    <button class="btn btn--ghost" value="close">Close</button>
  </form>
</dialog>
```

**CSS**

- Styles the dialog and backdrop and animates open/close using `@starting-style`.

**Your responsibility**

- Call `showModal()` / `.close()` from your JS/HTMX triggers.
- Optionally load card details into the dialog using HTMX swaps.

---

## 8. Feedback Components

### 8.1. Badge

**HTML**

```html
<span badge>Default</span>
<span badge="positive">Success</span>
<span badge="negative">Error</span>
<span badge="warning">Warning</span>
<span badge="neutral">Muted</span>

<!-- Variants -->
<span badge badge-outline>Outline</span>
<span badge badge-solid>Solid</span>
<span badge badge-size="sm">Small</span>
<span badge badge-size="lg">Large</span>

<!-- Dot indicator -->
<span badge-dot></span>
<span badge-dot="positive"></span>
<span badge-dot badge-dot-pulse></span>
```

**CSS**

- `[badge]` - Base badge styling with color variants
- `[badge-outline]` - Transparent background with border
- `[badge-solid]` - Filled background, high contrast
- `[badge-size]` - Size variants (sm, lg)
- `[badge-dot]` - Status dot indicator
- `[badge-dot-pulse]` - Animated pulse effect

**Your responsibility**

- Choose appropriate color variant for context.
- Use `badge-dot` for status indicators in lists or avatars.

---

### 8.2. Alert

**HTML**

```html
<div alert>
  <strong>Info</strong>
  <p>Informational message.</p>
</div>

<div alert="positive">Success message</div>
<div alert="negative">Error message</div>
<div alert="warning">Warning message</div>

<!-- Dismissible (CSS-only) -->
<div alert>
  <label alert-dismiss>
    <input type="checkbox" hidden />
    <span aria-label="Dismiss">×</span>
  </label>
  <p>Dismissible alert</p>
</div>

<!-- Banner variant -->
<div alert="warning" alert-banner>
  Site-wide announcement
</div>
```

**CSS**

```css
/* Hide alert when dismiss checkbox is checked */
[alert]:has([alert-dismiss] input:checked) {
  display: none;
}
```

**Variants**

- Color: `alert`, `alert="positive"`, `alert="negative"`, `alert="warning"`, `alert="neutral"`
- Style: `alert-banner`, `alert-solid`, `alert-outline`, `alert-compact`

**Your responsibility**

- Use semantic color variants (positive for success, negative for errors).
- Include dismiss checkbox for user-closable alerts.
- Use `alert-banner` for page-level announcements.

---

### 8.3. Progress

**HTML**

```html
<div progress style="--hsx-progress: 0.6">
  <div progress-bar></div>
</div>

<!-- Color variants -->
<div progress="positive" style="--hsx-progress: 1">...</div>
<div progress="negative" style="--hsx-progress: 0.3">...</div>

<!-- Indeterminate loading -->
<div progress progress-indeterminate>
  <div progress-bar></div>
</div>

<!-- Stepped progress -->
<div progress-steps>
  <div progress-step data-complete></div>
  <div progress-step data-complete></div>
  <div progress-step data-active></div>
  <div progress-step></div>
</div>
```

**CSS**

- `--hsx-progress` drives bar width (0-1 scale)
- `[progress-indeterminate]` animates the bar continuously

**Your responsibility**

- Compute `--hsx-progress` as a decimal between 0 and 1.
- Use `progress-steps` for discrete step indicators.
- Add `role="progressbar"` and ARIA attributes for accessibility.

---

### 8.4. Tooltip

**HTML**

```html
<span tooltip="Helpful information">Hover me</span>
<button tooltip="Save document">Save</button>

<!-- Position variants -->
<span tooltip="Info" tooltip-position="top">Top</span>
<span tooltip="Info" tooltip-position="bottom">Bottom</span>
<span tooltip="Info" tooltip-position="left">Left</span>
<span tooltip="Info" tooltip-position="right">Right</span>

<!-- Multi-line -->
<span tooltip="Long text here" tooltip-wrap>Info</span>

<!-- Light theme -->
<span tooltip="Light tooltip" tooltip-light>Light</span>
```

**CSS**

```css
[tooltip]::before {
  content: attr(tooltip);
  /* positioned absolutely, shown on :hover and :focus-visible */
}

/* Hidden on touch devices */
@media (hover: none) {
  [tooltip]::before,
  [tooltip]::after {
    display: none;
  }
}
```

**Your responsibility**

- Keep tooltip text concise.
- Use `tooltip-wrap` for longer explanations.
- Note: CSS tooltips are not announced by screen readers; use `aria-describedby` for critical
  information.

---

## 9. Content Components

### 9.1. Accordion

**HTML**

```html
<!-- Grouped accordion -->
<div accordion>
  <details>
    <summary>Section One</summary>
    <div><p>Content...</p></div>
  </details>
  <details open>
    <summary>Section Two (open by default)</summary>
    <div><p>Content...</p></div>
  </details>
</div>

<!-- Standalone item -->
<details accordion-item>
  <summary>Single collapsible</summary>
  <div><p>Content...</p></div>
</details>
```

**Variants**

- `accordion` - Default grouped style with shared border
- `accordion="bordered"` - Each item has its own border
- `accordion="flush"` - No outer border, dividers only
- `accordion="card"` - Card-style with shadow
- `accordion-plus` - Plus/minus icons instead of chevron
- `accordion-compact` - Smaller padding

**CSS**

- Uses native `<details>`/`<summary>` for CSS-only expand/collapse
- Chevron rotates via `[open]` state
- No JavaScript required

**Your responsibility**

- Use native `<details>` and `<summary>` elements.
- Set `open` attribute on items that should be expanded by default.
- Content should be wrapped in a `<div>` for proper padding.

---

### 9.2. Empty State

**HTML**

```html
<div empty-state>
  <span icon aria-hidden="true">📭</span>
  <h3>No messages yet</h3>
  <p>When you receive messages, they'll appear here.</p>
  <button class="btn btn--primary">Send a message</button>
</div>

<!-- Compact variant -->
<div empty-state="compact">
  <p>No results found</p>
</div>

<!-- Error variant -->
<div empty-state="error">
  <span icon aria-hidden="true">⚠️</span>
  <h3>Something went wrong</h3>
  <p>Please try again.</p>
</div>

<!-- Card variant -->
<div empty-state empty-state-card>
  <h3>No items</h3>
  <p>Create your first item.</p>
</div>
```

**Variants**

- `empty-state` - Default centered layout
- `empty-state="compact"` - Inline, smaller
- `empty-state="error"` - Error styling
- `empty-state="success"` - Success styling
- `empty-state-card` - Dashed border background
- `empty-state-size="sm|lg"` - Size variants

**Your responsibility**

- Provide clear, actionable guidance in empty states.
- Include a primary action button when appropriate.
- Use error variant for failed states, success for completion states.

---

## Summary

hsx-ui uses a two-tier attribute system:

| Type              | Prefix  | Examples                                                          | When to use        |
| ----------------- | ------- | ----------------------------------------------------------------- | ------------------ |
| Component/Styling | None    | `board`, `card`, `column`, `toggle`, `filter`, `status`, `golden` | Set at render time |
| State             | `data-` | `data-theme`, `data-expanded`, `data-collapsed`, `data-progress`  | Changed at runtime |

Once you wire your backend to emit these consistently, you get a rich, stateful board UI with almost
no imperative UI logic.
