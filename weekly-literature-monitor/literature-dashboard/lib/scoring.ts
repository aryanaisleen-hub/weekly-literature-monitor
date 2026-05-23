import type { AppConfig, LiteratureItem } from "./types";

function includesAny(text: string, terms: string[]) {
  const haystack = text.toLowerCase();
  return terms.some((term) => haystack.includes(term.toLowerCase()));
}

export function tagPaper(paper: Pick<LiteratureItem, "title" | "abstract">, config: AppConfig): string[] {
  const text = `${paper.title} ${paper.abstract}`;
  return Object.entries(config.tags)
    .filter(([, terms]) => includesAny(text, terms))
    .map(([tag]) => tag);
}

export function recommendSection(tags: string[], config: AppConfig): string {
  const scores = Object.entries(config.recommended_sections).map(([section, sectionTags]) => ({
    section,
    count: tags.filter((tag) => sectionTags.includes(tag)).length
  }));
  scores.sort((a, b) => b.count - a.count);
  return scores[0]?.count ? scores[0].section : "Discussion";
}

export function scorePaper(paper: LiteratureItem, config: AppConfig): number {
  let score = 0;
  const text = `${paper.title} ${paper.abstract} ${paper.journal}`.toLowerCase();

  score += Math.min(paper.tags.length * 8, 48);
  if (paper.tags.includes("Tibetan Plateau")) score += 15;
  if (paper.tags.includes("western Tibetan Plateau") || paper.tags.includes("Ngari")) score += 12;
  if (paper.tags.includes("PM1 / NR-PM1")) score += 10;
  if (paper.tags.includes("biomass burning") || paper.tags.includes("wildfire plume")) score += 8;
  if (paper.tags.includes("secondary aerosol formation") || paper.tags.includes("photochemical aging")) score += 8;
  if (config.journals_whitelist.some((journal) => journal.toLowerCase() === paper.journal.toLowerCase())) score += 10;
  if (paper.doi) score += 4;
  if (text.includes("tibetan") && text.includes("aerosol")) score += 8;

  return Math.max(0, Math.min(100, Math.round(score)));
}
