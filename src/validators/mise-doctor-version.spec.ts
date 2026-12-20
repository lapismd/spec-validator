import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dependencyUpdatePath,
  isDependencyUpdate,
} from "./dependency-update.js";
import { classifySpecFirstChanges } from "./spec-first.js";

const registry =
  "--config.@lapismd:registry=https://code.ju.ma/api/packages/lapismd/npm/";
const before = [
  "[tasks.doctor]",
  `run = "pnpm ${registry} dlx @lapismd/release-tools@0.10.4 doctor"`,
  '[tasks."doctor:local"]',
  'run = "pnpm dlx @lapismd/release-tools@0.10.4 doctor --local"',
  "",
].join("\n");
const after = before.replaceAll("0.10.4", "0.11.0");
const options = {
  dependencyUpdates: true,
  rules: [{ pattern: "mise\\.toml$", chapters: ["spec/src/tooling.md"] }],
};

test("spec-first accepts a version-only mise doctor bump with complete evidence", () => {
  const change = { path: "ci/.mise.toml", before, after };
  assert.equal(dependencyUpdatePath(change.path), true);
  assert.equal(classifySpecFirstChanges([change], options).ok, true);
  assert.equal(
    classifySpecFirstChanges([change], { ...options, dependencyUpdates: false })
      .ok,
    false,
  );
});

test("modified doctor arguments, registry, tasks or other setup still require the spec", () => {
  for (const edited of [
    after.replace("doctor --local", "doctor --fix"),
    after.replace("code.ju.ma", "example.invalid"),
    after.replace('[tasks."doctor:local"]', "[tasks.other]"),
    after.replace("pnpm dlx", "pnpm --silent dlx"),
    after.replace("0.11.0 doctor", "0.11.0-rc.1 doctor"),
    after.replace(/\[tasks\.doctor\][\s\S]*?(?=\[tasks\.")/, ""),
    after + 'run = "echo changed"\n',
  ]) {
    assert.equal(
      isDependencyUpdate({ path: "mise.toml", before, after: edited }),
      false,
      edited,
    );
  }
  const embedded = `note = '''\n${before}'''\n`;
  assert.equal(
    isDependencyUpdate({
      path: "mise.toml",
      before: embedded,
      after: embedded.replaceAll("0.10.4", "0.11.0"),
    }),
    false,
  );
});
