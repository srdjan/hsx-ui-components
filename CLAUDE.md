# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this
repository.

## Project Overview

hsx-ui is a framework-free, SSR-first CSS component library for building kanban-style board UIs. It
uses **semantic HTML** and **attribute-driven CSS** - no JavaScript framework required.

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

Data attributes define **component boundaries**, while semantic HTML children are styled via
descendant selectors:

```css
/* Component root gets data attribute */
[card] { ... }

/* Semantic children styled via descendant selectors */
[card] > header { ... }
[card] h3 { ... }
[card] footer { ... }
```

**Why this pattern:**

- **Encapsulation**: A `<header>` inside `[card]` won't affect `<header>` inside `[layout]`
- **Predictable specificity**: Root selectors are (0,1,0), children are (0,1,1+)
- **Extensibility**: Add variants via `[card][variant="x"]` without HTML changes
- **Framework compatibility**: Server renders state via attributes, CSS handles presentation

**Alternative for accessibility-driven components** (see `hsx-breadcrumb.css`):

```css
nav:is([aria-label*="Breadcrumb"], [aria-label*="breadcrumb"]) { ... }
```

### Attribute Convention

Two types of attributes, distinguished by `data-` prefix:

**Component/Styling Attributes (no prefix)** - Set at render time, don't change:

- `board`, `column`, `card` - Component markers
- `column-type="maybe|not-now|done"` - Variants
- `toggle="show-done|focus"` - Toggle type
- `filter`, `filter-value` - Filter pills
- `density`, `density-option="cozy|compact"` - Density control
- `status`, `golden` - Card styling

**State Attributes (data- prefix)** - Changed at runtime by JS:

- `data-theme="light|dark"` - Theme state
- `data-expanded` - Column expansion state
- `data-collapsed` - Pane collapse state
- `data-scrolled` - Scroll detection
- `data-loading` - Loading state
- `data-progress` - Dynamic progress values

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

Experimental `@function` definitions in foundation: `--tint()`, `--shade()`, `--opacity()`,
`--space()`, `--fluid()`, `--smooth-shadow()`

### Component Files

- `hsx-foundation.css` - Tokens, colors, reset (required first)
- `hsx-layout.css` - Shell structure (header, sidebar, main, nav)
- `hsx-board.css` - Board container, columns, filters, toggles
- `hsx-card.css` - Card styling, selection, golden highlight
- `hsx-layout-*.css` - Layout templates (centered, sticky, holy-grail, dashboard, split)

## Key Patterns

### Card Selection

Cards wrapped in `<label>` with hidden radio inputs. CSS uses
`label:has(input[name="selected-card"]:checked)` to highlight selected card and reveal
`[card-summary]`.

### Column Visibility

"Show Done" toggle hides/shows done column:
`[board]:has([toggle="show-done"] input:not(:checked)) [column][column-type="done"]`

### Focus Mode

Dims non-expanded columns when focus toggle is checked and a column has `data-expanded`.

## Reference

- `docs/state-contracts.md` - Complete attribute API reference
- `docs/user-guide.md` - Usage guide with HTML patterns
