import OpenAI from "openai";
import type { AiSummary, LiteratureItem } from "./types";

const fallbackSummary = (paper: LiteratureItem): AiSummary => ({
  researchQuestion: "未配置 OpenAI API Key，暂未生成中文摘要。",
  dataMethods: paper.abstract ? `可先根据摘要人工判断：${paper.abstract.slice(0, 180)}` : "摘要缺失。",
  keyFindings: "待补充。",
  relationToAcp: `该文献与 ${paper.tags.join("、") || "研究主题"} 相关，可根据全文进一步筛选。`,
  recommendedSection: paper.recommendedSection
});

export async function summarizePaper(paper: LiteratureItem): Promise<AiSummary> {
  if (!process.env.OPENAI_API_KEY) return fallbackSummary(paper);

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const response = await client.chat.completions.create({
    model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "你是大气化学和气溶胶领域的文献助理。请用中文输出严格 JSON，不要 Markdown。"
      },
      {
        role: "user",
        content: JSON.stringify({
          task: "为 ACP 论文写作生成结构化文献摘要。",
          acp_topic:
            "西部青藏高原阿里地区 PM1 / NR-PM1 化学组成、季风前污染羽流、山火/生物质燃烧烟羽、二次生成、光化学老化和氧化环境。",
          required_keys: ["researchQuestion", "dataMethods", "keyFindings", "relationToAcp", "recommendedSection"],
          allowed_sections: ["Introduction", "3.1", "3.3", "3.4", "Discussion"],
          paper
        })
      }
    ]
  });

  const content = response.choices[0]?.message.content ?? "{}";
  const parsed = JSON.parse(content) as Partial<AiSummary>;
  return {
    researchQuestion: parsed.researchQuestion ?? "",
    dataMethods: parsed.dataMethods ?? "",
    keyFindings: parsed.keyFindings ?? "",
    relationToAcp: parsed.relationToAcp ?? "",
    recommendedSection: parsed.recommendedSection ?? paper.recommendedSection
  };
}

export async function summarizePapers(items: LiteratureItem[], limit = 40): Promise<LiteratureItem[]> {
  const result: LiteratureItem[] = [];
  for (const paper of items.slice(0, limit)) {
    result.push({ ...paper, aiSummary: await summarizePaper(paper) });
  }
  return [...result, ...items.slice(limit)];
}
