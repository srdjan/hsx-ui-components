# Repository Guidelines

## Project Structure & Module Organization

- `css/` contains the library. Each file maps to a semantic UI component (e.g., `hsx-board.css`, `hsx-card.css`) or layout variant (`hsx-layout-*.css`). Load `hsx-foundation.css` first, then other component files, or use `css/hsx-all.css` to import everything.
- `examples/` holds standalone HTML demos. These are the primary way to understand and validate behavior (e.g., `examples/board-semantic.html`).
- `docs/` is the attribute “contract” and usage guide (`docs/state-contracts.md`, `docs/user-guide.md`). Update docs whenever you add or change attributes.
- Root files (`README.md`, `blog-post.md`) explain goals and design rationale.

## Build, Test, and Development Commands

There is **no build system** and no npm dependencies. Development is edit‑and‑refresh:

- Open any file in `examples/` directly in a browser.
- Optional static server for relative paths (use any simple static server you have installed), e.g. `npx serve .` or `php -S localhost:8000` (repo root), then visit `http://localhost:8000/examples/board-semantic.html`.

## Coding Style & Naming Conventions

- Indentation: 2 spaces; braces on the same line; one declaration per line.
- Use cascade layers: place new component rules in `@layer components { … }`; utilities in `@layer utilities`.
- Component boundaries are attribute‑driven. Root selectors use **unprefixed** attributes (`[board]`, `[column]`, `[card]`); child styling targets semantic descendants (`[card] > header`, `[board] h1`). Avoid structural classes/BEM; classes are for skins only.
- Runtime state uses `data-*` (e.g., `data-expanded`, `data-theme`). New state attributes must be documented.
- Keep specificity low and predictable; add variants via attribute qualifiers (`[card][golden]`, `[column][column-type="done"]`).

## Tooling & Automation (If Added)

- The UI library and `docs/` are **HTML/CSS only**. Do not introduce JavaScript/TypeScript into components or documentation unless explicitly requested.
- If repo automation becomes necessary (doc generation, lint helpers), use **Deno TypeScript** in a functional style: no classes/`this`/inheritance/decorators; prefer pure functions and `pipe()`. Put scripts in `tools/`.
- Define ports/capabilities with `interface`s; model data as ADTs (tagged unions), not OOP objects.
- Keep tooling self‑contained; use `deno fmt` and `deno lint`.

## Testing Guidelines

No automated tests currently. Validate changes by:

- Checking affected flows in relevant `examples/*.html` (density toggles, show/hide, focus mode, light/dark themes).
- Verifying semantic HTML and focus/ARIA behavior.
- Avoiding regressions for modern CSS features used here (`:has()`, container queries, OKLCH, `@function`).

## Commit & Pull Request Guidelines

- Commit messages are short, lowercase, and verb‑first (e.g., `add layouts`, `fix selectors`).
- PRs should explain intent, list any new/changed attributes, update `examples/` and `docs/` as needed, and include screenshots/GIFs for visual changes.
