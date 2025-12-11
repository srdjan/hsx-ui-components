# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

hsx-ui is a framework-free, SSR-first CSS component library for building kanban-style board UIs. It uses **semantic HTML** and **data-attribute-driven CSS** exclusively - no JavaScript framework required.

## Development

No build system. Open HTML examples directly in browser:
- `examples/board-semantic.html` - Main board demo with columns, cards, filters
- `examples/board-htmx.html` - HTMX wiring patterns
- `examples/board-lanes.html` - Swimlane layout variant
- `examples/dashboard.html`, `examples/chat.html`, `examples/settings.html` - Layout demos

Use `css/hsx-all.css` to import all components, or import individual files.

## Architecture

### CSS Layer Order
Components use CSS cascade layers: `reset`, `base`, `components`, `utilities`

### Component Scoping Pattern
Data attributes define **component boundaries**, while semantic HTML children are styled via descendant selectors:

```css
/* Component root gets data attribute */
[data-card] { ... }

/* Semantic children styled via descendant selectors */
[data-card] > header { ... }
[data-card] h3 { ... }
[data-card] footer { ... }
```

**Why this pattern:**
- **Encapsulation**: A `<header>` inside `[data-card]` won't affect `<header>` inside `[data-layout]`
- **Predictable specificity**: Root selectors are (0,1,0), children are (0,1,1+)
- **Extensibility**: Add variants via `[data-card][data-variant="x"]` without HTML changes
- **Framework compatibility**: Server renders state via attributes, CSS handles presentation

**Alternative for accessibility-driven components** (see `hsx-breadcrumb.css`):
```css
nav:is([aria-label*="Breadcrumb"], [aria-label*="breadcrumb"]) { ... }
```

### Data-Attribute State Pattern
UI state is controlled entirely through data attributes, not JavaScript:
- `data-board` - Board container scope
- `data-column`, `data-column-type="maybe|not-now|done"` - Column semantics
- `data-card`, `data-status`, `data-golden` - Card state
- `data-toggle="show-done|focus"` - Toggle controls (CSS reads checkbox state via `:has()`)
- `data-filter`, `data-filter-value` - Filter pills
- `data-density`, `data-density-option="cozy|compact"` - Density control
- `data-expanded`, `data-collapsed` - Column visibility states

CSS uses `:has()` to react to form input states and apply board-wide styling changes.

### Theme System
- Dark theme default, follows `prefers-color-scheme`
- Override via `data-theme="light|dark"` on `<html>`
- Colors defined as OKLCH primitives in `hsx-foundation.css`

### CSS Custom Properties
Design tokens in `hsx-foundation.css`:
- `--color-*` - Semantic colors (link, negative, positive, ink, canvas)
- `--column-color-*` - Column type colors
- `--text-*` - Text hierarchy (muted, subtle, secondary, default)
- `--border-*` - Border hierarchy
- `--space-*` - Spacing scale
- `--radius-*` - Border radii

### CSS Functions (Chrome 141+)
Experimental `@function` definitions in foundation: `--tint()`, `--shade()`, `--opacity()`, `--space()`, `--fluid()`, `--smooth-shadow()`

### Component Files
- `hsx-foundation.css` - Tokens, colors, reset (required first)
- `hsx-layout.css` - Shell structure (header, sidebar, main, nav)
- `hsx-board.css` - Board container, columns, filters, toggles
- `hsx-card.css` - Card styling, selection, golden highlight
- `hsx-layout-*.css` - Layout templates (centered, sticky, holy-grail, dashboard, split)

## Key Patterns

### Card Selection
Cards wrapped in `<label>` with hidden radio inputs. CSS uses `label:has(input[name="selected-card"]:checked)` to highlight selected card and reveal `[data-card-summary]`.

### Column Visibility
"Show Done" toggle hides/shows done column: `[data-board]:has([data-toggle="show-done"] input:not(:checked)) [data-column][data-column-type="done"]`

### Focus Mode
Dims non-expanded columns when focus toggle is checked and a column has `data-expanded`.

## Reference
- `docs/state-contracts.md` - Complete data-attribute API reference
- `docs/user-guide.md` - Usage guide with HTML patterns
