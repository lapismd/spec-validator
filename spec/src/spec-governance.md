# Specification governance

Specification changes precede or accompany protected implementation. Updating an unrelated chapter does not satisfy a mapped change.

The 0.2.1 patch preparation records the existing configured-matrix doctor fix
and current-version artifact evidence under SV-DOC-004 and SV-ARCH-006/007.
The mapped canonical owners and exact-range release gates remain unchanged.

`release-tools doctor` governs repository configuration: `release-tools.doctor.json`
declares the required checks and the Turbo-cached build, `mise run doctor:local` runs
in CI, and Forgejo Pages publishes the documentation linked from the README.

## Public surface coverage

| Surface             | Public boundary | Requirement |
| ------------------- | --------------- | ----------- |
| Verification matrix | Governance      | SV-GOV-002  |
| Diagnostic contract | Governance      | SV-GOV-003  |
| Spec-first gate     | Governance      | SV-GOV-004  |
| Generated artifacts | Governance      | SV-GOV-005  |
| Agent authority     | Governance      | SV-GOV-006  |
| Sibling resolution  | Governance      | SV-GOV-007  |

## Change map

| Protected area                                            | Owning canonical chapter |
| --------------------------------------------------------- | ------------------------ |
| CLI entry, argv, reporter, and color                      | `cli.md`                 |
| Config schema, loader, and neutral profiles               | `configuration.md`       |
| Built-in validators and plugin loading                    | `validators.md`          |
| Spec model, tracked-file discovery, and book lifecycle    | `architecture.md`        |
| Doctor, init, and `--fix`                                 | `doctor-and-init.md`     |
| QMD search and index wrappers                             | `search-and-qmd.md`      |
| Skill payload and install command                         | `skill-and-agents.md`    |
| Specification chapters, book, QMD config, and agent guide | `spec-governance.md`     |
| Package manifests and build scripts                       | `architecture.md`        |
| Counted-line architecture checker and baseline            | `architecture.md`        |
| Workspace declaration and cross-repository tooling        | `workspace-tools.md`     |

## SV-GOV-002 — Verification matrix

**Requirement.** Every requirement ID MUST appear in exactly one verification row with an allowed status and source or test evidence.

### Acceptance details

- Allowed statuses MUST be `Implemented`, `In progress`, or `Partial`.
- A missing, duplicate, or orphan row MUST fail validation.
- Empty evidence MUST fail validation.
- The verification chapter MUST remain indexed by `SUMMARY.md`.

## SV-GOV-003 — Diagnostic contract

**Requirement.** Every validation finding MUST include a stable error code, governing requirement ID, path, line, optional subject, and actionable message, and findings MUST sort deterministically.

### Acceptance details

- Exit code `1` MUST mean findings and exit code `2` MUST mean internal or VCS failure.
- A successful validate run MUST report validator, chapter, and requirement counts.
- Consumer `ruleIds` MUST supply the governing IDs written into diagnostics.
- Internal failures MUST use code `SPEC-INTERNAL`.

## SV-GOV-004 — Spec-first classification

**Requirement.** A protected source, config, CLI, doctor, init, skill, or package-script change MUST include every mapped canonical chapter in the same local or CI diff, and the gate MUST fail closed when the change set cannot be determined.

Consumers MAY enable `specFirst.dependencyUpdates` to exempt existing dependency
version changes and lockfile refreshes from chapter-edit requirements for every
author and event. The exemption MUST use complete before/after file evidence,
preserve dependency names and non-version manifest fields, and retain mapped
requirements for implementation, scripts, public APIs and other configuration.
It MUST NOT skip validation, configured functional lanes, audits or release gates.
The opt-in classifies a stable version change in a literal release-tools doctor
command in mise as dependency-only when the rest of the file is byte-identical.
It also classifies an existing literal 40-hex commit pin update for the same
action or reusable workflow in Forgejo or GitHub workflows and composite
actions when all remaining bytes match. Both revisions MUST parse as YAML and
place the pin in an executable `uses` field. The hosted workflow test checks
that shared action pins agree and the release CLI and Doctor use the same version.

### Acceptance details

- Local runs MUST inspect the current Jujutsu change, or Git when Jujutsu is absent.
- CI MAY select explicit ranges; JJ repositories MUST use JJ and audit all parents, while opt-in topic patterns and validated fresh unchanged-contract confirmations MUST cover every mapped owner.
- Tests, generated output, and ordinary fixtures MUST NOT satisfy or spuriously trigger the gate.
- Unmapped protected paths MUST fail rather than pass silently.

## SV-GOV-005 — Generated artifacts

**Requirement.** Generated mdBook output, QMD databases, and workspace task-cache state MUST remain untracked, and the ignore rules MUST stay committed.

### Acceptance details

- `.gitignore` MUST contain `spec/book/` and, when QMD is enabled, `.qmd/index.sqlite*`, and staged navigation MUST ignore `spec/.generated/`.
- Tracked files under `spec/book/` MUST fail the book validator.
- Doctor `--fix` MAY append missing ignore lines and MUST NOT invent requirement IDs.
- The rendered book's source link MUST name the Forgejo repository.

## SV-GOV-006 — Agent authority

**Requirement.** Tracked `AGENTS.md` MUST state the authority order, spec-first workflow, QMD discovery rule, and a standing Jujutsu commit after each verified slice.

### Acceptance details

- The guide MUST tell agents to update the owning chapter before protected implementation.
- The guide MUST treat QMD hits as a cache and require opening the returned `spec/src` file.
- The guide MUST require `pnpm spec:check` and `pnpm build:node` before a verified commit.
- README and skill text MUST NOT replace this guide as the implementation contract.

## SV-GOV-007 — Published dependency policy

**Requirement.** Tracked `AGENTS.md` MUST require published LapisMD package dependencies to resolve through registry ranges without vendored or checkout-specific dependency paths.

### Acceptance details

- Publishable manifests must contain portable ranges without machine-specific paths.
- Agents MUST NOT vendor dependency source, mutate dependency `node_modules`, or add checkout-specific dependency paths.
- Dependency source fixes MUST be made in the owning repository and consumed through a released package version.

## Shared specification task

Forgejo invokes the shared task from an immutable Dependency Automation
revision. The task retains the exact revision arguments and exercises the
repository-built CLI.
