import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { changesFromVcs } from "./spec-first-vcs.js";
import { classifySpecFirstChanges } from "./spec-first.js";

for (const vcs of ["git", "jj"])
  test(`${vcs} explicit CI ranges load both manifest revisions before exempting a bump`, (t) => {
    const root = mkdtempSync(join(tmpdir(), "dependency-vcs-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, vcs === "jj" ? ".jj" : ".git"));
    const calls: string[][] = [];
    const changes = changesFromVcs(
      { base: "before", head: "after", dependencyUpdates: true },
      root,
      (command, args) => {
        assert.equal(command, vcs);
        calls.push(args);
        if (args.includes("diff"))
          return 'diff --git a/package.json b/package.json\n-{"dependencies":{"example":"1.0.0"}}\n+{"dependencies":{"example":"1.0.1"}}\n';
        const previous = args.some(
          (arg) => arg === "before" || arg === "before:package.json",
        );
        return JSON.stringify({
          dependencies: { example: previous ? "1.0.0" : "1.0.1" },
        });
      },
    );
    assert.equal(calls.length, 3);
    assert.equal(changes[0]?.before, '{"dependencies":{"example":"1.0.0"}}');
    assert.equal(changes[0]?.after, '{"dependencies":{"example":"1.0.1"}}');
    assert.equal(
      classifySpecFirstChanges(changes, {
        dependencyUpdates: true,
        protected: ["package\\.json$"],
        mode: "any",
      }).ok,
      true,
    );
  });

test("unreadable or absent revision content retains the mapped requirement", (t) => {
  const root = mkdtempSync(join(tmpdir(), "dependency-vcs-missing-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, ".git"));
  const changes = changesFromVcs(
    { base: "before", head: "after", dependencyUpdates: true },
    root,
    (_command, args) => {
      if (args.includes("diff"))
        return "diff --git a/package.json b/package.json\n+{}\n";
      throw Error("file not in selected revision");
    },
  );
  assert.equal(
    classifySpecFirstChanges(changes, {
      dependencyUpdates: true,
      protected: ["package\\.json$"],
      mode: "any",
    }).ok,
    false,
  );
});
