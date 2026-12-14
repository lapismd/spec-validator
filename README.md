# @lapismd/spec-validator

[![Check](https://code.ju.ma/lapismd/spec-validator/badges/workflows/check.yml/badge.svg?branch=main)](https://code.ju.ma/lapismd/spec-validator/actions?workflow=check.yml)
[![Specification](https://img.shields.io/badge/spec-live-blue)](https://lapismd.pages.retin.eu/spec-validator/)

`@lapismd/spec-validator` is a configurable CLI and TypeScript library for
repositories that treat Markdown specifications as a governed, testable
contract. It keeps canonical specification chapters, verification evidence,
generated mdBook documentation, and implementation changes in sync.

The package provides reusable validators for:

- requirement headings or tables and acceptance details;
- verification matrices and requirement coverage;
- mdBook structure, summaries, and generated-output hygiene;
- specification-first changes based on Jujutsu or Git diffs;
- package manifests, public surfaces, repository layouts, and package docs;
- Storybook catalog entries and documentation mirrors; and
- optional QMD indexing and specification search.

The validator owns these reusable mechanisms. Each consuming repository keeps
control of its paths, requirement IDs, statuses, enabled checks, diagnostic
mappings, Storybook conventions, and additional validation lanes.

## Requirements

- Node.js 22 or newer
- pnpm for repository development
- mdBook when the `build`, `serve`, or aggregate `check` commands are enabled

QMD support is optional and only required for `search` and `index`. The wrapper
resolves the system `qmd` binary from PATH.

## Install and initialize

Install the npm artifact and use its package-manager binary or typed library
exports:

```bash
npm install --save-dev @lapismd/spec-validator
npx spec-validator init --profile heading
npx spec-validator check
```

```ts
import { defineConfig, headingRequirements } from "@lapismd/spec-validator";
```

Use `--profile table` for a table-based requirement specification. Without an
explicit profile, `init` detects the current specification shape. It scaffolds
missing configuration, mdBook files, package scripts, and the generated-book
ignore rule without replacing unrelated files.

Configuration is loaded from the first matching root file:
`spec-validator.config.ts`, `spec-validator.config.mjs`, or
`spec-validator.config.json`.

## Configuration

TypeScript and JavaScript configurations can compose neutral profiles with
repository-owned policy:

```ts
import {
  defineConfig,
  headingRequirements,
  singleIdVerification,
} from "@lapismd/spec-validator";

export default defineConfig(headingRequirements(), {
  name: "my-package",
  idPattern: /^APP-[A-Z]+-\d{3}$/,
  ruleIds: {
    summary: "APP-GOV-001",
    governance: "APP-GOV-001",
    verification: "APP-GOV-002",
    book: "APP-GOV-003",
    bookIgnore: "APP-GOV-003",
    internal: "APP-GOV-001",
  },
  validators: {
    summary: true,
    governance: true,
    verification: singleIdVerification(),
    book: true,
  },
});
```

Built-in validators are disabled unless a config or profile enables them. Run
`spec-validator list` to inspect the resolved validator set.

## CLI commands

| Command    | Purpose                                                        |
| ---------- | -------------------------------------------------------------- |
| `validate` | Run the enabled specification validators                       |
| `check`    | Run validation, configured lanes, mdBook build, and spec-first |
| `build`    | Build the mdBook                                               |
| `serve`    | Serve the mdBook locally                                       |
| `first`    | Check protected changes for matching specification updates     |
| `search`   | Search the configured QMD specification collection             |
| `index`    | Refresh the QMD specification collection                       |
| `list`     | List enabled built-in validators and plugins                   |
| `init`     | Scaffold configuration, scripts, and optional agent skill      |
| `doctor`   | Verify configuration and repository wiring; optionally fix it  |
| `skill`    | Install the global Agents usage skill with `skill install`     |

Examples:

```bash
spec-validator validate --only governance,verification
spec-validator first --base main --head @
spec-validator doctor --fix --skill
spec-validator search -- "SV-GOV-001"
```

Pretty color output is used on a TTY. Pass `--json` for versioned,
machine-readable output, `--no-color` to disable ANSI, or `--color=always` when
piping human-readable output.

## Optional QMD support

`search` and `index` use the system-installed `qmd` binary resolved from PATH.
Install it once per machine:

```bash
npm install -g --allow-scripts=better-sqlite3,node-llama-cpp @tobilu/qmd@2.5.3
```

Repair native-module ABI mismatches with `npm rebuild -g better-sqlite3` and
verify with `spec-validator doctor`. When QMD is unavailable, `search` degrades
to an executed `rg` fallback and exits 0 with a repair warning. QMD is a
discovery cache; canonical Markdown remains the authority.

## Library API

The package exports `defineConfig`, neutral configuration and verification
profiles, config resolution helpers, the specification model, diagnostics, and
`runCli`. Public TypeScript types include `UserConfig`, `ResolvedConfig`,
`Diagnostic`, `VerificationOptions`, and `CheckLaneConfig`.

Canonical requirements live in [`spec/src`](./spec/src). The contributor
workflow and required validation commands live in [`AGENTS.md`](./AGENTS.md).

## Support status

The `0.x` releases are the supported pre-1.0 contract for the LapisMD
repositories. Report defects and compatibility problems through the
[public issue tracker](https://code.ju.ma/lapismd/spec-validator/issues). See
[`CHANGELOG.md`](./CHANGELOG.md) for the public release history.

## Bounded specifications

Consumers may declare `documentRoles` with source-relative regular expressions
for contract, verification, progress, history and navigation pages. Only contract
pages define requirements. `verification.files` selects matrices by regular
expression and validates coverage globally; the existing `file` option remains
compatible. `fileLimits` accepts `maxLines` and `maxBytes` and counts all authored
Markdown content.

`summary: { fragments: true }` expands bounded SUMMARY include fragments and
stages a complete book under ignored `spec/.generated/`; serving watches authored sources and restages content and navigation after edits. Scoped QMD configuration
accepts `defaultScope` and a `scopes` map of collection/source-root pairs; search
and index accept `--scope`. A spec-first rule may use `chapterPatterns` for
owning-topic alternatives. The optional synchronous `confirmationProvider`
receives the repository and revision selection and returns fresh evidence paths,
covered protected paths, owning chapters and reasons; the consumer validates its
record schema and milestone policy before returning confirmations.
