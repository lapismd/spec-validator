import { toPosix } from "../model.js";
import {
  existsSync,
  path,
  readFileSync,
  spawnSync,
} from "../platform/current.js";
import type { SpecFirstChange } from "./spec-first.js";
import { parseUnifiedDiff } from "./spec-first-diff.js";
export { parseUnifiedDiff } from "./spec-first-diff.js";
import { withDependencyContent } from "./dependency-vcs-content.js";

function run(command: string, args: string[], cwd: string): string {
  const result = spawnSync(command, args, {
    cwd,
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed: ${
        result.stderr.trim() || result.stdout.trim() || `exit ${result.status}`
      }`,
    );
  }
  return result.stdout;
}

export function changesFromVcs(
  options: {
    base?: string;
    head?: string;
    files?: string[];
    dependencyUpdates?: boolean;
  },
  repoRoot: string,
  execute = run,
): SpecFirstChange[] {
  if (options.files?.length)
    return options.files.map((file) => ({ path: toPosix(file) }));
  if (existsSync(path.join(repoRoot, ".jj"))) {
    const head = options.head ?? "@";
    const parents = options.base
      ? [options.base]
      : execute(
          "jj",
          [
            "--no-pager",
            "log",
            "-r",
            `${head}-`,
            "--no-graph",
            "-T",
            'commit_id ++ "\\n"',
          ],
          repoRoot,
        )
          .trim()
          .split("\n")
          .filter(Boolean);
    if (!parents.length)
      throw new Error("selected Jujutsu revision has no parent");
    return parents.flatMap((base) =>
      withDependencyContent(
        parseUnifiedDiff(
          execute(
            "jj",
            [
              "--no-pager",
              "--color=never",
              "diff",
              "--git",
              "--from",
              base,
              "--to",
              head,
            ],
            repoRoot,
          ),
        ),
        options.dependencyUpdates ?? false,
        (file) =>
          execute(
            "jj",
            ["--no-pager", "file", "show", "-r", base, file],
            repoRoot,
          ),
        (file) =>
          execute(
            "jj",
            ["--no-pager", "file", "show", "-r", head, file],
            repoRoot,
          ),
      ),
    );
  }
  if (options.base || existsSync(path.join(repoRoot, ".git")))
    return withDependencyContent(
      parseUnifiedDiff(
        execute(
          "git",
          [
            "diff",
            "--no-ext-diff",
            "--unified=0",
            options.base ?? "HEAD",
            ...(options.base ? [options.head ?? "HEAD"] : []),
            "--",
          ],
          repoRoot,
        ),
      ),
      options.dependencyUpdates ?? false,
      (file) =>
        execute("git", ["show", `${options.base ?? "HEAD"}:${file}`], repoRoot),
      (file) =>
        options.base
          ? execute(
              "git",
              ["show", `${options.head ?? "HEAD"}:${file}`],
              repoRoot,
            )
          : readFileSync(path.join(repoRoot, file), "utf8"),
    );
  throw new Error(
    "neither .jj nor .git is available; pass explicit --file paths",
  );
}
