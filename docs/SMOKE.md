# Docs Smoke Checklist

Run these quick checks after changing CSS, docs, or examples.

## Serve docs

```sh
deno task docs:serve
```

Open `http://localhost:8000/docs/index.html`.

## Visual checks (2–3 minutes)

- Sidebar: Menu button opens/closes the sidebar on mobile widths; sidebar is static on desktop
  widths.
- Theme (served): topbar Theme switch persists across page navigations (requires `docs:serve`).
- Theme (file-open): opening `docs/index.html` via `file://` uses a CSS-only radio switch (per-page,
  no persistence).
- Light theme: background is very light, borders are visible, text has good contrast.
- Components: open a few pages (Button, Card, Layout) and confirm nothing looks “unstyled”.

## Consistency checks

```sh
deno task docs:build
deno task check:no-runtime-js
deno task check:no-legacy
```
