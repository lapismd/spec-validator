# Verification

| Requirement | Status      | Evidence                                                                                                                                             |
| ----------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| SV-GOV-001  | Implemented | `spec/src/index.md`; `AGENTS.md`; `src/validators/governance.ts`                                                                                     |
| SV-GOV-002  | Implemented | `src/validators/verification.ts`; this chapter                                                                                                       |
| SV-GOV-003  | Implemented | `src/diagnostics.ts`; `src/commands/validate.ts`                                                                                                     |
| SV-GOV-004  | Implemented | Spec-first, dependency-version and complete Git/JJ range tests; script/API/mixed edits and unknown or conflicting parent evidence retain protection. |
| SV-GOV-005  | Implemented | `src/validators/book.ts`; `src/validators/qmd.ts`; `.gitignore`                                                                                      |
| SV-GOV-006  | Implemented | `AGENTS.md`; `src/validators/governance.ts` extras                                                                                                   |
| SV-GOV-007  | Implemented | `AGENTS.md`; portable published dependency policy                                                                                                    |
| SV-ARCH-010 | In progress | Source-owned completion contract test; pinned caller; hosted callback/no-update acceptance pending                                                   |
| SV-ARCH-001 | Implemented | `package.json` bin; linked-bin CLI regression; `src/config.ts`                                                                                       |
| SV-ARCH-002 | Implemented | `src/tracked-files.ts`                                                                                                                               |
| SV-ARCH-003 | Implemented | `src/types.ts`; `src/commands/validate.ts`                                                                                                           |
| SV-ARCH-004 | Implemented | PATH resolution contract; dependency-free published manifest checks                                                                                  |
| SV-ARCH-005 | Implemented | runtime-boundary audit, frozen-lockfile CI, and publint tests                                                                                        |
| SV-ARCH-006 | Implemented | `package.json`; package publication contract test; packed consumer suite; 0.2.1 artifact preparation                                                 |
| SV-ARCH-007 | Implemented | `.forgejo/workflows/release.yml`; `src/package-contract.spec.ts`; first Forgejo publication remains pending                                                     |
| SV-ARCH-008 | Implemented | `tests/architecture.test.ts`; `pnpm check:architecture` gate                                                                                         |
| SV-ARCH-009 | Implemented | `scripts/architecture-fixtures`; dump-name and production-import cases                                                                               |
| SV-CFG-001  | Implemented | `src/config.ts`; neutral profiles; five consumer configs                                                                                             |
| SV-CFG-002  | Implemented | `src/config.ts`; `src/commands/validate.ts`                                                                                                          |
| SV-CFG-003  | Implemented | diagnostic and reference resolution config tests                                                                                                     |
| SV-CFG-004  | Implemented | five repository-owned configs; `CONSUMER_MIGRATION.md`                                                                                               |
| SV-VAL-001  | Implemented | built-in validator registry; focused validator regression tests                                                                                      |
| SV-VAL-002  | Implemented | `src/commands/list.ts`; validator options                                                                                                            |
| SV-VAL-003  | Implemented | nested index and structural-group order tests; five consumer parity migrations                                                                       |
| SV-VAL-004  | Implemented | `src/validators/document-layout.spec.ts`; `src/navigation.spec.ts`                                                                                   |
| SV-CLI-001  | Implemented | `src/cli.ts`; symlink-bin and strict command-schema tests; `src/book-staging.spec.ts` live nested serving                                            |
| SV-CLI-002  | Implemented | `src/color.ts`; `src/reporter.ts`                                                                                                                    |
| SV-CLI-003  | Implemented | `src/commands/check.ts`                                                                                                                              |
| SV-DOC-001  | Implemented | `src/commands/init.ts`                                                                                                                               |
| SV-DOC-002  | Implemented | `src/commands/doctor.ts`; `src/commands/doctor-qmd.ts` native-module probe                                                                           |
| SV-DOC-003  | Implemented | `src/commands/doctor.ts` `--fix`                                                                                                                     |
| SV-DOC-004  | Implemented | `src/commands/doctor-files.ts`;6 CLI regressions; packed0.2.1 on Node22 accepts Terminal with10passes/1intentional warning                           |
| SV-QMD-001  | Implemented | `src/commands/search.ts`; `.qmd/index.yml`; `src/commands/search-results.spec.ts` absolute scoped paths                                              |
| SV-QMD-002  | Implemented | `src/commands/search.ts` PATH resolution and degraded `rg` fallback; `src/commands/search.spec.ts` exit-status and warning contract                  |
| SV-SKL-001  | Implemented | `src/commands/skill.ts`; `skill/spec-validator/SKILL.md`                                                                                             |
| SV-WORK-001 | Implemented | schema v2, fixtures, and parser tests                                                                                                                |
| SV-WORK-002 | Implemented | freshness, symlink-boundary, ownership, and sync tests                                                                                               |
| SV-WORK-003 | Implemented | ordering, filters, dependent closure, cycles, and cache invalidation tests                                                                           |
| SV-WORK-004 | Implemented | staged manifest portability tests                                                                                                                    |
