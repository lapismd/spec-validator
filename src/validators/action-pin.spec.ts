import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dependencyUpdatePath,
  isDependencyUpdate,
} from "./dependency-update.js";

const old = "741e9d07e73e763ca0a271b93e634322d4463445";
const next = "3a2f70f584c7acc53e8a186a9104cbf3fa343826";
const action = "https://code.ju.ma/lapismd/release-tools/actions/mise-setup";
const workflowPath = ".forgejo/workflows/check.yml";
const step = `      - uses: "${action}@${old}" # pinned setup`;
const workflow = [
  "jobs:",
  "  check:",
  "    steps:",
  step,
  "        with:",
  "          install: true",
  "",
].join("\n");
const update = (path: string, before: string, after: string) =>
  isDependencyUpdate({ path, before, after });

test("version-only action pins in workflows and composite actions use full before/after evidence", () => {
  const composite = [
    "runs:",
    "  using: composite",
    "  steps:",
    "    - name: Install",
    `      uses: ${action}@${old}`,
    "",
  ].join("\n");
  const caller = [
    "jobs:",
    "  reusable:",
    `    uses: owner/ci/.github/workflows/build.yml@${old}`,
    "",
  ].join("\n");
  for (const [path, before] of [
    [workflowPath, workflow],
    [".github/workflows/check.yaml", caller],
    ["actions/mise/action.yml", composite],
  ] as const) {
    assert.equal(dependencyUpdatePath(path), true, path);
    assert.equal(update(path, before, before.replace(old, next)), true, path);
  }
});

test("exempting action pins preserves workflow inputs, origin, action identity and immutability", () => {
  for (const after of [
    workflow.replace(old, next).replace("install: true", "install: false"),
    workflow.replace(old, next).replace("code.ju.ma", "example.org"),
    workflow.replace(old, next).replace("mise-setup", "other"),
    workflow.replace(old, "main"),
    workflow.replace(old, next.slice(0, 8)),
    workflow.replace(old, next).replace("pinned setup", "new comment"),
    workflow.replace(old, next).replace('uses: "', "uses: '"),
  ]) {
    assert.equal(update(workflowPath, workflow, after), false);
  }
  assert.equal(
    update("docs/check.yml", workflow, workflow.replace(old, next)),
    false,
  );
});

test("a uses-looking string in a script or arbitrary YAML value never qualifies", () => {
  const script = [
    "jobs:",
    "  check:",
    "    steps:",
    "      - run: |",
    `          - uses: ${action}@${old}`,
    "",
  ].join("\n");
  const hidden = [
    "jobs:",
    "  check:",
    "    env:",
    `      uses: "${action}@${old}"`,
    "",
  ].join("\n");
  const ambiguous = workflow.replace(
    step,
    step + "\n" + "        uses: other/action@" + old,
  );
  for (const source of [script, hidden, ambiguous]) {
    assert.equal(
      update(workflowPath, source, source.replaceAll(old, next)),
      false,
    );
  }
});
