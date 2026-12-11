import assert from "node:assert/strict";
import { test } from "node:test";
import { classifySpecFirstChanges } from "./spec-first.js";

const manifest = {
  name: "example",
  scripts: { test: "node --test" },
  devDependencies: { turbo: "2.11.13" },
};
const options = {
  dependencyUpdates: true,
  rules: [
    {
      pattern: "package\\.json$|pnpm-lock\\.yaml$",
      chapters: ["spec/src/tooling.md"],
    },
  ],
};

test("dependency bumps do not require canonical edits on either PRs or main", () => {
  const after = structuredClone(manifest);
  after.devDependencies.turbo = "2.11.14";
  const result = classifySpecFirstChanges(
    [
      {
        path: "package.json",
        before: JSON.stringify(manifest),
        after: JSON.stringify(after),
      },
      { path: "pnpm-lock.yaml", before: "old lock", after: "new lock" },
    ],
    options,
  );
  assert.equal(result.ok, true);
  assert.deepEqual(result.requiredChapters, []);
});

test("dependency bumps cannot exempt script changes or a mixed implementation change", () => {
  const after = structuredClone(manifest);
  after.devDependencies.turbo = "2.11.14";
  after.scripts.test = "echo skipped";
  assert.equal(
    classifySpecFirstChanges(
      [
        {
          path: "package.json",
          before: JSON.stringify(manifest),
          after: JSON.stringify(after),
        },
      ],
      options,
    ).ok,
    false,
  );
  const dependency = structuredClone(manifest);
  dependency.devDependencies.turbo = "2.11.14";
  const result = classifySpecFirstChanges(
    [
      {
        path: "package.json",
        before: JSON.stringify(manifest),
        after: JSON.stringify(dependency),
      },
      { path: "src/feature.ts" },
    ],
    {
      ...options,
      rules: [
        ...options.rules,
        { pattern: "^src/", chapters: ["spec/src/feature.md"] },
      ],
    },
  );
  assert.equal(result.ok, false);
  assert.deepEqual(result.requiredChapters, ["spec/src/feature.md"]);
});

test("missing file evidence and dependency additions retain ordinary spec requirements", () => {
  assert.equal(classifySpecFirstChanges(["package.json"], options).ok, false);
  assert.equal(
    classifySpecFirstChanges(
      [
        {
          path: "package.json",
          before: JSON.stringify(manifest),
          after: JSON.stringify({
            ...manifest,
            dependencies: { newPackage: "1.0.0" },
          }),
        },
      ],
      options,
    ).ok,
    false,
  );
});

test("every merge parent must prove a dependency-only edit", () => {
  const after = structuredClone(manifest);
  after.devDependencies.turbo = "2.11.14";
  const other = structuredClone(manifest);
  other.scripts.test = "node different-test.mjs";
  const result = classifySpecFirstChanges(
    [
      {
        path: "package.json",
        before: JSON.stringify(manifest),
        after: JSON.stringify(after),
      },
      {
        path: "package.json",
        before: JSON.stringify(other),
        after: JSON.stringify(after),
      },
    ],
    options,
  );
  assert.equal(result.ok, false);
});
