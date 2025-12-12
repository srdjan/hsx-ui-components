# hsx-ui User Guide (Semantic Edition)

hsx-ui is a **vanilla HTML/CSS** component library for building a Fizzy-style board UI with
**semantic HTML** and **attribute-driven CSS**.

Core ideas:

- Use native elements for structure: `header`, `main`, `nav`, `section`, `article`, `ol/li`, `time`,
  `form`, `fieldset`.
- Use a small vocabulary of attributes to express component structure and state.
- Component attributes (no prefix): `board`, `column`, `card`, `toggle`, `filter`, etc.
- State attributes (`data-` prefix): `data-expanded`, `data-collapsed`, `data-progress`, etc.
- Let CSS handle behavioral concerns using `:has()`, custom properties, and container queries.
- Keep classes only where they are clearly "skins" (e.g. `btn`, `mark`).

This guide walks through the main pieces and how to drive them from your backend / HTMX.

---

## Customization (CSS Variables)

For theming and tuning, prefer the public `--hsx-*` custom properties. You can set them at `:root`
or on a component root.

```css
:root {
  --hsx-color-link: oklch(55% 0.15 255);
  --hsx-space-md: 1.25rem;
}

[board] {
  --hsx-density: 0.9; /* slightly tighter than cozy */
}
```

Unprefixed variables (like `--density`, `--card-padding-inline`) are implementation details and may
change.

## Theme switching

hsx-ui follows the system theme by default using CSS `light-dark()` tokens. To force a mode, set
`data-theme="light"` or `data-theme="dark"` on `<html>` (usually from user settings rendered
server-side).

For a CSS-only picker (works on `file://` pages), use the theme switcher component:

```html
<fieldset theme-switch aria-label="Theme">
  <legend class="sr-only">Color theme</legend>
  <label theme-light>
    <input type="radio" name="theme" value="light" />
    <span icon aria-hidden="true">☀️</span>
    <span label>Light</span>
  </label>
  <label theme-auto>
    <input type="radio" name="theme" value="auto" checked />
    <span icon aria-hidden="true">⚙️</span>
    <span label>Auto</span>
  </label>
  <label theme-dark>
    <input type="radio" name="theme" value="dark" />
    <span icon aria-hidden="true">🌙</span>
    <span label>Dark</span>
  </label>
</fieldset>
```

This flips `color-scheme` on the current page. Persistence is up to your app (e.g., render
`data-theme` on reload).

For multi-page apps without client JS, the simplest “persistent” approach is:

- Store the user preference (cookie/session/db).
- Render `<html data-theme="light|dark">` on every request.

The docs site also supports a link-based theme switch (`/__theme?theme=...`) when served via
`deno task docs:serve` (see `tools/docs_server.ts`).

## 1. Shell & layout

### 1.1. Overall structure

```html
<body>
  <header>
    …
    <label sidebar-toggle>
      <input type="checkbox" aria-label="Toggle sidebar" />
      <span aria-hidden="true">☰</span>
      <span>Menu</span>
    </label>
  </header>

  <div layout>
    <aside>…</aside>
    <main>…board…</main>
  </div>

  <nav>…</nav>

  <dialog class="dialog" id="card-dialog">…</dialog>
</body>
```

- `layout` is the main container for sidebar and main content.
- `[sidebar-toggle] input` controls whether the sidebar is visible; CSS listens to
  `header:has([sidebar-toggle] input:checked) + [layout]` to animate it.
- Layout children are targeted by semantic element: `body > header`, `[layout] > aside`,
  `body > nav:last-of-type`.

---

## 2. Board & columns

### 2.1. Board container

```html
<section board="kanban" aria-label="Kanban board">
  <header>…</header>
  <form board-filters>…</form>
  <div board-columns>…</div>
</section>
```

Key attributes:

- `board="kanban"` – marks the board scope.
- `board-columns` – grid container for columns.

CSS:

- Uses `container-name: hsx-board` so column layout responds to **board width** (not just viewport).
- Applies base padding, border, shadow, and density variables.

### 2.2. Columns

```html
<section
  column
  column-type="maybe"
  data-expanded
  aria-label="Maybe column"
>
  <header>
    <h2>
      Maybe?
      <span column-count>14</span>
    </h2>
    <span column-chip>Default drop zone</span>
  </header>
  <ol>…cards…</ol>
</section>
```

Attributes:

- `column` – identifies a column.
- `column-type="maybe" | "not-now" | "done"` – picks a base color token.
- `data-expanded` – visually emphasize this column (when Focus mode is on). _State attribute._
- `data-collapsed` – optional, to clamp height and reduce contrast. _State attribute._

CSS:

- Maps `column-type` to column color variables.
- Uses `@container hsx-board` queries to define column grid layouts.
- When Focus is on and a `data-expanded` column exists:

  ```css
  [board]:has([toggle="focus"] input:checked):has([column][data-expanded])
  [column] { …dim… }

  [board]:has([toggle="focus"] input:checked):has([column][data-expanded])
  [column][data-expanded] { …undim + shadow… }
  ```

---

## 3. Cards

### 3.1. Structure & selection

Cards are `article` elements wrapped in a `label` with an associated radio input.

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

      <article card status="investigating" golden>
        <header>
          <p><span card-id>FZ-1024</span></p>
          <span card-status-dot aria-hidden="true"></span>
        </header>

        <h3>Keyboard shortcut to move card between columns</h3>

        <footer>
          <ul card-tags>
            <li>UX</li>
            <li>Shortcut</li>
          </ul>
          <div card-meta>
            <time datetime="2025-12-04">Today</time>
          </div>
        </footer>

        <div card-summary>…</div>
      </article>
    </label>
  </li>
</ol>
```

Attributes:

- `card` – marks the card container.
- `status` – optional status (`investigating`, `in-progress`, `on-hold`, `qa`, `confirm`).
- `golden` – highlights the card as "golden".
- `card-summary` – inline summary panel.

CSS:

- Styles `[card]` as the main card block.
- Reacts to `status` for status dot colors.
- Applies a golden glow & badge to `[card][golden]`.
- Uses `label:has(input[name="selected-card"]:checked)` to:

  - Highlight the selected card.
  - Show its `[card-summary]` section.
  - Slightly dim non-selected cards.

You do **not** need JS to keep the visual “selected card” state; it’s purely CSS from the radio
inputs.

---

## 4. Filters & toggles

### 4.1. Filters

Filters live in a form inside `[board-filters]`:

```html
<form board-filters aria-label="Filters">
  <fieldset>
    <legend class="sr-only">Filter cards</legend>

    <label filter filter-value="all">
      <input type="radio" name="filter" value="all" checked />
      <span>All</span>
    </label>

    <label filter filter-value="golden">
      <input type="radio" name="filter" value="golden" />
      <span>Golden</span>
    </label>
  </fieldset>
</form>
```

Attributes:

- `filter` – marks a filter pill.
- `filter-value` – the logical filter key (`all`, `golden`, `unassigned`, etc.).

CSS:

- Uses `:has(input:checked)` on each `label[filter]` for active styling.
- When the Golden filter is active:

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

### 4.2. Show Done & Focus toggles

Toggles use the `toggle` attribute:

```html
<div board-controls>
  <label toggle="show-done">
    <input type="checkbox" checked />
    <span toggle-track><span toggle-thumb></span></span>
    <span>Show Done</span>
  </label>

  <label toggle="focus">
    <input type="checkbox" />
    <span toggle-track><span toggle-thumb></span></span>
    <span>Focus expanded</span>
  </label>
</div>
```

CSS:

- Uses `:has(input:checked)` to animate the thumb and track.
- Uses board-scoped `:has()` for behavior:

  ```css
  /* Hide Done when Show Done is unchecked */
  [board]:has([toggle="show-done"] input:not(:checked)) [column][column-type="done"] {
    display: none;
  }

  /* Focus mode handled as described earlier */
  ```

### 4.3. Density

Density control uses `density` and `density-option` attributes:

```html
<fieldset density>
  <legend class="sr-only">Density</legend>
  <label density-option="cozy">…</label>
  <label density-option="compact">…</label>
</fieldset>
```

CSS:

```css
[board] {
  --hsx-density: 1; /* cozy baseline */
}
[board]:has([density-option="compact"] input:checked) {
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
<p column-auto-close auto-close-days="3"></p>
```

CSS:

- Uses `::before` and `::after` to render "Auto-close in 3d".
- Colors change based on `auto-close-days` ranges (`0`, `1–3`, `4–7`, etc.).

### 5.2. Card-level close bar

A card can show a time-until-close microbar:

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

- `data-progress` – a 0–1 scalar (e.g., `0.7` for 70% elapsed). _State attribute_ - falls back to
  `--hsx-close-progress` when attr() isn't supported.
- `close-bucket` – chooses color bucket (`overdue`, `soon`, `later`).

All UI here is CSS; you only provide the numbers and bucket labels.

---

## 6. Pinned, notifications, dialog, spinner

### 6.1. Pinned & notifications

Bottom nav:

```html
<nav aria-label="Pinned, search, notifications">
  <div align="left">
    <div pinned>
      <button type="button" pinned-trigger>…</button>
      <div pinned-list>…</div>
    </div>
  </div>

  <div align="center">
    <form>…search…</form>
  </div>

  <div align="right">
    <div notifications>
      <span notification-dot></span>
      <button type="button" notification-trigger>Notifications · 5</button>
    </div>
  </div>
</nav>
```

All styling is driven by the attributes; behavior (e.g. opening a tray) is up to you.

### 6.2. Dialog

Dialog skin:

```html
<dialog class="dialog" id="card-dialog">
  <form method="dialog" style="display: flex; justify-content: flex-end">
    <button class="btn btn--ghost" value="close">Close</button>
  </form>
</dialog>
```

Use minimal JS or HTMX `hx-on` to call `.showModal()` and `.close()`; CSS takes care of the
animation.

### 6.3. Spinner & mark

- `spinner` – 3-dot inline loading indicator, ideal in buttons or near card actions.
- `mark` – circled-text highlight for keywords like “pinned cards” or “no activity”.

---

## 7. Driving it with HTMX / backend

The attribute contract is intentionally small and backend-friendly:

- For each board render, your backend decides:
  - Which `column`s exist and their `column-type`.
  - Which column (if any) has `data-expanded` (state attribute).
  - Which cards have `golden`, `status`.
  - Values for `auto-close-days`, `data-progress` (state attribute, or `--hsx-close-progress`
    fallback), `close-bucket`.
  - Which radios/checkboxes are `checked` based on user preferences.

HTMX is optional but plays nicely:

- Attach `hx-get` / `hx-post` / `hx-patch` to:
  - Filter labels.
  - Column headers.
  - Sidebar buttons.
  - Card labels (to load full details into the dialog).
- Use `hx-target="[board]"` and `hx-swap="outerHTML"` to re-render the board.

CSS continues to interpret and render the state consistently.

For a detailed “contract table”, see `state-contracts.md`.

---

## 8. HTMX wiring patterns

See `examples/board-htmx.html` for a concrete wiring.

- Use `hx-get` / `hx-post` on filters and sidebar buttons to fetch updated board HTML.
- Keep CSS-owned state (selection, focus, density, show-done) local unless you want to persist.
- For dialogs, target `#card-dialog` and call `.showModal()` via `hx-on="htmx:afterOnLoad: …"`.

## 9. Swimlanes and assignees

- `examples/board-lanes.html` shows a **swimlane layout** using `[lane]` and `[lane-columns]`.
- Card assignee pills use `[card-assignee]` and `[avatar-initials]` and are styled in
  `hsx-card.css`.
