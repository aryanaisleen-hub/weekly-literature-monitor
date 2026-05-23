import { NextResponse } from "next/server";
import { buildSearchQueries, loadConfig } from "@/lib/config";
import { fetchLiterature } from "@/lib/sources";
import { summarizePapers } from "@/lib/ai";
import { sendWeeklyEmail } from "@/lib/email";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = loadConfig();
  const days = config.time_windows.default_days ?? 14;
  const items = await summarizePapers(await fetchLiterature(config, buildSearchQueries(config), days), 20);
  const data = { generatedAt: new Date().toISOString(), days, items };
  await sendWeeklyEmail(data);

  return NextResponse.json({
    ok: true,
    count: items.length,
    note: "Vercel cron sends email from fresh results. Use GitHub Actions to persist data/literature.json."
  });
}
