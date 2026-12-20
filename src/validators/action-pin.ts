import { isMap, isScalar, isSeq, parseDocument } from "yaml";

const workflowPath = /^\.(?:forgejo|github)\/workflows\/[^/]+\.ya?ml$/;
const compositePath = /(?:^|\/)action\.ya?ml$/;
const pinnedAction =
  /^(?:https:\/\/[A-Za-z0-9.-]+(?::\d+)?\/)?[\w.-]+\/[\w.-]+(?:\/[\w.-]+)*@([0-9a-f]{40})$/;

export function actionPinPath(path: string): boolean {
  return workflowPath.test(path) || compositePath.test(path);
}

/** Replace only literal SHA fields at workflow or composite action positions. */
function actionPins(path: string, source: string): string {
  const document = parseDocument(source);
  if (document.errors.length || document.warnings.length) return source;
  const pins: number[] = [];
  const collectPin = (mapping: unknown) => {
    if (!isMap(mapping)) return;
    const node = mapping.get("uses", true);
    if (!isScalar(node) || node.anchor || node.tag || !node.range) return;
    if (typeof node.value !== "string") return;
    const pin = pinnedAction.exec(node.value)?.[1];
    if (!pin) return;
    const [start, end] = node.range;
    const literal = source.slice(start, end);
    const quoted = literal[0] === "'" || literal[0] === '"';
    if (
      literal !== (quoted ? literal[0] + node.value + literal[0] : node.value)
    )
      return;
    pins.push(end - Number(quoted) - pin.length);
  };
  const collectSteps = (steps: unknown) => {
    if (isSeq(steps)) steps.items.forEach(collectPin);
  };

  if (workflowPath.test(path)) {
    const jobs = document.get("jobs", true);
    if (isMap(jobs)) {
      for (const { value } of jobs.items) {
        if (!isMap(value)) continue;
        collectPin(value);
        collectSteps(value.get("steps", true));
      }
    }
  } else {
    const runs = document.get("runs", true);
    if (isMap(runs) && runs.get("using") === "composite")
      collectSteps(runs.get("steps", true));
  }

  for (const start of pins.sort((a, b) => b - a)) {
    source =
      source.slice(0, start) + "\0<action-pin>" + source.slice(start + 40);
  }
  return source;
}

export function actionPinUpdate(
  path: string,
  before: string,
  after: string,
): boolean {
  return actionPins(path, before) === actionPins(path, after);
}
