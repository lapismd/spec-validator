import { dependencyUpdatePath } from "./dependency-update.js";
import type { SpecFirstChange } from "./spec-first.js";

export function withDependencyContent(
  changes: SpecFirstChange[],
  enabled: boolean,
  before: (path: string) => string,
  after: (path: string) => string,
): SpecFirstChange[] {
  if (!enabled) return changes;
  return changes.map((change) => {
    if (!dependencyUpdatePath(change.path)) return change;
    try {
      return {
        ...change,
        before: before(change.path),
        after: after(change.path),
      };
    } catch {
      // Added, removed or unreadable inputs cannot acquire a version exemption.
      return change;
    }
  });
}
