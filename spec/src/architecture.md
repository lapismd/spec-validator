# Architecture

Validation MUST include a light cancellation-only job for closed PRs and skip
all other jobs for that event. Mise doctor 0.7.0 or later MUST audit this boundary.

Required Forgejo validation MUST supersede older PR/main work while exact-head manual runs remain independent; release and Pages writers MUST stay serialized separately. Mise doctor MUST use release-tools 0.6.4 or later and audit the declared validation supersession policy.

Forgejo validation, Pages, and release preparation use the same immutable
mise setup action revision. The release workflow reads the exact stable CLI
version from the resolved mise `doctor` task and installs it from Forgejo
outside the checkout with lifecycle scripts disabled. Local and CI Doctor
tasks use the same release CLI version.

The public dependency-update classifier MUST remain pure and dependency-free;
VCS adapters supply complete before/after bytes for versioned manifests and
literal mise doctor pins.

Workflow pin classification parses YAML to identify literal action references at workflow job, step, and composite action positions. It uses the parsed scalar range to preserve all other workflow source bytes.

The repository is a pure Node package: pnpm owns dependency installation and repository tasks, TypeScript compiles `src` to the published `dist` output, and Node 22 or newer is the only runtime requirement for contributors and consumers.

Trusted dependency-bot pull requests use the shared PR-author specification
exemption for repository automation. Aggregate commands retain their functional
checks, and ordinary pull requests retain specification validation. Verified npm
publication may notify the shared dependency coordinator; notifications cannot
publish, merge, sign or deploy anything. Existing release gates remain required.

The 0.2.1 patch candidate prepares the merged configured-matrix doctor repair
from `5094d832858cadf22f16956b7939552d59fed72a`. SV-ARCH-006/007 retain the
same Node 22+ artifact allowlist, frozen dependency graph and immutable-tag
trusted-publish gates; release preparation creates no tag or publication.

`release-tools doctor` governs repository configuration: `release-tools.doctor.json`
declares the required checks and the Turbo-cached build, `mise run doctor:local` runs
in CI, and Forgejo Pages publishes the documentation linked from the README.

The development toolchain uses Changesets 3 and markdownlint-cli2 0.24 with
patched KaTeX 0.18.2 for Markdown math parsing. These dependencies stay outside
the published runtime. Mise uses the same pnpm store for installation and later
commands, so local qualification does not depend on a different global store.

## Public surface coverage

| Surface                | Public boundary | Requirement |
| ---------------------- | --------------- | ----------- |
| CLI and registry       | Architecture    | SV-ARCH-001 |
| Tracked-file discovery | Architecture    | SV-ARCH-002 |
| Plugin contract        | Architecture    | SV-ARCH-003 |
| QMD system install     | Architecture    | SV-ARCH-004 |
| Node workspace         | Architecture    | SV-ARCH-005 |
| Public package         | Architecture    | SV-ARCH-006 |
| Trusted publication    | Architecture    | SV-ARCH-007 |
| Counted-line budgets   | Architecture    | SV-ARCH-008 |
| Module isolation       | Architecture    | SV-ARCH-009 |

## SV-ARCH-001 — CLI and registry

**Requirement.** The package MUST expose a `spec-validator` binary, typed configuration helpers, neutral profiles, and a validator registry that runs only the validators enabled by a consumer.

### Acceptance details

- The published npm bin MUST resolve to `dist/cli.js` and start with a Node shebang, and the repository CLI MUST run the same built artifact.
- `defineConfig` MUST compose typed configuration fragments, including definition and reference matchers, exact repository-layout entries, verification multiplicity, mirror link styles, and table acceptance-detail policy; neutral profiles MUST provide reusable defaults without embedding repository policy.
- Disabled validators MUST NOT run during `validate` or `check`; live book serving MUST use the installed runtime adapter for asynchronous commands and source watching.
- The registry MUST accept extra plugin modules that export `name` and `validate`, and package builds MUST remove stale node output before compilation.

## SV-ARCH-002 — Tracked-file discovery

**Requirement.** Validation that inspects repository membership MUST prefer Jujutsu tracked files and MUST fall back to Git, failing closed when neither can list files.

### Acceptance details

- Discovery MUST run `jj --no-pager file list -r @` first; configured document roles MUST restrict requirement definitions without suppressing document/link validation.
- Discovery MUST fall back to `git ls-files` when Jujutsu is unavailable.
- An unreadable working copy MUST produce exit code `2` rather than an empty success.
- Paths MUST be reported with POSIX separators.

## SV-ARCH-003 — Plugin contract

**Requirement.** Every validator MUST receive a shared context with the spec model, tracked files, resolved config, and optional file reads, MUST exclude fenced authoring examples from canonical structures, and MUST return structured diagnostics.

### Acceptance details

- `validate(context)` MUST return an array of diagnostics with `code`, `rule`, `file`, `line`, optional `subject`, and `message`.
- Findings MUST sort by file, line, code, then subject.
- Plugins listed in config MUST load from paths relative to the consumer root.
- A plugin load or validate throw MUST become an internal failure with exit code `2`.

## SV-ARCH-004 — QMD system install

**Requirement.** QMD MUST remain an operator-owned system tool resolved from PATH, and the package MUST NOT declare `@tobilu/qmd` or its native modules as dependencies.

### Acceptance details

- Search and doctor MUST invoke the PATH `qmd` binary per SV-QMD-002 and MUST NOT rely on a repository-local or bundled QMD runtime.
- `@tobilu/qmd` MUST NOT appear in the published dependency or peer-dependency lists.
- Dependency installation MUST resolve through the tracked pnpm lockfile, and any dependency requiring lifecycle scripts MUST be approved explicitly rather than silently.

## SV-ARCH-005 — Node workspace

**Requirement.** Node 22 or newer MUST be the canonical repository runtime, with pnpm owning installation and package scripts owning tasks, tests, and first-party automation.

### Acceptance details

- The root MUST contain one `package.json` and one `pnpm-lock.yaml`, MUST NOT contain `deno.json`, `deno.lock`, or Deno entry points, and MUST validate the built npm surface with `publint`.
- `pnpm install --frozen-lockfile` MUST reproduce every development dependency before validation in CI.
- Cross-repository orchestration MUST use the versioned workspace schema, explicit dependency directions, build freshness checks, and content-addressed invalidation for declared deterministic tasks; active repository tasks and guidance MUST invoke pnpm package scripts rather than Deno, while locked mise MAY use signed Turbo caching only around deterministic package builds without replacing workspace orchestration.
- A runtime-boundary audit MUST fail on residual Deno globals, `jsr:` imports, or retired Deno runtime files in first-party source, scripts, tests, and workspace tooling.

## SV-ARCH-006 — Public package

**Requirement.** The npm artifact MUST be a self-contained public package whose metadata identifies the canonical public source and whose contents match the documented runtime contract.

### Acceptance details

- The manifest MUST declare public npm access and identify `https://code.ju.ma/lapismd/spec-validator` as the canonical public repository, homepage, and issue tracker root.
- The package allowlist MUST contain only built runtime and type output, the optional usage skill, README, changelog, license, and package metadata.
- Runtime and optional peer dependencies MUST use portable semver ranges without local protocols or machine paths.
- The packed binary, Node exports, documentation files, and license MUST resolve without consulting the source checkout.

## SV-ARCH-007 — Release publication

**Requirement.** Stable releases MUST be published to the `code.ju.ma` npm registry from protected Forgejo `main` through the shared `release-tools release ci` job.

Package version: 0.2.5.

### Acceptance details

- Versions MUST change only through the generated Changesets version pull request, merged at its exact head after the required check succeeds.
- The release job MUST run the canonical checks and tests before it versions or publishes, using an exact `@lapismd/release-tools` version of 0.6.0 or later, which attaches each package tarball to its release.
- Publication MUST use short-lived Authorized Integration credentials and record a tag and release for the published version.
- The release job MUST stay skipped while the repository has no Authorized Integration audiences.

## SV-ARCH-008 — Counted-line budgets

**Requirement.** First-party source MUST stay inside counted-line budgets enforced by a first-party Node architecture checker that fails closed when its baseline is missing.

### Acceptance details

- Counted lines MUST be physical lines minus blank and comment-only lines, matching the shared LapisMD metric.
- New production and script files MUST stay at or under 300 counted lines and new tests at or under 500.
- A baselined file MUST NOT grow counted lines without an updated `scripts/architecture-baseline.json` in the same change.
- A recorded budget MUST fail when the current size plus twenty is still below it, and `--write-baseline` MUST be refused when `CI` is true.

## SV-ARCH-009 — Module isolation

**Requirement.** Production source MUST stay isolated from tests and MUST NOT use generic dump filenames.

### Acceptance details

- A production module MUST NOT import a `.test` or `.spec` specifier.
- Files and directories named `utils`, `helpers`, `common`, or `services` MUST be rejected.
- The checker MUST audit `src/`, `scripts/`, `tests/`, and `packages/workspace-tools/src/` while excluding its own fixtures.

## Counted-line ratchet

`src/validators/`, `src/commands/`, `src/platform/`, and `src/presets/` already
own the repository structure, so SV-ARCH-008 and SV-ARCH-009 add a size and
naming ratchet rather than a folder taxonomy. `scripts/check-architecture.ts`
records the current budgets in `scripts/architecture-baseline.json`; a later
change that needs room MUST extract into a named module and lower the budget in
the same change.

The package claims no import-direction layer matrix. The surfaces in each
coverage table are public boundaries, not layers, so the architecture checker
enforces size, naming, and production isolation from tests only.

The versioned JSON report envelope carries optional `degraded` and `warning`
fields so a search that fell back to `rg` stays machine-readable; the fallback
contract itself is normative in
[Search and QMD](./search-and-qmd.md) as SV-QMD-002.

`pnpm check:architecture` runs the gate and `pnpm check` and
`pnpm test:all` own it. The checker is first-party Node automation under
SV-ARCH-005 and stays covered by the `pnpm audit:runtime` boundary audit
in `scripts/check-runtime-boundaries.ts`.

The bounded-document delivery extracts validator defaults, document-role classification and JJ diff parsing into owned modules before recording the updated counted-line baseline. New modules remain inside the 300-line budget.

Release qualification installs mdBook 0.5.2 before canonical checks and the actual nested-book regression. The failed v0.1.1 package gate exposed an absent CI binary, not a passing substitute; v0.1.2 retains that regression and qualifies the explicit prerequisite. The 0.2.0 gate runs entirely on Node: pnpm installs from the frozen lockfile and the canonical checks, tests, and publint run without a Deno toolchain.

The verified release tarball lives under `.release/`; artifact upload explicitly includes hidden files while restricting its path to that one tarball pattern. The v0.1.2 gate passed all tests but artifact upload excluded the hidden directory; v0.1.3 preserves the failed tag and the exact validated artifact boundary.

Configured doctor discovery is extracted into the bounded `doctor-files` command
module. The original doctor module's counted-line budget decreases; the public
Node CLI/build/runtime contract remains unchanged.

## SV-ARCH-010 — Shared dependency completion

**Requirement.** The repository MUST use the reviewed immutable coordinator callback only for
its successful existing Check workflow while preserving the tag/OIDC publisher.

### Acceptance details

- The callback MUST pass only the existing explicit App secret and matching implementation/policy pins, with read-only source permissions and no candidate checkout, cache, artifact or self-trigger.
- The existing verified npm notifier MUST remain after provenance acceptance; this adoption MUST NOT create a version job, release tag or publication.
- The root and private workspace tool currently consume no Lapis npm dependency; a normal functional test MUST fail if that no-update shape changes, requiring source-owned intake qualification before a dependency writer is admitted.
- Activation MAY follow source merge and successful checks under standing operator approval; ordinary reconciliation MUST report an honest no-op while no eligible dependency exists, without manufacturing release intent.

## Shared specification task

The repository invokes the pinned Dependency Automation mise task with
`--local` to exercise its own built CLI. This keeps architecture and test
lanes in the aggregate check for trusted automation and ordinary changes.
