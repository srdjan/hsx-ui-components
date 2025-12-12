---
title: "A look at the Future of Amazing CSS"
date: 2025-12-10
tags: [CSS, HTML, Web Components, HTMX, No-Framework]
excerpt: An in-depth look at SSR only, JS framework-free CSS component library that uses :has() selectors and data attributes to build interactive UIs without a single line of JavaScript framework code.
---

# CSS-Only UI Components: A Kanban Board Without JavaScript

So, take a good look at this CSS selector:

```css
article:has(input[type="checkbox"]:not(:checked)) aside {
  display: none;
}
```

This hides an `<aside>` element when a checkbox inside the same `<article>` is unchecked. No
JavaScript. No event listeners. No state management library. Just CSS reacting to a checkbox state
change.

The `:has()` selector - sometimes called the "parent selector" - landed in all major browsers, and
it changes everything about what CSS can do. A parent element can now style itself based on what's
happening inside it.

Here's a more practical example - a "Show Details" toggle using nothing but HTML and CSS:

```html
<article>
  <h2>Product Name</h2>
  <label>
    <input type="checkbox" hidden />
    Show details
  </label>
  <aside>
    <p>Extended product description that's hidden by default...</p>
  </aside>
</article>
```

```css
article:has(input:not(:checked)) aside {
  display: none;
}
```

The checkbox holds state. CSS reads it. When you click the label, the checkbox toggles, and CSS
instantly shows or hides the aside. No JavaScript required. It is early days, but it's already
usable, although experimental. Here's what I learned about the strengths and limitations of this
approach.

## Scaling Up: From Toggle to Kanban Board

The simple article example works, but can this pattern scale to something more complex? In the
library, examples use the same technique - just with more structure.

Here's a "Show Done" toggle that hides an entire column:

```html
<section board>
  <header>
    <label toggle="show-done">
      <input type="checkbox" checked />
      <span>Show Done</span>
    </label>
  </header>

  <section column column-type="todo">...</section>
  <section column column-type="doing">...</section>
  <section column column-type="done">...</section>
</section>
```

```css
/* When checkbox is unchecked, hide the done column */
[board]:has([toggle="show-done"] input:not(:checked)) [column][column-type="done"] {
  display: none;
}
```

The `board` attribute scopes the selector. The `toggle="show-done"` attribute identifies which
checkbox controls this behavior. CSS reads the checkbox state and hides matching columns.

This extends to card selection (radio inputs), filters (radio groups), focus modes, density
controls - all driven by native form elements that CSS can query.

## What Works Beautifully

### Semantic HTML That Actually Means Something

Cards use `<article>`. Columns use `<section>`. Navigation uses `<nav>`. Headers use `<header>`.
This isn't just ceremony - it creates a clear DOM structure that screen readers understand without
extra ARIA markup:

```html
<section column column-type="maybe" aria-label="Maybe column">
  <header>
    <h2>Maybe? <span column-count>14</span></h2>
  </header>
  <ol>
    <li>
      <label><input type="radio" name="selected-card" hidden />
        <article card status="investigating">
          <h3>Keyboard shortcut to move cards</h3>
        </article>
      </label>
    </li>
  </ol>
</section>
```

### Component Scoping Without Shadow DOM

Data attributes define component boundaries. Descendant selectors handle the rest:

```css
/* Card root gets its attributes */
[card] { ... }

/* Children styled via descendant selectors */
[card] > header { ... }
[card] h3 { ... }
[card] footer { ... }
```

A `<header>` inside `[card]` won't affect `<header>` inside `[layout]`. You get encapsulation
without the complexity of Web Components.

### Zero Build Step

There's no bundler. No npm scripts. No compilation. You open HTML files in a browser. You edit CSS
files and refresh. The simplicity is liberating.

```html
<link rel="stylesheet" href="css/hsx-foundation.css" />
<link rel="stylesheet" href="css/hsx-board.css" />
<link rel="stylesheet" href="css/hsx-card.css" />
```

### Container Queries for Real Responsive Design

The board responds to its own width, not the viewport:

```css
[board] {
  container-name: hsx-board;
  container-type: inline-size;
}

@container board (min-width: 60ch) {
  [board] > header {
    flex-direction: row;
    justify-content: space-between;
  }
}
```

This means the same board component works in a full-width layout or squeezed into a sidebar - it
adapts to its container.

### OKLCH Color System

Colors use OKLCH primitives with semantic derivation:

```css
:root {
  --lch-blue: 54% 0.15 255;
  --color-link: oklch(var(--lch-blue));
  --color-link-hover: oklch(from var(--color-link) calc(l + 0.1) c h);
}
```

The `color-mix()` function creates hierarchies automatically:

```css
--text-muted: color-mix(in srgb, var(--color-ink) 50%, var(--color-canvas));
--text-subtle: color-mix(in srgb, var(--color-ink) 65%, var(--color-canvas));
```

Change one primitive, and the whole theme updates consistently.

## The Deeper Philosophy: Why SSR-Only?

The CSS-only approach isn't just a technical curiosity - it enables an architectural decision with
real consequences: **your domain code never leaves the server**.

### The Security Case

When TypeScript/JavaScript stays server-side, several attack vectors disappear:

**No client-side code to exploit.** XSS attacks become harder when there's no framework runtime to
hijack. An attacker who injects `<script>` tags finds... nothing to call. No `window.app`, no global
state, no event handlers to manipulate.

**Secrets stay secret.** API keys, database connections, business logic - none of it ships to the
browser. There's no bundle to decompile, no source maps to inspect, no network tab revealing your
internal API structure.

**Smaller attack surface.** Every npm dependency you ship client-side is a potential vulnerability.
A CSS-only UI has zero client-side dependencies. Your `node_modules` folder might be enormous, but
none of it reaches the user.

**Content Security Policy becomes trivial.** You can set `script-src 'none'` and mean it. The
strictest CSP headers work out of the box because there's genuinely no JavaScript to allow.

### Progressive Enhancement by Default

The board works with JavaScript disabled. Not "gracefully degrades" - actually works. Card
selection, filters, toggles, theme switching - all functional. The `<input>` elements hold state,
CSS renders it.

This matters more than you might think:

- **Corporate environments** where browser extensions or security policies disable JS
- **Slow connections** where JS bundles timeout but HTML/CSS load fine
- **Privacy-conscious users** running NoScript or similar
- **Search engines** that may not execute JavaScript reliably

And the best part? You're not getting a "lite" version, you are getting the full UI component
library.

### The Custom Renderer Advantage

Because hsx-ui targets standard HTML output, you control the renderer completely. Whether you're
using:

- Go's `html/template`
- Rust's Askama or Tera
- Python's Jinja2
- A custom JSX-to-HTML compiler
- Plain string concatenation

...the output is the same: semantic HTML with attributes. No hydration step. No client-side
framework to match server state. The HTML _is_ the application state.

This enables patterns that client-side frameworks make awkward:

```html
<!-- Server renders the checked state based on user preferences -->
<input type="checkbox" name="show-done" {{ if .ShowDone }}checked{{ end }} />
```

The server decides what's checked. CSS reads it. Done.

### What You Give Up

This architecture has real costs:

**No optimistic updates.** Every state change requires a server round-trip. Click a filter? Wait for
HTML. In 2025, users expect instant feedback. HTMX with `hx-swap="morph"` helps, but it's not the
same as local state.

**Limited interactivity ceiling.** Drag-and-drop, rich text editing, real-time collaboration,
complex animations - these need JavaScript. CSS can show/hide and style, but it can't reorder DOM
nodes or maintain WebSocket connections.

**Form-based state only.** CSS can query checkbox/radio state via `:has()`, but arbitrary data (like
"which card is being dragged") requires JavaScript. The pattern breaks down when state doesn't map
to form inputs.

**No offline support.** Service workers and client-side caching require JavaScript. An SSR-only app
is an always-online app.

### The Standards Gap

HTML and CSS weren't designed for this. We're exploiting `:has()` for something it wasn't originally
intended for. Some things that would make this pattern more viable:

**CSS needs `attr()` for more than strings.** The spec allows typed
`attr(data-progress type(<number>))`, but support is still uneven. In hsx-ui, progress uses a CSS
custom property for the numeric value so it works everywhere; your server-side renderer (JSX, Jinja,
Go templates) just outputs the value inline:

```html
<!-- Server renders the value -->
<div progress style="--hsx-progress: 0.6;">
```

If you want, you can also include `data-progress="0.6"` for semantics/inspection, but the rendering
is driven by the custom property. No client-side polyfill needed - the server does the
transformation at render time. This is another case where SSR-first architecture sidesteps browser
limitations.

**HTML needs declarative state beyond forms.** The `<details>`/`<summary>` pattern shows what's
possible - hsx-ui's accordion component leverages this for CSS-only expand/collapse. `<dialog>` was
a step forward; we still need native equivalents for tabs and carousels.

**CSS needs sibling queries.** `:has()` queries descendants. Sometimes you need "style this element
if a _sibling_ matches X." The workarounds are ugly.

### The Enablers

Despite the gaps, modern CSS makes this viable in ways it wasn't five years ago:

- **`:has()`** - The parent selector that makes everything work
- **Container queries** - Components respond to their own size, not viewport
- **`light-dark()`** - Theme switching without duplicating values
- **`color-mix()` and OKLCH** - Derived colors without preprocessors
- **CSS custom properties** - Dynamic values without JavaScript
- **Cascade layers** - Specificity control without `!important` wars

The platform caught up to the idea. Not completely, but enough to build real things.

## Real Talk: The Tradeoffs

### Browser Support Is the Elephant in the Room

`:has()` shipped in Safari 15.4 (March 2022), Chrome 105 (August 2022), and Firefox 121 (December
2023). That's... recent. If you need to support older browsers, this approach simply won't work. No
polyfill exists for `:has()`.

The experimental CSS `@function` used for utilities like `--tint()` and `--shade()`? That's Chrome
141+ only. Essentially cutting-edge.

### Complex Selectors Get Unwieldy

This selector is readable:

```css
[card][golden] { ... }
```

This one requires careful thought:

```css
[board]:has([toggle="focus"] input:checked):has([column][data-expanded])
  [column]:not([data-expanded]) {
  opacity: 0.5;
}
```

When you chain multiple `:has()` conditions, specificity becomes hard to reason about. I found
myself adding comments to explain what each selector does - a sign that CSS is being asked to do
more than it was designed for.

### State Is Scattered Across the DOM

With React or Vue, state lives in one place. With hsx-ui, state is distributed across form inputs
scattered throughout the markup. Want to know if the "Done" column is visible? Find the checkbox.
Want to know which card is selected? Find the checked radio button.

This means server-side rendering is trivial (just render the right `checked` attributes), but
debugging client-side state requires DOM inspection rather than Redux DevTools.

### JavaScript Still Required for Complex Interactions

The current hsx-ui components have expanded beyond kanban boards into general-purpose UI patterns.
The library now includes:

- **Accordion** - Native `<details>`/`<summary>` with variants (bordered, flush, card)
- **Alert** - Feedback messages with CSS-only dismiss via checkbox hack
- **Badge** - Status indicators with dot variants and pulse animations
- **Progress** - Data-attribute driven bars with indeterminate and stepped variants
- **Tooltip** - CSS-only hover hints using `::before`/`::after`
- **Empty State** - Placeholder content for empty views

These all follow the same patterns: data attributes for scoping, `:has()` for state, semantic HTML
for structure. Here's the CSS-only dismiss pattern for alerts:

```css
[alert]:has([alert-dismiss] input:checked) {
  display: none;
}
```

That said, some interactions genuinely need JavaScript: drag-and-drop, date pickers, autocomplete,
rich text editing. CSS can query state and style accordingly, but it can't reorder DOM nodes or make
network requests. The CSS-only approach handles state _display_; complex state _manipulation_ still
requires code.

### Theme Code Duplication (Solved)

_Update: This issue has been solved using CSS `light-dark()` function._

The old approach duplicated values:

```css
/* Old approach - values repeated twice */
:root[data-theme="light"] {
  --lch-canvas: 99% 0.006 85;
}
@media (prefers-color-scheme: light) {
  :root:not([theme]) {
    --lch-canvas: 99% 0.006 85;
  }
}
```

The modern solution uses `light-dark()`:

```css
/* New approach - single definition */
:root {
  color-scheme: light dark;
  --color-canvas: light-dark(
    oklch(99% 0.006 85),
    /* light value */ oklch(18% 0.02 260) /* dark value */
  );
}
:root[data-theme="light"] {
  color-scheme: light;
}
:root[data-theme="dark"] {
  color-scheme: dark;
}
```

One definition per color, no duplication. The `light-dark()` function picks the right value based on
`color-scheme`. Theme overrides just set `color-scheme` to force one mode. Browser support: Chrome
123+, Firefox 120+, Safari 17.5+.

A simple CSS-only theme switcher is just a segmented radio group:

```html
<fieldset theme-switch aria-label="Theme">
  <label theme-light><input type="radio" name="theme" value="light" /></label>
  <label theme-auto><input type="radio" name="theme" value="auto" checked /></label>
  <label theme-dark><input type="radio" name="theme" value="dark" /></label>
</fieldset>
```

On the docs site this flips `color-scheme` directly; for persistence, your app can render
`data-theme` on reload.

## Constructive Feedback (As a Reviewer)

If I'm reviewing this library, here's what I'd suggest:

**1. Add a browser support section prominently.** Someone will try this in IE11 or older Firefox and
blame the library when it fails. Be upfront.

**2. Consider providing a `.no-has` fallback strategy.** Even if it's just documentation on how to
detect support and fall back to JavaScript.

**3. The experimental CSS functions are cool but should be clearly marked.** Chrome 141+ is
basically "latest Chrome only." Move them to a separate file or behind feature detection.

**4. Documentation needs a "why data attributes?" section.** The pattern is unconventional. Explain
the encapsulation benefits, specificity predictability, and framework compatibility story
explicitly.

**5. Add accessibility testing.** The semantic HTML is great, but I'd want to see screen reader
testing results. Do the `:has()`-based interactions announce properly?

**6. Consider extracting reusable patterns.** _Update: Done! The library now includes standalone
components (accordion, alert, badge, progress, tooltip, empty-state) that work independently of the
kanban board context._

## When This Approach Shines

Use hsx-ui (or this pattern) when:

- You're building server-rendered applications where JavaScript is progressive enhancement
- Your target browsers are modern (2022+)
- You want the simplest possible toolchain
- You're pairing with HTMX for partial page updates
- You value semantic HTML and accessibility defaults

Skip this approach when:

- You need complex client-side state management
- You're targeting older browsers
- You want drag-and-drop, rich text editing, or complex form validation
- Your UI requires frequent DOM manipulation that CSS can't express

## The Verdict

hsx-ui demonstrates that CSS has grown up. `:has()` unlocks patterns that previously required
JavaScript. Container queries enable true component-based responsive design. OKLCH and `color-mix()`
create coherent color systems.

But "you can" doesn't mean "you should always." The tradeoffs are real: browser support, selector
complexity, scattered state. For new projects targeting modern browsers with server-first rendering,
this approach is worth considering. For existing applications with IE11 users, it's a non-starter.

This means... the future of CSS is interesting. We're rediscovering what the platform can do when we
stop reaching for JavaScript as the first tool. hsx-ui is one experiment in that direction. It won't
replace React for complex SPAs, but for the surprisingly large category of "pages with interactive
bits," it's a compelling alternative.

I'll take the simplicity of opening an HTML file and refreshing the browser over configuring Webpack
any day. Even if it means writing selectors that look like small programs.

---

_hsx-ui is framework-free, SSR-first, and available for anyone who wants to explore the CSS-only
approach. Perfect for a Sunday afternoon experiment with a good espresso._
