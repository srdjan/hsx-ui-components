# hsx-ui State Contracts (Semantic Edition)

This document defines the **data-attribute contracts** between your application
and hsx-ui.

You render semantic HTML with specific `data-*` attributes; hsx-ui’s CSS:

- Styles the board, columns, and cards.
- Implements local UI behaviors using `:has()`, container queries, and custom
  properties.

No JS framework is required. HTMX or your own JS can be used only for fetching
new HTML.

---

## 1. Root & layout

### 1.1. Layout container

**HTML**

```html
<body>
  <header>…</header>
  <div data-layout>
    <aside>…</aside>
    <main>…</main>
  </div>
  <nav>…</nav>
</body>
```

**CSS**

Layout children are targeted by semantic elements:

- `body > header:first-child` - Topbar
- `[data-layout] > aside` - Sidebar
- `body > nav:last-of-type` - Bottom navigation

**Your responsibility**

- Use `data-layout` around your sidebar and main content area.

---

### 1.2. Sidebar visibility

**HTML**

```html
<body>
  <input type="checkbox" id="sidebar-toggle" hidden />
  <header>
    <label for="sidebar-toggle">…</label>
  </header>
  <div data-layout>
    <aside>…</aside>
    <main>…</main>
  </div>
</body>
```

**CSS**

```css
:root:has(#sidebar-toggle:checked) [data-layout] > aside { …slide in… }
:root:has(#sidebar-toggle:checked) main { filter: blur(1px); /* on narrow screens */ }
```

**Your responsibility**

- Include `#sidebar-toggle` and its label; toggling it drives the sidebar state.
- Optional: mirror this state in URL or server-side preferences.

---

## 2. Board-level state

### 2.1. Board container

**HTML**

```html
<section data-board="kanban" aria-label="Kanban board">
  …
</section>
```

**CSS**

The board container (`[data-board]`) sets layout, background, card spacing
variables, and defines the `hsx-board` container for `@container` queries.

**Your responsibility**

- Use `[data-board]` on the main board section.
- Use `aria-label` or similar for accessibility.

---

### 2.2. Density (Cozy / Compact)

**HTML**

```html
<fieldset data-density>
  <legend class="sr-only">Density</legend>
  <label data-density-option="cozy">
    <input type="radio" name="density" value="cozy" checked />
    <span>Cozy</span>
  </label>
  <label data-density-option="compact">
    <input type="radio" name="density" value="compact" />
    <span>Compact</span>
  </label>
</fieldset>
```

**CSS**

```css
[data-board] {
  --hsx-density: 1; /* cozy baseline */
}
[data-board]:has([data-density-option="compact"] input:checked) {
  --hsx-density: 0.82;
}
/* Card + column internals derive padding/font-size/gaps from --hsx-density automatically */
```

These variables are consumed by `[data-card]` and `[data-column]`.

**Your responsibility**

- Set `checked` on exactly one density option.
- Optionally persist this choice server-side.

---

### 2.3. Show Done

**HTML**

```html
<label data-toggle="show-done">
  <input type="checkbox" checked />
  <span data-toggle-track><span data-toggle-thumb></span></span>
  <span>Show Done</span>
</label>
```

**CSS**

```css
[data-board]:has([data-toggle="show-done"] input:not(:checked))
  [data-column][data-column-type="done"] {
  display: none;
}
```

**Your responsibility**

- Decide whether “Done” is visible by default and set `checked` accordingly.
- Optionally mirror the value in user settings.

---

### 2.4. Focus Mode

**HTML**

```html
<label data-toggle="focus">
  <input type="checkbox" />
  <span data-toggle-track><span data-toggle-thumb></span></span>
  <span>Focus expanded</span>
</label>
```

Columns:

```html
<section data-column data-column-type="maybe" data-expanded>…</section>
```

**CSS**

```css
[data-board]:has([data-toggle="focus"] input:checked):has([data-column][data-expanded])
[data-column] { …dim… }

[data-board]:has([data-toggle="focus"] input:checked):has([data-column][data-expanded])
[data-column][data-expanded] { …undim + shadow… }
```

**Your responsibility**

- Ensure at most one column has `data-expanded`.
- Optional: handle “which column should be expanded” via HTMX or your backend.

---

### 2.5. Golden filter

**HTML**

```html
<label data-filter data-filter-value="golden">
  <input type="radio" name="filter" value="golden" />
  <span>Golden</span>
</label>
```

Golden cards:

```html
<article data-card data-status="investigating" data-golden>…</article>
```

**CSS**

```css
[data-board]:has([data-filter][data-filter-value="golden"] input:checked)
  [data-card] {
  opacity: 0.55;
  transform: scale(0.98);
}

[data-board]:has([data-filter][data-filter-value="golden"] input:checked)
  [data-card][data-golden] {
  opacity: 1;
  transform: scale(1.02);
  z-index: 1;
}
```

**Your responsibility**

- Use `data-filter-value="golden"` for the Golden filter option.
- Apply `data-golden` to cards that should be treated as golden.

---

## 3. Column-level state

### 3.1. Column type & color

**HTML**

```html
<section data-column data-column-type="maybe">…</section>
<section data-column data-column-type="not-now">…</section>
<section data-column data-column-type="done">…</section>
```

**CSS**

```css
[data-column][data-column-type="maybe"] {
  --hsx-column-color: var(--hsx-column-color-default);
}
[data-column][data-column-type="not-now"] {
  --hsx-column-color: var(--hsx-column-color-not-now);
}
[data-column][data-column-type="done"] {
  --hsx-column-color: var(--hsx-column-color-done);
}
```

**Your responsibility**

- Choose a small set of column types and render `data-column-type` accordingly.
- Extend CSS if you add new types.

---

### 3.2. Expanded vs. collapsed

**HTML**

```html
<section data-column data-column-type="maybe" data-expanded>…</section>
<section data-column data-column-type="done" data-collapsed>…</section>
```

**CSS**

- `data-expanded`:
  - Influences the grid layout (expanded column gets more width).
  - Interacts with Focus Mode dimming.
- `data-collapsed`:
  - Shrinks column body max height and reduces contrast.

**Your responsibility**

- Decide rules for `data-expanded` and `data-collapsed` and render them
  server-side.

---

### 3.3. Column auto-close indicator

**HTML**

```html
<p data-column-auto-close data-auto-close-days="3"></p>
```

**CSS**

- Renders “Auto-close in 3d” using `::before`/`::after`.
- Changes color based on `data-auto-close-days` threshold ranges.

**Your responsibility**

- Provide integer `data-auto-close-days` per column.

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
  <article data-card data-status="investigating">…</article>
</label>
```

**CSS**

```css
[data-board]:has(input[name="selected-card"]:checked) [data-card] {
  opacity: 0.85;
}

[data-board]:has(input[name="selected-card"]:checked)
  label:has(input[name="selected-card"]:checked)
  [data-card] {
  opacity: 1;
  border-color: var(--hsx-color-link);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55);
}

[data-board]
  label:has(input[name="selected-card"]:checked)
  [data-card-summary] {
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
<article data-card data-status="confirm">…</article>
```

**CSS**

```css
[data-card][data-status="on-hold"] [data-card-status-dot] {
  background: var(--hsx-color-negative);
}
[data-card][data-status="confirm"] [data-card-status-dot] {
  background: var(--hsx-color-positive);
}
```

**Your responsibility**

- Map your domain statuses to a small vocabulary of `data-status` values and
  extend CSS if needed.

---

### 4.3. Golden cards

**HTML**

```html
<article data-card data-status="investigating" data-golden>…</article>
```

**CSS**

- Adds glow, gold badge, and interacts with the Golden filter as described
  earlier.

**Your responsibility**

- Decide when a card is golden and add/remove `data-golden`.

---

### 4.4. Close progress bar

**HTML**

```html
<div data-card-summary>
  <p>
    <strong>Auto-close</strong>
    <span>in 5 days</span>
  </p>
  <div
    data-close-bar
    data-close-bucket="soon"
    data-progress="0.7"
  >
    <span data-close-bar-label>70%</span>
  </div>
</div>
```

**CSS**

- Uses `data-progress` to set `background-size` of the bar (falls back to
  `--hsx-close-progress` where `attr()` is unavailable).
- Uses `data-close-bucket` (`overdue`, `soon`, `later`) to adjust bar color.

**Your responsibility**

- Compute `data-progress` as a scalar in `[0, 1]` (or set `--hsx-close-progress`
  for non-attr() browsers).
- Choose a `data-close-bucket` appropriate to your thresholds.

---

## 5. Filters

**HTML**

```html
<label data-filter data-filter-value="golden">
  <input type="radio" name="filter" value="golden" />
  <span>Golden</span>
</label>
```

**CSS**

- `label[data-filter]:has(input:checked)` is styled as active.
- The board-wide Golden behavior uses `[data-filter-value="golden"]`.

**Your responsibility**

- Use `data-filter` on all filter labels.
- Use `data-filter-value` to identify the logical filter key.

---

## 6. Pinned & notifications

**HTML**

```html
<nav>
  <div data-align="left">
    <div data-pinned>
      <button type="button" data-pinned-trigger>…</button>
      <div data-pinned-list>…</div>
    </div>
  </div>

  <div data-align="right">
    <div data-notifications>
      <span data-notification-dot></span>
      <button type="button" data-notification-trigger>Notifications · 5</button>
    </div>
  </div>
</nav>
```

**CSS**

- Applies layout and simple styling to `[data-pinned]`, `[data-pinned-trigger]`,
  `[data-pinned-list]`, `[data-notifications]`, `[data-notification-dot]`, and
  `[data-notification-trigger]`.

**Your responsibility**

- Decide actual behavior (e.g. open trays, lists) with HTMX or JS.

---

## 7. Dialog

**HTML**

```html
<dialog class="dialog" id="card-dialog">
  <form method="dialog">
    <button class="btn hsx-btn--ghost" value="close">Close</button>
  </form>
</dialog>
```

**CSS**

- Styles the dialog and backdrop and animates open/close using
  `@starting-style`.

**Your responsibility**

- Call `showModal()` / `.close()` from your JS/HTMX triggers.
- Optionally load card details into the dialog using HTMX swaps.

---

In summary, hsx-ui exposes a small, stable vocabulary of `data-*` attributes.
Once you wire your backend to emit these consistently, you get a rich, stateful
board UI with almost no imperative UI logic.
