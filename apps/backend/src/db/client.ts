import { readFileSync } from "node:fs";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "../../prisma/contract.d.ts";

export function createDatabase(url: string) {
  const contractJson = JSON.parse(
    readFileSync(new URL("../../prisma/contract.json", import.meta.url), "utf8"),
  );

  return postgres({ contract: contractFromJson<Contract>(contractJson), url });
}
