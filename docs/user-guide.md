# hsx-ui User Guide (Semantic Edition)

hsx-ui is a **vanilla HTML/CSS** component library for building a Fizzy-style
board UI with **semantic HTML** and **data-attribute–driven CSS**.

Core ideas:

- Use native elements for structure: `header`, `main`, `nav`, `section`,
  `article`, `ol/li`, `time`, `form`, `fieldset`.
- Use a small, well-defined set of `data-*` attributes to express UI state and
  structure.
- Let CSS handle behavioral concerns using `:has()`, custom properties, and
  container queries.
- Keep classes only where they are clearly “skins” (e.g. `btn`, `mark`).

This guide walks through the main pieces and how to drive them from your backend
/ HTMX.

---

## 1. Shell & layout

### 1.1. Overall structure

```html
<body>
  <input type="checkbox" id="sidebar-toggle" hidden />

  <header>…</header>

  <div data-layout>
    <aside>…</aside>
    <main>…board…</main>
  </div>

  <nav>…</nav>

  <dialog class="dialog" id="card-dialog">…</dialog>
</body>
```

- `data-layout` is the main container for sidebar and main content.
- `#sidebar-toggle` controls whether the sidebar is visible; CSS listens to
  `:root:has(#sidebar-toggle:checked)` to animate it.
- Layout children are targeted by semantic element: `body > header`,
  `[data-layout] > aside`, `body > nav:last-of-type`.

---

## 2. Board & columns

### 2.1. Board container

```html
<section data-board="kanban" aria-label="Kanban board">
  <header>…</header>
  <form data-board-filters>…</form>
  <div data-board-columns>…</div>
</section>
```

Key attributes:

- `data-board="kanban"` – marks the board scope.
- `[data-board-columns]` – grid container for columns.

CSS:

- Uses `container-name: hsx-board` so column layout responds to **board width**
  (not just viewport).
- Applies base padding, border, shadow, and density variables.

### 2.2. Columns

```html
<section
  data-column
  data-column-type="maybe"
  data-expanded
  aria-label="Maybe column"
>
  <header>
    <h2>
      Maybe?
      <span data-column-count>14</span>
    </h2>
    <span data-column-chip>Default drop zone</span>
  </header>
  <ol>…cards…</ol>
</section>
```

Attributes:

- `data-column` – identifies a column.
- `data-column-type="maybe" | "not-now" | "done"` – picks a base color token.
- `data-expanded` – visually emphasize this column (when Focus mode is on).
- `data-collapsed` – optional, to clamp height and reduce contrast.

CSS:

- Maps `data-column-type` to column color variables.
- Uses `@container hsx-board` queries to define column grid layouts.
- When Focus is on and an expanded column exists:

  ```css
  [data-board]:has([data-toggle="focus"] input:checked):has([data-column][data-expanded])
  [data-column] { …dim… }

  [data-board]:has([data-toggle="focus"] input:checked):has([data-column][data-expanded])
  [data-column][data-expanded] { …undim + shadow… }
  ```

---

## 3. Cards

### 3.1. Structure & selection

Cards are `article` elements wrapped in a `label` with an associated radio
input.

```html
<ol>
  <li>
    <label>
      <input
        type="radio"
        name="selected-card"
        value="FZ-1024"
        hidden
      />

      <article data-card data-status="investigating" data-golden>
        <header>
          <p><span data-card-id>FZ-1024</span></p>
          <span data-card-status-dot aria-hidden="true"></span>
        </header>

        <h3>Keyboard shortcut to move card between columns</h3>

        <footer>
          <ul data-card-tags>
            <li>UX</li>
            <li>Shortcut</li>
          </ul>
          <div data-card-meta>
            <time datetime="2025-12-04">Today</time>
          </div>
        </footer>

        <div data-card-summary>…</div>
      </article>
    </label>
  </li>
</ol>
```

Attributes:

- `data-card` – marks the card container.
- `data-status` – optional status (`investigating`, `in-progress`, `on-hold`,
  `qa`, `confirm`).
- `data-golden` – highlights the card as “golden”.
- `data-card-summary` – inline summary panel.

CSS:

- Styles `[data-card]` as the main card block.
- Reacts to `data-status` for status dot colors.
- Applies a golden glow & badge to `[data-card][data-golden]`.
- Uses `label:has(input[name="selected-card"]:checked)` to:

  - Highlight the selected card.
  - Show its `[data-card-summary]` section.
  - Slightly dim non-selected cards.

You do **not** need JS to keep the visual “selected card” state; it’s purely CSS
from the radio inputs.

---

## 4. Filters & toggles

### 4.1. Filters

Filters live in a form inside `[data-board-filters]`:

```html
<form data-board-filters aria-label="Filters">
  <fieldset>
    <legend class="sr-only">Filter cards</legend>

    <label data-filter data-filter-value="all">
      <input type="radio" name="filter" value="all" checked />
      <span>All</span>
    </label>

    <label data-filter data-filter-value="golden">
      <input type="radio" name="filter" value="golden" />
      <span>Golden</span>
    </label>
  </fieldset>
</form>
```

Attributes:

- `data-filter` – marks a filter pill.
- `data-filter-value` – the logical filter key (`all`, `golden`, `unassigned`,
  etc.).

CSS:

- Uses `:has(input:checked)` on each `label[data-filter]` for active styling.
- When the Golden filter is active:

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

### 4.2. Show Done & Focus toggles

Toggles use `data-toggle` attributes:

```html
<div data-board-controls>
  <label data-toggle="show-done">
    <input type="checkbox" checked />
    <span data-toggle-track><span data-toggle-thumb></span></span>
    <span>Show Done</span>
  </label>

  <label data-toggle="focus">
    <input type="checkbox" />
    <span data-toggle-track><span data-toggle-thumb></span></span>
    <span>Focus expanded</span>
  </label>
</div>
```

CSS:

- Uses `:has(input:checked)` to animate the thumb and track.
- Uses board-scoped `:has()` for behavior:

  ```css
  /* Hide Done when Show Done is unchecked */
  [data-board]:has([data-toggle="show-done"] input:not(:checked))
    [data-column][data-column-type="done"] {
    display: none;
  }

  /* Focus mode handled as described earlier */
  ```

### 4.3. Density

Density control uses `data-density` and `data-density-option`:

```html
<fieldset data-density>
  <legend class="sr-only">Density</legend>
  <label data-density-option="cozy">…</label>
  <label data-density-option="compact">…</label>
</fieldset>
```

CSS:

```css
[data-board] {
  --hsx-density: 1; /* cozy baseline */
}
[data-board]:has([data-density-option="compact"] input:checked) {
  --hsx-density: 0.82;
}
/* Card + column internals derive padding/font-size/gaps from --hsx-density automatically */
```

Cards and columns read these variables to adjust layout, no JS required.

---

## 5. Auto-close semantics

### 5.1. Column-level indicator

Each column header can show how soon its cards auto-close:

```html
<p data-column-auto-close data-auto-close-days="3"></p>
```

CSS:

- Uses `::before` and `::after` to render “Auto-close in 3d”.
- Colors change based on `data-auto-close-days` ranges (`0`, `1–3`, `4–7`,
  etc.).

### 5.2. Card-level close bar

A card can show a time-until-close microbar:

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

- `data-progress` – a 0–1 scalar (e.g., `0.7` for 70% elapsed); falls back to
  `--hsx-close-progress` when attr() isn’t supported.
- `data-close-bucket` – chooses color bucket (`overdue`, `soon`, `later`).

All UI here is CSS; you only provide the numbers and bucket labels.

---

## 6. Pinned, notifications, dialog, spinner

### 6.1. Pinned & notifications

Bottom nav:

```html
<nav aria-label="Pinned, search, notifications">
  <div data-align="left">
    <div data-pinned>
      <button type="button" data-pinned-trigger>…</button>
      <div data-pinned-list>…</div>
    </div>
  </div>

  <div data-align="center">
    <form>…search…</form>
  </div>

  <div data-align="right">
    <div data-notifications>
      <span data-notification-dot></span>
      <button type="button" data-notification-trigger>Notifications · 5</button>
    </div>
  </div>
</nav>
```

All styling is driven by the `data-*` attributes; behavior (e.g. opening a tray)
is up to you.

### 6.2. Dialog

Dialog skin:

```html
<dialog class="dialog" id="card-dialog">
  <form method="dialog" style="display: flex; justify-content: flex-end">
    <button class="btn hsx-btn--ghost" value="close">Close</button>
  </form>
</dialog>
```

Use minimal JS or HTMX `hx-on` to call `.showModal()` and `.close()`; CSS takes
care of the animation.

### 6.3. Spinner & mark

- `spinner` – 3-dot inline loading indicator, ideal in buttons or near card
  actions.
- `mark` – circled-text highlight for keywords like “pinned cards” or “no
  activity”.

---

## 7. Driving it with HTMX / backend

The attribute contract is intentionally small and backend-friendly:

- For each board render, your backend decides:
  - Which `data-column`s exist and their `data-column-type`.
  - Which column (if any) has `data-expanded`.
  - Which cards have `data-golden`, `data-status`.
  - Values for `data-auto-close-days`, `data-progress` (or
    `--hsx-close-progress` fallback), `data-close-bucket`.
  - Which radios/checkboxes are `checked` based on user preferences.

HTMX is optional but plays nicely:

- Attach `hx-get` / `hx-post` / `hx-patch` to:
  - Filter labels.
  - Column headers.
  - Sidebar buttons.
  - Card labels (to load full details into the dialog).
- Use `hx-target="[data-board]"` and `hx-swap="outerHTML"` to re-render the
  board.

CSS continues to interpret and render the state consistently.

For a detailed “contract table”, see `state-contracts.md`.

---

## 8. HTMX wiring patterns

See `examples/board-htmx.html` for a concrete wiring.

- Use `hx-get` / `hx-post` on filters and sidebar buttons to fetch updated board
  HTML.
- Keep CSS-owned state (selection, focus, density, show-done) local unless you
  want to persist.
- For dialogs, target `#card-dialog` and call `.showModal()` via
  `hx-on="htmx:afterOnLoad: …"`.

## 9. Swimlanes and assignees

- `examples/board-lanes.html` shows a **swimlane layout** using `[data-lane]`
  and `[data-lane-columns]`.
- Card assignee pills use `[data-card-assignee]` and `[data-avatar-initials]`
  and are styled in `hsx-card.css`.
