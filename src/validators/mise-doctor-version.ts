const doctorTable =
  /^\s*\[tasks\.(?:doctor|"doctor(?::local)?"|'doctor(?::local)?')\]\s*(?:#.*)?$/;
const doctorCommand =
  /^(?<prefix>[ \t]*run[ \t]*=[ \t]*(?<quote>["'])pnpm(?: --config\.@lapismd:registry=https:\/\/code\.ju\.ma\/api\/packages\/lapismd\/npm\/)? dlx @lapismd\/release-tools@)(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?<suffix> doctor(?: --local)?\k<quote>[ \t]*(?:#.*)?\r?)$/;

/** Keep any mise syntax outside the literal release-tools doctor pin byte-significant. */
export function miseDoctorVersions(source: string): string {
  if (source.includes('"""') || source.includes("'''")) return source;
  let inDoctorTask = false;
  return source
    .split("\n")
    .map((line) => {
      if (/^\s*\[/.test(line)) inDoctorTask = doctorTable.test(line);
      return inDoctorTask
        ? line.replace(
            doctorCommand,
            "$<prefix>\0<release-tools-version>$<suffix>",
          )
        : line;
    })
    .join("\n");
}
