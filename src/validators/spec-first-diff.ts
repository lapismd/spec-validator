import type { SpecFirstChange } from "./spec-first.js";

function normalizePath(value: string) {
  return value.replaceAll("\\", "/").replace(/^\.\//, "");
}
function parseDiffHeader(line: string): [string, string] | null {
  const source = line.slice("diff --git ".length);
  const match =
    /^(?:"((?:[^"\\]|\\.)*)"|(\S+))\s+(?:"((?:[^"\\]|\\.)*)"|(\S+))$/.exec(
      source,
    );
  if (!match) return null;
  const decode = (quoted: string | undefined, plain: string | undefined) => {
    const value = quoted === undefined ? plain : JSON.parse(`"${quoted}"`);
    return value?.replace(/^[ab]\//, "");
  };
  try {
    const before = decode(match[1], match[2]);
    const after = decode(match[3], match[4]);
    return before && after ? [before, after] : null;
  } catch {
    return null;
  }
}

export function parseUnifiedDiff(source: string): SpecFirstChange[] {
  const changes = new Map<string, SpecFirstChange>();
  let currentPaths: string[] = [];
  let sawHeader = false;
  for (const line of source.split(/\r?\n/)) {
    if (line.startsWith("diff --git ")) {
      const header = parseDiffHeader(line);
      if (!header) throw new Error(`unsupported unified diff header: ${line}`);
      sawHeader = true;
      currentPaths = [...new Set(header.map(normalizePath))];
      for (const currentPath of currentPaths) {
        if (!changes.has(currentPath)) {
          changes.set(currentPath, { path: currentPath, changedLines: [] });
        }
      }
      continue;
    }
    if (
      !currentPaths.length ||
      line.startsWith("+++") ||
      line.startsWith("---")
    ) {
      continue;
    }
    if (line.startsWith("+") || line.startsWith("-")) {
      for (const currentPath of currentPaths) {
        changes.get(currentPath)!.changedLines!.push(line.slice(1));
      }
    }
  }
  if (source.trim() && !sawHeader) {
    throw new Error(
      "non-empty change-set output contained no unified diff headers",
    );
  }
  return [...changes.values()];
}
