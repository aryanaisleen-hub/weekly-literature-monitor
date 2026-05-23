import { parseArgs } from "node:util";
import { buildSearchQueries, loadConfig } from "../lib/config";
import { fetchLiterature } from "../lib/sources";
import { summarizePapers } from "../lib/ai";
import { sendWeeklyEmail } from "../lib/email";
import { writeLiteratureData } from "../lib/literature";
import type { LiteratureData } from "../lib/types";

const { values } = parseArgs({
  options: {
    days: { type: "string", short: "d", default: undefined },
    email: { type: "boolean", default: false }
  }
});

async function main() {
  const config = loadConfig();
  const days = Number(values.days ?? config.time_windows.default_days ?? 14);
  const queries = buildSearchQueries(config);
  const papers = await fetchLiterature(config, queries, days);
  const summarized = await summarizePapers(papers);
  const data: LiteratureData = {
    generatedAt: new Date().toISOString(),
    days,
    items: summarized
  };

  writeLiteratureData(data);
  if (values.email) await sendWeeklyEmail(data);
  console.log(`Updated data/literature.json with ${data.items.length} papers.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
