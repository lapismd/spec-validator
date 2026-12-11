import { diagnostic } from "../diagnostics.js";
import type { Diagnostic } from "../types.js";
import type { SpecFirstResult } from "./spec-first.js";

export function findingsFromResult(
  result: SpecFirstResult,
  rule: string,
): Diagnostic[] {
  return [
    ...result.missingChapters.map((chapter) =>
      diagnostic({
        code: "SPEC-FIRST-MISSING",
        rule,
        file: chapter,
        message: "protected change is missing its mapped canonical chapter",
      }),
    ),
    ...result.unmappedProductionFiles.map((file) =>
      diagnostic({
        code: "SPEC-FIRST-UNMAPPED",
        rule,
        file,
        message: "protected file has no spec-first chapter mapping",
      }),
    ),
  ];
}
