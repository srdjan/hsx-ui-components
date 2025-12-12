type Finding = {
  file: string;
  line: number;
  message: string;
};

const walkFiles = async (
  root: string,
  predicate: (path: string) => boolean,
): Promise<string[]> => {
  const results: string[] = [];

  const walk = async (dir: string): Promise<void> => {
    for await (const entry of Deno.readDir(dir)) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory) {
        await walk(path);
        continue;
      }
      if (entry.isFile && predicate(path)) results.push(path);
    }
  };

  await walk(root);
  return results.sort();
};

const scanHtmlForRuntimeJs = (file: string, contents: string): Finding[] => {
  const findings: Finding[] = [];
  const lines = contents.split(/\r?\n/);

  const checks: Array<{ re: RegExp; message: string }> = [
    { re: /<script\b/i, message: "Disallowed <script> tag" },
    {
      re: /<[a-z][^>]*\bon[a-z]+\s*=/i,
      message: "Disallowed inline event handler (on*)",
    },
    {
      re: /<[a-z][^>]*\b(?:href|src)\s*=\s*["']\s*javascript:/i,
      message: "Disallowed javascript: URL",
    },
  ];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    for (const check of checks) {
      if (!check.re.test(line)) continue;
      findings.push({ file, line: i + 1, message: check.message });
      break;
    }
  }

  return findings;
};

const main = async (): Promise<number> => {
  const roots = ["docs", "examples"];
  const htmlFiles = (
    await Promise.all(
      roots.map((root) =>
        walkFiles(root, (path) => path.toLowerCase().endsWith(".html")).catch(() => []),
      ),
    )
  ).flat();

  const findings: Finding[] = [];
  for (const file of htmlFiles) {
    const contents = await Deno.readTextFile(file);
    findings.push(...scanHtmlForRuntimeJs(file, contents));
  }

  if (findings.length === 0) {
    console.log("OK: no runtime JS patterns found in docs/ and examples/ HTML.");
    return 0;
  }

  console.error("FAIL: runtime JS patterns found:");
  for (const finding of findings) {
    console.error(`- ${finding.file}:${finding.line} ${finding.message}`);
  }
  return 1;
};

if (import.meta.main) {
  Deno.exit(await main());
}
