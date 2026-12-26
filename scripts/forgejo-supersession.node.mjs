import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
test("pure validation supersedes main and PR work but isolates manual runs", () => {
  const workflow = readFileSync(
    new URL("../.forgejo/workflows/check.yml", import.meta.url),
    "utf8",
  );
  assert.match(workflow, /github\.event\.pull_request\.number/);
  assert.match(workflow, /github\.event_name == 'push' && github\.ref/);
  assert.match(workflow, /github\.run_id/);
  assert.match(
    workflow,
    /cancel-in-progress: \$\{\{ github\.event_name != 'workflow_dispatch' \}\}/,
  );
  assert.doesNotMatch(workflow, /git-pages|release ci|npm publish/);
  const policy = JSON.parse(
    readFileSync(new URL("../release-tools.doctor.json", import.meta.url)),
  );
  assert.deepEqual(policy.supersession.workflows, [
    { workflow: "check.yml", mode: "native" },
  ]);
  const release = readFileSync(
    new URL("../.forgejo/workflows/release.yml", import.meta.url),
    "utf8",
  );
  assert.match(release, /cancel-in-progress: false/);
});

test("Forgejo validation, Pages and publication use one Release Tools source", () => {
  const read = (file) =>
    readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  const workflows = ["check.yml", "pages.yml", "release.yml"];
  const pins = workflows.map((file) => {
    const action = read(`.forgejo/workflows/${file}`).match(
      /lapismd\/release-tools\/actions\/mise-setup@([a-f0-9]{40})\b/,
    );
    assert.ok(action, file);
    return action[1];
  });
  assert.equal(new Set(pins).size, 1);
  const versions = (contents) =>
    [...contents.matchAll(/@lapismd\/release-tools@(\d+\.\d+\.\d+)/g)].map(
      (match) => match[1],
    );
  const releaseWorkflow = read(".forgejo/workflows/release.yml");
  assert.match(
    releaseWorkflow,
    /mise tasks info doctor --json \| mise exec -- node scripts\/release-tools-version\.mjs/,
  );
  assert.match(releaseWorkflow, /"@lapismd\/release-tools@\$version"/);
  assert.match(releaseWorkflow, /--no-save --ignore-scripts/);
  assert.match(
    releaseWorkflow,
    /--@lapismd:registry=https:\/\/code\.ju\.ma\/api\/packages\/lapismd\/npm\//,
  );
  const task = execFileSync("mise", ["tasks", "info", "doctor", "--json"], {
    encoding: "utf8",
  });
  const resolver = fileURLToPath(
    new URL("release-tools-version.mjs", import.meta.url),
  );
  const release = execFileSync(process.execPath, [resolver], {
    input: task,
    encoding: "utf8",
  }).trim();
  assert.match(release, /^\d+\.\d+\.\d+$/);
  assert.deepEqual(versions(read("mise.toml")), [release, release]);
  assert.throws(
    () =>
      execFileSync(process.execPath, [resolver], {
        input: task.replace(
          "code.ju.ma/api/packages/lapismd/npm/",
          "example.com/npm/",
        ),
        stdio: ["pipe", "pipe", "pipe"],
      }),
    /Expected the stable Forgejo Release Tools Doctor pin/,
  );
});
