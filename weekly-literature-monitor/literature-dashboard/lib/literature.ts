import fs from "node:fs";
import path from "node:path";
import type { LiteratureData, LiteratureItem } from "./types";

const dataPath = path.join(process.cwd(), "data", "literature.json");

export function readLiteratureData(): LiteratureData {
  const raw = fs.readFileSync(dataPath, "utf8");
  return JSON.parse(raw) as LiteratureData;
}

export function writeLiteratureData(data: LiteratureData) {
  fs.writeFileSync(dataPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

export function findPaper(id: string): LiteratureItem | undefined {
  return readLiteratureData().items.find((item) => item.id === id);
}
