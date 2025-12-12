# Docs Smoke Checklist

Run these quick checks after changing CSS, docs, or examples.

## Serve docs

```sh
deno task docs:serve
```

Open `http://localhost:8000/docs/index.html`.

## Visual checks (2–3 minutes)

- Sidebar: Menu button opens/closes the sidebar on mobile widths; sidebar is static on desktop widths.
- Theme: topbar Theme links switch theme and persist across page navigations (requires `docs:serve`).
- Light theme: background is very light, borders are visible, text has good contrast.
- Components: open a few pages (Button, Card, Layout) and confirm nothing looks “unstyled”.

## Consistency checks

```sh
deno task docs:build
deno task check:no-runtime-js
deno task check:no-legacy
```

