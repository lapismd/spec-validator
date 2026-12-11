/** Preserve routing/alias identity while abstracting an ordinary version range. */
export function dependencyVersion(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  let prefix = "";
  let version = value;
  const alias = /^(npm:(?:@[^/@\s]+\/)?[^@\s]+@|workspace:)(.+)$/.exec(value);
  if (alias) {
    prefix = alias[1]!;
    version = alias[2]!;
  }
  if (!/^[~^<>=|\s]*v?[\dxX*][0-9A-Za-z*~^<>=|.\-+\s]*$/.test(version))
    return null;
  return `${prefix}\0<dependency-version>`;
}
