import { dependencyVersion } from "./dependency-version.js";

function versionValue(source: string): string {
  const match = /^(\s*)(["']?)(.*?)(\2)(\s*(?:#.*)?)$/.exec(source);
  if (!match) return source;
  const value = dependencyVersion(match[3]);
  return value ? `${match[1]}${value}${match[5]}` : source;
}

/** Unknown YAML constructs stay byte-significant instead of being guessed. */
export function workspaceVersions(source: string): string {
  const stack: { indent: number; key: string }[] = [];
  return source
    .split(/\r?\n/)
    .map((line) => {
      const entry = /^( *)("[^"\n]+"|'[^'\n]+'|[^:'"\n]+):(?: +(.*))?$/.exec(
        line,
      );
      if (!entry) return line;
      const indent = entry[1]!.length;
      while (stack.length && stack.at(-1)!.indent >= indent) stack.pop();
      const key = entry[2]!.replace(/^["']|["']$/g, "").trim();
      const parents = stack.map((item) => item.key);
      if (entry[3] === undefined || !entry[3].trim()) {
        stack.push({ indent, key });
        return line;
      }
      const dependency =
        (parents.length === 1 &&
          ["catalog", "overrides"].includes(parents[0]!)) ||
        (parents.length === 2 && parents[0] === "catalogs");
      return dependency
        ? line.slice(0, line.length - entry[3].length) + versionValue(entry[3])
        : line;
    })
    .join("\n");
}

function inlineVersions(source: string): string {
  let quote = "",
    escaped = false,
    braces = 0,
    brackets = 0;
  let result = "";
  for (let i = 0; i < source.length; i++) {
    const character = source[i]!;
    if (quote) {
      result += character;
      if (escaped) escaped = false;
      else if (character === "\\" && quote === '"') escaped = true;
      else if (character === quote) quote = "";
      continue;
    }
    if (character === '"' || character === "'") quote = character;
    if (character === "{") braces++;
    if (character === "}") braces--;
    if (character === "[") brackets++;
    if (character === "]") brackets--;
    if (braces === 1 && brackets === 0) {
      const field = /^(version|rev)(\s*=\s*)(["'])([^"']+)\3/.exec(
        source.slice(i),
      );
      if (field && /[{,]\s*$/.test(result)) {
        const value =
          field[1] === "rev"
            ? /^[a-f0-9]{40,64}$/.test(field[4]!)
              ? "\0<dependency-revision>"
              : null
            : dependencyVersion(field[4]);
        if (value) {
          result += `${field[1]}${field[2]}${field[3]}${value}${field[3]}`;
          i += field[0].length - 1;
          continue;
        }
      }
    }
    result += character;
  }
  return result;
}

export function cargoVersions(source: string): string {
  let table = "";
  return source
    .split(/\r?\n/)
    .map((line) => {
      if (/^\s*\[\[/.test(line)) table = "";
      const header = /^\s*\[([^\[\]]+)\]\s*(?:#.*)?$/.exec(line);
      if (header) {
        table = header[1]!;
        return line;
      }
      const dependency =
        /^(?:(?:workspace|target\..+)\.)?(?:dependencies|dev-dependencies|build-dependencies)(?:\..+)?$/.test(
          table,
        );
      if (!dependency) return line;
      const assignment = /^(\s*[^=]+?\s*=\s*)(.*)$/.exec(line);
      if (!assignment) return line;
      const group =
        /(?:^|\.)(?:dependencies|dev-dependencies|build-dependencies)$/.test(
          table,
        );
      if (group)
        return (
          assignment[1] +
          (assignment[2]!.trimStart().startsWith("{")
            ? inlineVersions(assignment[2]!)
            : versionValue(assignment[2]!))
        );
      return /^\s*version\s*=/.test(line)
        ? assignment[1] + versionValue(assignment[2]!)
        : line;
    })
    .join("\n");
}

export function goVersions(source: string): string {
  let requireBlock = false;
  return source
    .split(/\r?\n/)
    .map((line) => {
      if (/^\s*require\s*\(\s*$/.test(line)) {
        requireBlock = true;
        return line;
      }
      if (/^\s*\)/.test(line)) {
        requireBlock = false;
        return line;
      }
      const entry =
        /^(\s*(?:require\s+)?\S+\s+)(v\d[^\s]*)(\s*(?:\/\/.*)?)$/.exec(line);
      return entry &&
        (requireBlock || /^\s*require\s/.test(line)) &&
        dependencyVersion(entry[2])
        ? `${entry[1]}<dependency-version>${entry[3]}`
        : line;
    })
    .join("\n");
}
