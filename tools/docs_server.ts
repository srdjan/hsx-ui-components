type Theme = "light" | "dark" | "auto";

const parseTheme = (value: string | null): Theme | null => {
  if (value === "light" || value === "dark" || value === "auto") return value;
  return null;
};

const getCookie = (cookieHeader: string | null, name: string): string | null => {
  if (!cookieHeader) return null;
  const cookies = cookieHeader.split(";").map((part) => part.trim());
  for (const cookie of cookies) {
    if (!cookie.startsWith(`${name}=`)) continue;
    return cookie.slice(name.length + 1) || null;
  }
  return null;
};

const contentTypeForPath = (path: string): string => {
  const lower = path.toLowerCase();
  if (lower.endsWith(".html")) return "text/html; charset=utf-8";
  if (lower.endsWith(".css")) return "text/css; charset=utf-8";
  if (lower.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".ico")) return "image/x-icon";
  if (lower.endsWith(".json")) return "application/json; charset=utf-8";
  if (lower.endsWith(".md")) return "text/markdown; charset=utf-8";
  return "application/octet-stream";
};

const sanitizePathname = (pathname: string): string => {
  const normalized = pathname
    .split("/")
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .join("/");
  return `/${normalized}`;
};

const withHtmlAttrs = (
  html: string,
  attrs: ReadonlyArray<[name: string, value: string | null]>,
): string => {
  const start = html.indexOf("<html");
  if (start < 0) return html;
  const end = html.indexOf(">", start);
  if (end < 0) return html;

  const tag = html.slice(start, end + 1);
  const cleaned = attrs.reduce(
    (acc, [name]) => acc.replace(new RegExp(`\\s${name}="[^"]*"`), ""),
    tag,
  );

  const injection = attrs
    .filter(([, value]) => value && value.length > 0)
    .map(([name, value]) => ` ${name}="${value}"`)
    .join("");

  const withAttrs = cleaned.replace("<html", `<html${injection}`);
  return `${html.slice(0, start)}${withAttrs}${html.slice(end + 1)}`;
};

const themeAttrValue = (theme: Theme | null): string | null =>
  !theme || theme === "auto" ? null : theme;

const redirectTo = (location: string, extraHeaders?: HeadersInit): Response =>
  new Response(null, {
    status: 303,
    headers: {
      Location: location,
      ...(extraHeaders ?? {}),
    },
  });

const serveTheme = (request: Request, url: URL): Response => {
  const theme = parseTheme(url.searchParams.get("theme"));
  if (!theme) return new Response("Invalid theme", { status: 400 });

  const referer = request.headers.get("referer");
  const safeLocation = (() => {
    if (!referer) return "/docs/index.html";
    try {
      const ref = new URL(referer);
      if (ref.origin !== url.origin) return "/docs/index.html";
      return `${ref.pathname}${ref.search}${ref.hash}`;
    } catch {
      return "/docs/index.html";
    }
  })();

  const cookie = theme === "auto"
    ? "hsx_theme=; Path=/; Max-Age=0; SameSite=Lax"
    : `hsx_theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;

  return redirectTo(safeLocation, { "Set-Cookie": cookie });
};

const serveStatic = async (request: Request): Promise<Response> => {
  const url = new URL(request.url);

  if (url.pathname === "/") {
    return redirectTo("/docs/index.html");
  }

  if (url.pathname === "/__theme") {
    return serveTheme(request, url);
  }

  const pathname = sanitizePathname(url.pathname);
  const diskPath = `${Deno.cwd()}${pathname}`;
  const filePath = diskPath.endsWith("/") ? `${diskPath}index.html` : diskPath;

  try {
    const file = await Deno.readFile(filePath);
    const headers = new Headers({
      "Content-Type": contentTypeForPath(filePath),
      "Cache-Control": "no-store",
    });

    if (filePath.toLowerCase().endsWith(".html")) {
      const cookieTheme = parseTheme(getCookie(request.headers.get("cookie"), "hsx_theme"));
      const text = new TextDecoder().decode(file);
      return new Response(
        withHtmlAttrs(text, [
          ["data-served", "true"],
          ["data-theme", themeAttrValue(cookieTheme)],
        ]),
        { headers },
      );
    }

    return new Response(file, { headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
};

const port = Number(Deno.env.get("PORT") ?? "8000");

console.log(`Serving hsx-ui docs at http://localhost:${port}/docs/index.html`);
console.log("Theme links: /__theme?theme=light|dark|auto");

Deno.serve({ port }, serveStatic);
