import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("public package metadata names the canonical source and artifact files", () => {
  const manifest = JSON.parse(readFileSync("package.json", "utf8")) as {
    private?: boolean;
    repository?: { url?: string };
    homepage?: string;
    bugs?: { url?: string };
    publishConfig?: { access?: string; registry?: string };
    files?: string[];
    engines?: Record<string, string>;
    exports?: Record<string, unknown>;
    peerDependencies?: Record<string, string>;
    dependencies?: Record<string, string>;
  };

  assert.notEqual(manifest.private, true);
  assert.deepEqual(manifest.publishConfig, {
    access: "public",
    registry: "https://code.ju.ma/api/packages/lapismd/npm/",
  });
  assert.equal(
    manifest.repository?.url,
    "git+https://code.ju.ma/lapismd/spec-validator.git",
  );
  assert.equal(manifest.homepage, "https://code.ju.ma/lapismd/spec-validator");
  assert.equal(
    manifest.bugs?.url,
    "https://code.ju.ma/lapismd/spec-validator/issues",
  );
  assert.deepEqual(manifest.files, [
    "dist/**/*",
    "skill/**/*",
    "README.md",
    "CHANGELOG.md",
    "LICENSE",
  ]);
});

test("the package stays pure Node without QMD or Deno runtime declarations", () => {
  const manifest = JSON.parse(readFileSync("package.json", "utf8")) as {
    engines?: Record<string, string>;
    exports?: Record<string, Record<string, string>>;
    peerDependencies?: Record<string, string>;
    dependencies?: Record<string, string>;
    scripts?: Record<string, string>;
  };

  assert.deepEqual(manifest.engines, { node: ">=22" });
  const conditions = Object.values(manifest.exports?.["."] ?? {});
  assert.ok(!conditions.some((target) => target.includes("deno")));
  assert.equal(manifest.peerDependencies, undefined);
  assert.equal(manifest.dependencies?.["@tobilu/qmd"], undefined);
  for (const [name, script] of Object.entries(manifest.scripts ?? {})) {
    assert.doesNotMatch(script, /\bdeno\b/u, `script ${name} mentions deno`);
  }
});

test("releases publish from protected main through the shared release job", () => {
  const workflow = readFileSync(".forgejo/workflows/release.yml", "utf8");

  assert.match(workflow, /if: github\.ref == 'refs\/heads\/main'/);
  assert.match(workflow, /mise run check\n\s+mise run test/);
  assert.match(workflow, /@lapismd\/release-tools@\d+\.\d+\.\d+\n/);
  assert.match(workflow, /release ci/);
  assert.match(workflow, /--checks 'Check \/ check \(pull_request\)'/);
  assert.match(workflow, /--publish-checks 'Check \/ check \(push\)'/);
  assert.doesNotMatch(workflow, /secrets\./);
});
