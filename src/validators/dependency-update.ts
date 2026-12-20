import { actionPinPath, actionPinUpdate } from "./action-pin.js";
import { dependencyVersion } from "./dependency-version.js";
import { miseDoctorVersions } from "./mise-doctor-version.js";
import {
  cargoVersions,
  goVersions,
  workspaceVersions,
} from "./dependency-text.js";

export interface DependencyUpdateChange {
  path: string;
  before?: string;
  after?: string;
}

const locks =
  /(?:^|\/)(?:pnpm-lock\.yaml|package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|bun\.lock|Cargo\.lock|go\.sum|poetry\.lock|uv\.lock|Pipfile\.lock|composer\.lock|Gemfile\.lock)$/;
export function dependencyUpdatePath(path: string): boolean {
  return (
    locks.test(path) ||
    actionPinPath(path) ||
    /(?:^|\/)(?:package\.json|pnpm-workspace\.yaml|Cargo\.toml|go\.mod|\.?mise\.toml)$/.test(
      path,
    )
  );
}

function ordered(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(ordered);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, ordered(item)]),
    );
  return value;
}

const same = (a: unknown, b: unknown) =>
  JSON.stringify(ordered(a)) === JSON.stringify(ordered(b));
function versionMap(before: unknown, after: unknown): boolean {
  if (
    !before ||
    !after ||
    typeof before !== "object" ||
    typeof after !== "object" ||
    Array.isArray(before) ||
    Array.isArray(after)
  )
    return false;
  const left = before as Record<string, unknown>,
    right = after as Record<string, unknown>;
  if (!same(Object.keys(left).sort(), Object.keys(right).sort())) return false;
  return Object.keys(left).every((key) => {
    if (same(left[key], right[key])) return true;
    if (typeof left[key] === "string" && typeof right[key] === "string") {
      const version = dependencyVersion(left[key]);
      return version !== null && version === dependencyVersion(right[key]);
    }
    return versionMap(left[key], right[key]);
  });
}

function packageUpdate(before: string, after: string): boolean {
  const left = JSON.parse(before),
    right = JSON.parse(after);
  if (
    !left ||
    !right ||
    typeof left !== "object" ||
    typeof right !== "object" ||
    Array.isArray(left) ||
    Array.isArray(right)
  )
    return false;
  for (const section of [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
    "overrides",
    "resolutions",
  ])
    if (Object.hasOwn(left, section) || Object.hasOwn(right, section)) {
      if (!versionMap(left[section], right[section])) return false;
      right[section] = left[section];
    }
  if (left.pnpm?.overrides || right.pnpm?.overrides) {
    if (!versionMap(left.pnpm?.overrides, right.pnpm?.overrides)) return false;
    right.pnpm.overrides = left.pnpm.overrides;
  }
  return same(left, right);
}

/** No author/event exemption: compare actual dependency content for every caller. */
export function isDependencyUpdate(change: DependencyUpdateChange): boolean {
  const { path, before, after } = change;
  if (
    typeof before !== "string" ||
    typeof after !== "string" ||
    before === after ||
    before.includes("\0") ||
    after.includes("\0")
  )
    return false;
  if (locks.test(path)) return before.length > 0 && after.length > 0;
  if (/(?:^|\/)\.?mise\.toml$/.test(path))
    return miseDoctorVersions(before) === miseDoctorVersions(after);
  try {
    if (actionPinPath(path)) return actionPinUpdate(path, before, after);
    if (/(?:^|\/)package\.json$/.test(path))
      return packageUpdate(before, after);
    const normalize = /(?:^|\/)pnpm-workspace\.yaml$/.test(path)
      ? workspaceVersions
      : /(?:^|\/)Cargo\.toml$/.test(path)
        ? cargoVersions
        : /(?:^|\/)go\.mod$/.test(path)
          ? goVersions
          : null;
    return normalize !== null && normalize(before) === normalize(after);
  } catch {
    return false;
  }
}
