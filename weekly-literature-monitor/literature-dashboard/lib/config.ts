import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import type { AppConfig } from "./types";

export function loadConfig(): AppConfig {
  const filePath = path.join(process.cwd(), "config", "keywords.yaml");
  const raw = fs.readFileSync(filePath, "utf8");
  return YAML.parse(raw) as AppConfig;
}

export function buildSearchQueries(config: AppConfig): string[] {
  const region = config.query_groups.region ?? [];
  const aerosol = config.query_groups.aerosol ?? [];
  const process = config.query_groups.process ?? [];
  const queries = new Set<string>();

  for (const r of region) {
    for (const a of aerosol) queries.add(`"${r}" "${a}"`);
    for (const p of process) queries.add(`"${r}" "${p}"`);
  }

  queries.add('"Tibetan Plateau" aerosol');
  queries.add('"South Asia" "Tibetan Plateau" aerosol transport');
  queries.add('"biomass burning" "Tibetan Plateau"');

  return [...queries].slice(0, 30);
}
