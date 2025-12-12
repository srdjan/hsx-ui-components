# Pre-release Checklist

Use this before tagging a release or publishing the CSS.

## 1) Repository hygiene

- No docs-only CSS: docs should load only `css/hsx-all.css`.
- No runtime JavaScript in `docs/` or `examples/` (library and docs are CSS-only).
- No legacy attribute/class aliases (keep the public vocabulary small and consistent).

## 2) Automated checks

```sh
deno fmt
deno task docs:build
deno task check:no-runtime-js
deno task check:no-legacy
```

## 3) Manual smoke (5 minutes)

Serve the docs (required for link-based theme persistence):

```sh
deno task docs:serve
```

Verify:

- `http://localhost:8000/docs/index.html` top nav anchors jump to sections.
- Sidebar opens on mobile widths and is static on desktop widths.
- Theme switch:
  - Served mode: theme persists across navigation.
  - File-open mode: theme switch does not navigate (CSS-only radios; per page).
- Open a few component pages and confirm nothing looks “unstyled” (Button, Layout, Board, Dialog).
- Open `examples/board-semantic.html` and sanity check layout + board interactions.

## 4) Packaging sanity

- `css/hsx-all.css` includes every public module you expect apps to load.
- Any new tokens/attributes are documented in `docs/state-contracts.md` and referenced in
  `docs/user-guide.md`.
