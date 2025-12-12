type Finding = {
  file: string;
  line: number;
  match: string;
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

const scanText = (file: string, contents: string): Finding[] => {
  const lines = contents.split(/\r?\n/);

  const patterns: RegExp[] = [
    /<[a-z][^>]*\shsx-ui(\s|>)/i,
    /<[a-z][^>]*\shsx-layout(\s|>)/i,
    /<[a-z][^>]*\shsx-topbar(\s|>)/i,
    /<[a-z][^>]*\shsx-sidebar(\s|>)/i,
    /\[hsx-(ui|layout|topbar|sidebar)\b/i,
    /\.hsx-[a-z0-9_-]+/i,
  ];

  const findings: Finding[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    for (const re of patterns) {
      const m = line.match(re);
      if (!m) continue;
      findings.push({ file, line: i + 1, match: m[0] ?? re.source });
      break;
    }
  }
  return findings;
};

const main = async (): Promise<number> => {
  const roots = ["docs", "examples"];
  const files = (
    await Promise.all(
      roots.map((root) =>
        walkFiles(root, (path) => /\.html$/i.test(path)).catch(() => []),
      ),
    )
  ).flat();

  const findings: Finding[] = [];
  for (const file of files) {
    const contents = await Deno.readTextFile(file);
    findings.push(...scanText(file, contents));
  }

  if (findings.length === 0) {
    console.log("OK: no legacy hsx-* aliases found in docs/ and examples/.");
    return 0;
  }

  console.error("FAIL: legacy hsx-* aliases still present:");
  for (const finding of findings) {
    console.error(`- ${finding.file}:${finding.line} ${finding.match}`);
  }
  return 1;
};

if (import.meta.main) {
  Deno.exit(await main());
}
