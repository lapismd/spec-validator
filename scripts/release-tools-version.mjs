import { readFileSync } from "node:fs";

const task = JSON.parse(readFileSync(0, "utf8"));
const pin =
  /^pnpm --config\.@lapismd:registry=https:\/\/code\.ju\.ma\/api\/packages\/lapismd\/npm\/ dlx @lapismd\/release-tools@(\d+\.\d+\.\d+) doctor$/;
const version =
  task.name === "doctor" &&
  task.run?.length === 1 &&
  pin.exec(task.run[0])?.[1];
if (!version)
  throw Error("Expected the stable Forgejo Release Tools Doctor pin");
console.log(version);
