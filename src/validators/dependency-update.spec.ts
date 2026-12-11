import assert from "node:assert/strict";
import { test } from "node:test";
import { isDependencyUpdate } from "./dependency-update.js";

const json = (value: unknown) => JSON.stringify(value);
const npm = (before: unknown, after: unknown) =>
  isDependencyUpdate({
    path: "packages/example/package.json",
    before: json(before),
    after: json(after),
  });

test("npm bumps preserve aliases, workspace routing and unrelated fixed local dependencies", () => {
  for (const [before, after] of [
    ["^1.0.0", "~2.0.0-beta.1"],
    ["npm:@scope/example@^1.0.0", "npm:@scope/example@^1.1.0"],
    ["workspace:^1.0.0", "workspace:^1.1.0"],
  ]) {
    assert(
      npm(
        { dependencies: { example: before, local: "file:./fixed" } },
        { dependencies: { example: after, local: "file:./fixed" } },
      ),
    );
  }
  for (const after of [
    "file:./other",
    "link:../other",
    "npm:other@^1.0.0",
    "<dependency-version>",
    "latest",
  ])
    assert.equal(
      npm(
        { dependencies: { example: "^1.0.0" } },
        { dependencies: { example: after } },
      ),
      false,
    );
});

test("versions in existing overrides change without granting broader override scope", () => {
  assert(
    npm(
      { pnpm: { overrides: { "a>b": "1.0.0" } } },
      { pnpm: { overrides: { "a>b": "1.0.1" } } },
    ),
  );
  assert.equal(
    npm(
      { overrides: { a: "1.0.0" } },
      { overrides: { a: "1.0.1", b: "2.0.0" } },
    ),
    false,
  );
  assert.equal(
    npm(
      { dependencies: { a: "1.0.0" }, exports: "./old.js" },
      { dependencies: { a: "1.0.1" }, exports: "./new.js" },
    ),
    false,
  );
  assert.equal(
    npm(
      { dependencies: { a: "1.0.0" } },
      { dependencies: { a: "1.0.1" }, engines: { node: ">=24" } },
    ),
    false,
  );
});

test("pnpm catalogs and override values are versions while workspace policy stays protected", () => {
  const before =
    "packages:\n  - packages/*\ncatalog:\n  vite: '8.0.0'\ncatalogs:\n  testing:\n    vitest: 4.0.0\noverrides:\n  '@scope/package': ^1.0.0\n";
  for (const after of [
    before.replace("8.0.0", "8.0.1"),
    before.replace("4.0.0", "4.1.0"),
    before.replace("^1.0.0", "^1.0.1"),
  ])
    assert(isDependencyUpdate({ path: "pnpm-workspace.yaml", before, after }));
  for (const after of [
    before.replace("packages/*", "other/*"),
    before + "onlyBuiltDependencies: [new-hook]\n",
    before.replace("8.0.0", "\0<dependency-version>"),
  ])
    assert.equal(
      isDependencyUpdate({ path: "pnpm-workspace.yaml", before, after }),
      false,
    );
});

test("Cargo dependency versions retain package identity, features and paths", () => {
  const before =
    '[package]\nname = "example"\nversion = "1.0.0"\n[dependencies]\nserde = { version = "1.0.0", features = ["derive"] }\n[workspace.dependencies]\nlog = "0.4.0"\n[target.\'cfg(unix)\'.dependencies]\nlibc = "0.2.0"\n[dependencies.other]\nversion = "2.0.0"\n';
  for (const after of [
    before.replace('version = "1.0.0",', 'version = "1.0.1",'),
    before.replace('log = "0.4.0"', 'log = "0.4.1"'),
    before.replace('libc = "0.2.0"', 'libc = "0.2.1"'),
    before.replace('version = "2.0.0"', 'version = "2.0.1"'),
  ])
    assert(
      isDependencyUpdate({ path: "crates/example/Cargo.toml", before, after }),
    );
  for (const after of [
    before.replace('version = "1.0.0"\n', 'version = "1.0.1"\n'),
    before.replace('["derive"]', '["std"]'),
    before.replace('name = "example"', 'name = "other"'),
  ])
    assert.equal(
      isDependencyUpdate({ path: "Cargo.toml", before, after }),
      false,
    );
});

test("Go require updates preserve module, toolchain and replacement policy", () => {
  const before =
    "module example.test/app\n\ngo 1.25\nrequire (\n example.test/lib v1.0.0 // indirect\n)\nrequire example.test/other v0.2.0\n";
  for (const after of [
    before.replace("v1.0.0", "v1.0.1"),
    before.replace("v0.2.0", "v0.3.0"),
  ])
    assert(isDependencyUpdate({ path: "go.mod", before, after }));
  for (const after of [
    before.replace("go 1.25", "go 1.26"),
    before + "replace example.test/lib => ../local\n",
  ])
    assert.equal(isDependencyUpdate({ path: "go.mod", before, after }), false);
});

test("Cargo array tables cannot inherit a dependency exemption", () => {
  const before =
    '[dependencies]\nlog = "0.4.0"\n[[example]]\nname = "demo"\nversion = "1.0.0"\n';
  assert.equal(
    isDependencyUpdate({
      path: "Cargo.toml",
      before,
      after: before.replace('version = "1.0.0"', 'version = "1.0.1"'),
    }),
    false,
  );
});

test("only existing recognized lockfiles refresh without manifest chapter edits", () => {
  for (const path of [
    "pnpm-lock.yaml",
    "nested/Cargo.lock",
    "go.sum",
    "yarn.lock",
    "package-lock.json",
    "uv.lock",
  ])
    assert(isDependencyUpdate({ path, before: "old", after: "new" }));
  for (const change of [
    { path: "src/app.ts", before: "old", after: "new" },
    { path: "pnpm-lock.yaml", after: "new" },
    { path: "pnpm-lock.yaml", before: "old" },
    { path: "package.json", before: "invalid", after: "other" },
  ])
    assert.equal(isDependencyUpdate(change), false);
});
