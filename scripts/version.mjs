// Version the package and record the release in its owning specification chapter,
// so the version pull request satisfies the specification-first gate.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const chapter = "spec/src/architecture.md";
const marker = /^Package version: \d+\.\d+\.\d+\.$/m;

execFileSync("pnpm", ["exec", "changeset", "version"], { stdio: "inherit" });
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const source = readFileSync(chapter, "utf8");
if (!marker.test(source)) throw new Error("Missing package version line");
writeFileSync(
  chapter,
  source.replace(marker, `Package version: ${version}.`),
);
