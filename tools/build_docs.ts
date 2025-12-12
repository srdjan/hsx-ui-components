type NavItem = {
  href: string; // docs-root relative path, e.g. "components/button.html"
  label: string;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    title: "Getting Started",
    items: [{ href: "index.html", label: "Overview" }],
  },
  {
    title: "Foundation",
    items: [
      { href: "foundation/colors.html", label: "Colors" },
      { href: "foundation/spacing.html", label: "Spacing" },
    ],
  },
  {
    title: "Components",
    items: [
      { href: "components/button.html", label: "Button" },
      { href: "components/input.html", label: "Input" },
      { href: "components/textarea.html", label: "Textarea" },
      { href: "components/select.html", label: "Select" },
      { href: "components/checkbox.html", label: "Checkbox" },
      { href: "components/radio.html", label: "Radio" },
      { href: "components/toggle.html", label: "Toggle" },
      { href: "components/card.html", label: "Card" },
      { href: "components/board.html", label: "Board" },
      { href: "components/layout.html", label: "Layout" },
      { href: "components/dialog.html", label: "Dialog" },
      { href: "components/theme-switch.html", label: "Theme Switch" },
      { href: "components/mark.html", label: "Mark" },
      { href: "components/close-bar.html", label: "Close Bar" },
      { href: "components/tray.html", label: "Tray" },
      { href: "components/spinner.html", label: "Spinner" },
      { href: "components/tabs.html", label: "Tabs" },
      { href: "components/breadcrumb.html", label: "Breadcrumb" },
      { href: "components/pagination.html", label: "Pagination" },
      { href: "components/menu.html", label: "Menu" },
    ],
  },
];

const indexTopbarLinks: Array<{ href: string; label: string }> = [
  { href: "#layout", label: "Layout" },
  { href: "#board", label: "Board" },
  { href: "#navigation", label: "Navigation" },
  { href: "#forms", label: "Forms" },
  { href: "#feedback", label: "Feedback" },
  { href: "#overlays", label: "Overlays" },
  { href: "#content", label: "Content" },
  { href: "#patterns", label: "Patterns" },
];

const stripLeadingSlash = (path: string): string => path.replace(/^\/+/, "");

const dirname = (path: string): string => {
  const normalized = stripLeadingSlash(path);
  const idx = normalized.lastIndexOf("/");
  return idx < 0 ? "" : normalized.slice(0, idx);
};

const splitParts = (path: string): string[] =>
  stripLeadingSlash(path).split("/").filter((p) => p.length > 0);

const relativePath = (fromFile: string, toFile: string): string => {
  const fromDirParts = splitParts(dirname(fromFile));
  const toParts = splitParts(toFile);

  let i = 0;
  while (i < fromDirParts.length && i < toParts.length && fromDirParts[i] === toParts[i]) i += 1;

  const upCount = fromDirParts.length - i;
  const up = upCount > 0 ? "../".repeat(upCount) : "";
  const down = toParts.slice(i).join("/");
  return `${up}${down}`;
};

const prefixToRepoRoot = (docsFile: string): string => {
  const depthUnderDocs = splitParts(dirname(docsFile)).length;
  return `../${"../".repeat(depthUnderDocs)}`;
};

const prefixToDocsRoot = (docsFile: string): string =>
  "../".repeat(splitParts(dirname(docsFile)).length);

const dedent = (text: string): string => {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const indents = lines
    .filter((l) => l.trim().length > 0)
    .map((l) => (l.match(/^[ \t]*/)?.[0]?.length ?? 0));
  const minIndent = indents.length === 0 ? 0 : Math.min(...indents);
  return lines.map((l) => l.slice(minIndent)).join("\n").trim();
};

const indent = (text: string, spaces: number): string => {
  const pad = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => (line.length === 0 ? "" : `${pad}${line}`))
    .join("\n");
};

const extractTagText = (html: string, tagName: string): string | null => {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const m = html.match(re);
  return m ? m[1]?.trim() ?? null : null;
};

const extractMainInner = (html: string): string => {
  const openIdx = html.search(/<main\b/i);
  if (openIdx < 0) throw new Error("Missing <main> tag");
  const openEnd = html.indexOf(">", openIdx);
  if (openEnd < 0) throw new Error("Malformed <main> open tag");

  let depth = 1;
  const re = /<\/?main\b/gi;
  re.lastIndex = openEnd + 1;

  while (true) {
    const m = re.exec(html);
    if (!m) break;

    const token = m[0] ?? "";
    if (token.startsWith("</")) {
      depth -= 1;
      if (depth === 0) return html.slice(openEnd + 1, m.index);
      continue;
    }

    depth += 1;
  }

  throw new Error("Missing </main> tag");
};

const renderThemeSwitch = (): string => {
  const links = `
<fieldset theme-switch data-mode="links" aria-label="Theme">
  <legend class="sr-only">Color theme</legend>
  <a theme-light href="/__theme?theme=light" aria-label="Light theme">
    <span icon aria-hidden="true">&#9728;&#65039;</span>
  </a>
  <a theme-auto href="/__theme?theme=auto" aria-label="System theme">
    <span icon aria-hidden="true">&#9881;&#65039;</span>
  </a>
  <a theme-dark href="/__theme?theme=dark" aria-label="Dark theme">
    <span icon aria-hidden="true">&#127769;</span>
  </a>
</fieldset>`.trim();

  const radios = `
<fieldset theme-switch data-mode="radios" aria-label="Theme">
  <legend class="sr-only">Color theme</legend>
  <label theme-light aria-label="Light theme">
    <input type="radio" name="theme" value="light" />
    <span icon aria-hidden="true">&#9728;&#65039;</span>
  </label>
  <label theme-auto aria-label="System theme">
    <input type="radio" name="theme" value="auto" checked />
    <span icon aria-hidden="true">&#9881;&#65039;</span>
  </label>
  <label theme-dark aria-label="Dark theme">
    <input type="radio" name="theme" value="dark" />
    <span icon aria-hidden="true">&#127769;</span>
  </label>
</fieldset>`.trim();

  return `${links}\n${radios}`;
};

const renderSidebar = (docsFile: string): string => {
  const current = stripLeadingSlash(docsFile);
  const link = (href: string): string => relativePath(docsFile, href);

  const sections = navSections
    .map((section) => {
      const items = section.items
        .map((item) => {
          const active = item.href === current ? " sidebar-link--active" : "";
          return `
<li>
  <a href="${link(item.href)}" class="sidebar-link${active}">${item.label}</a>
</li>`.trim();
        })
        .join("\n");

      return `
<section>
  <h3>${section.title}</h3>
  <ul role="list">
${indent(items, 4)}
  </ul>
</section>`.trim();
    })
    .join("\n\n");

  return `
<aside aria-label="Documentation navigation">
  <header>
    <h2>Documentation</h2>
    <p>hsx-ui v1.0</p>
  </header>

  <nav aria-label="Docs sections">
${indent(sections, 4)}
  </nav>
</aside>`.trim();
};

const renderTopbarNav = (docsFile: string): string => {
  const theme = indent(renderThemeSwitch(), 2);
  const sidebarToggle = `
<label sidebar-toggle>
  <input type="checkbox" aria-label="Toggle sidebar" />
  <span aria-hidden="true">☰</span>
  <span>Menu</span>
</label>`.trim();

  if (stripLeadingSlash(docsFile) === "index.html") {
    const links = indexTopbarLinks
      .map((l) => `<a class="btn btn--ghost" href="${l.href}">${l.label}</a>`)
      .join("\n");

    return `
<nav aria-label="Topbar navigation" style="display: flex; flex-wrap: wrap; gap: 0.5ch; align-items: center;">
  ${indent(sidebarToggle, 2).trim()}
${theme}
${indent(links, 2)}
</nav>`.trim();
  }

  return `
<nav aria-label="Topbar controls">
${theme}

  ${sidebarToggle}
</nav>`.trim();
};

const renderDoc = (docsFile: string, title: string, mainInner: string): string => {
  const repoPrefix = prefixToRepoRoot(docsFile);

  const cssAll = `${repoPrefix}css/hsx-all.css`;
  const inner = indent(dedent(mainInner), 4);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />

    <link rel="stylesheet" href="${cssAll}" />
  </head>
  <body>
    <a class="skip-link" href="#main-content">Skip to content</a>

    <header>
      <div>
        <span class="logo">hsx-ui</span>
        <span class="text-muted topbar-meta">
          <span class="mono">v1.0</span>
        </span>
      </div>

${indent(renderTopbarNav(docsFile), 6)}
    </header>

    <div layout>
${indent(renderSidebar(docsFile), 6)}

      <main id="main-content">
${inner}
      </main>
    </div>
  </body>
</html>
`;
};

const listDocHtmlFiles = async (): Promise<string[]> => {
  const results: string[] = [];
  for await (const entry of Deno.readDir("docs")) {
    if (entry.isFile && entry.name.endsWith(".html")) results.push(`docs/${entry.name}`);
  }
  for (const dir of ["docs/components", "docs/foundation"]) {
    for await (const entry of Deno.readDir(dir)) {
      if (entry.isFile && entry.name.endsWith(".html")) results.push(`${dir}/${entry.name}`);
    }
  }
  return results.sort();
};

const main = async (): Promise<number> => {
  const files = await listDocHtmlFiles();
  let updated = 0;

  for (const file of files) {
    const html = await Deno.readTextFile(file);
    const title = extractTagText(html, "title") ?? "hsx-ui";
    const mainInner = extractMainInner(html);

    const docsFile = file.replace(/^docs\//, "");
    const next = renderDoc(docsFile, title, mainInner);

    await Deno.writeTextFile(file, next);
    updated += 1;
  }

  console.log(`Built ${updated} docs page(s).`);
  return 0;
};

if (import.meta.main) {
  Deno.exit(await main());
}
