import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
test("pure validation supersedes main and PR work but isolates manual runs",()=>{
 const workflow=readFileSync(new URL("../.forgejo/workflows/check.yml",import.meta.url),"utf8");
 assert.match(workflow,/github\.event\.pull_request\.number/);
 assert.match(workflow,/github\.event_name == 'push' && github\.ref/);
 assert.match(workflow,/github\.run_id/);
 assert.match(workflow,/cancel-in-progress: \$\{\{ github\.event_name != 'workflow_dispatch' \}\}/);
 assert.doesNotMatch(workflow,/git-pages|release ci|npm publish/);
 const policy=JSON.parse(readFileSync(new URL("../release-tools.doctor.json",import.meta.url)));
 assert.deepEqual(policy.supersession.workflows,[{workflow:"check.yml",mode:"native"}]);
 const release=readFileSync(new URL("../.forgejo/workflows/release.yml",import.meta.url),"utf8");
 assert.match(release,/cancel-in-progress: false/);
});
