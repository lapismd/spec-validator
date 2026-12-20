# Changelog

## 0.2.5

### Patch Changes

- 0385af1: Treat verified immutable action pin updates as dependency-only when enabled. Changes to action identity, workflow inputs, scripts, and other workflow fields still require their mapped specification.

## 0.2.4

### Patch Changes

- 8affb7e: Recognize stable release-tools version changes in literal mise doctor commands as dependency-only under the opt-in spec-first policy. Changes to commands, task structure and other configuration retain their mapped requirements.

## 0.2.3

### Patch Changes

- f187afd: Publish from Forgejo to the `code.ju.ma` npm registry and point the package's
  repository, homepage and issue tracker metadata at Forgejo.

## 0.2.2

Add opt-in `specFirst.dependencyUpdates` so existing npm, pnpm catalog/override,
Cargo and Go dependency version updates and recognized lockfile refreshes do not
require canonical chapter edits. Classification uses complete Git/Jujutsu file
revisions for every author and event, preserving protection for implementation,
scripts, public APIs, dependency additions and other configuration changes.
Functional validators, audits, tests and release checks remain active. Export
the pure `isDependencyUpdate` classifier for source-owned integration guards.

## 0.2.1

Fix `doctor` verification-matrix discovery to honor the resolved consumer
configuration, including nested literal files, multiple pattern-selected
matrices and disabled verification. Missing selected matrices and SUMMARY
remain failures, and intentional script-alias warnings retain strict behavior.
The Node 22+ runtime and public CLI/library interfaces are unchanged.

## 0.2.0

Migrate the package to a pure Node runtime: pnpm and package scripts replace
the Deno task runner, the `deno` export condition and bundled Deno build are
removed, and `init`/`doctor` now maintain only the `spec:*` package-script
aliases that call the installed binary. QMD search resolves the system-installed
`qmd` from PATH and degrades environmental QMD failures (missing binary, ABI
mismatch, missing native binding, unavailable embedding model) to an executed
`rg` fallback with a repair warning and exit status 0; non-zero search exits are
reserved for usage errors and `index`. `doctor` gains a `qmd-native` probe that
names the exact npm repair command.

## 0.1.4

Keep nested book serving live after source and navigation edits, remove deleted staged pages, and resolve named-scope search results to absolute source files with their original line numbers.

## 0.1.3

Upload the exact validated tarball from the hidden release directory, retaining the artifact-only trusted publication boundary.

## 0.1.2

Install pinned mdBook 0.5.2 in trusted publication CI so the real nested-book regression and canonical book build run on the release runner; retain the failed v0.1.1 tag without replacement.

## 0.1.1

Add optional document roles, globally checked split verification, physical-line and UTF-8-byte limits, bounded nested navigation, scoped lexical/semantic search, mapped topic alternatives and fresh consumer-validated unchanged-contract confirmations. Explicit JJ ranges and default merge checks now use JJ without requiring a colocated Git checkout.

## 0.1.0 - 2026-08-27

First public npm release of the configurable specification validator.

- Provides the Deno 2.9.5 CLI and a Node.js 22+ compatible npm binary and typed
  library.
- Includes specification, Storybook-catalog, package, repository, and QMD
  validation with repository-owned configuration.
- Includes the optional global Agents skill and Deno-first LapisMD workspace
  tooling.
