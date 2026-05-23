import crypto from "node:crypto";
import { subDays, formatISO } from "date-fns";
import type { AppConfig, LiteratureItem } from "./types";
import { recommendSection, scorePaper, tagPaper } from "./scoring";

type RawPaper = {
  title: string;
  authors: string[];
  journal: string;
  publicationDate: string;
  doi?: string;
  abstract: string;
  link: string;
  source: string;
};

function idFor(paper: RawPaper) {
  return crypto
    .createHash("sha1")
    .update((paper.doi || paper.title).toLowerCase())
    .digest("hex")
    .slice(0, 16);
}

function normalizeDoi(doi?: string) {
  return doi?.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").trim().toLowerCase();
}

function hydratePaper(raw: RawPaper, config: AppConfig): LiteratureItem {
  const tags = tagPaper(raw, config);
  const recommendedSection = recommendSection(tags, config);
  const paper: LiteratureItem = {
    ...raw,
    id: idFor(raw),
    doi: normalizeDoi(raw.doi),
    tags,
    recommendedSection,
    relevanceScore: 0,
    status: "read later"
  };
  paper.relevanceScore = scorePaper(paper, config);
  return paper;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  const response = await fetch(url, init);
  if (!response.ok) {
    console.warn(`Request failed ${response.status}: ${url}`);
    return null;
  }
  return (await response.json()) as T;
}

function abstractFromOpenAlex(value: Record<string, number[]> | null | undefined) {
  if (!value) return "";
  const words: string[] = [];
  for (const [word, positions] of Object.entries(value)) {
    for (const pos of positions) words[pos] = word;
  }
  return words.filter(Boolean).join(" ");
}

export async function searchOpenAlex(queries: string[], days: number): Promise<RawPaper[]> {
  const from = formatISO(subDays(new Date(), days), { representation: "date" });
  const mailto = process.env.CROSSREF_MAILTO || "researcher@example.com";
  const papers: RawPaper[] = [];

  for (const query of queries.slice(0, 12)) {
    const url = new URL("https://api.openalex.org/works");
    url.searchParams.set("search", query.replaceAll('"', ""));
    url.searchParams.set("filter", `from_publication_date:${from}`);
    url.searchParams.set("per-page", "15");
    url.searchParams.set("mailto", mailto);
    const data = await fetchJson<{ results: any[] }>(url.toString());
    for (const item of data?.results ?? []) {
      papers.push({
        title: item.title ?? "",
        authors: (item.authorships ?? []).map((a: any) => a.author?.display_name).filter(Boolean).slice(0, 8),
        journal: item.primary_location?.source?.display_name ?? item.host_venue?.display_name ?? "Unknown journal",
        publicationDate: item.publication_date ?? item.updated_date ?? "",
        doi: item.doi,
        abstract: abstractFromOpenAlex(item.abstract_inverted_index),
        link: item.doi ?? item.id,
        source: "OpenAlex"
      });
    }
  }

  return papers.filter((paper) => paper.title);
}

export async function searchCrossref(queries: string[], days: number): Promise<RawPaper[]> {
  const from = formatISO(subDays(new Date(), days), { representation: "date" });
  const mailto = process.env.CROSSREF_MAILTO;
  const papers: RawPaper[] = [];

  for (const query of queries.slice(0, 8)) {
    const url = new URL("https://api.crossref.org/works");
    url.searchParams.set("query", query.replaceAll('"', ""));
    url.searchParams.set("filter", `from-pub-date:${from}`);
    url.searchParams.set("rows", "10");
    if (mailto) url.searchParams.set("mailto", mailto);
    const data = await fetchJson<{ message: { items: any[] } }>(url.toString());
    for (const item of data?.message?.items ?? []) {
      const dateParts = item.published?.["date-parts"]?.[0] ?? item.created?.["date-parts"]?.[0] ?? [];
      papers.push({
        title: item.title?.[0] ?? "",
        authors: (item.author ?? []).map((a: any) => `${a.given ?? ""} ${a.family ?? ""}`.trim()).filter(Boolean).slice(0, 8),
        journal: item["container-title"]?.[0] ?? "Unknown journal",
        publicationDate: dateParts.length ? dateParts.join("-") : "",
        doi: item.DOI,
        abstract: item.abstract?.replace(/<[^>]*>/g, "") ?? "",
        link: item.URL ?? (item.DOI ? `https://doi.org/${item.DOI}` : ""),
        source: "Crossref"
      });
    }
  }

  return papers.filter((paper) => paper.title);
}

export async function searchSemanticScholar(queries: string[], days: number): Promise<RawPaper[]> {
  const from = formatISO(subDays(new Date(), days), { representation: "date" });
  const headers: HeadersInit = {};
  if (process.env.SEMANTIC_SCHOLAR_API_KEY) headers["x-api-key"] = process.env.SEMANTIC_SCHOLAR_API_KEY;
  const papers: RawPaper[] = [];

  for (const query of queries.slice(0, 8)) {
    const url = new URL("https://api.semanticscholar.org/graph/v1/paper/search");
    url.searchParams.set("query", query.replaceAll('"', ""));
    url.searchParams.set("limit", "10");
    url.searchParams.set("fields", "title,authors,venue,year,publicationDate,abstract,externalIds,url");
    const data = await fetchJson<{ data: any[] }>(url.toString(), { headers });
    for (const item of data?.data ?? []) {
      if (item.publicationDate && item.publicationDate < from) continue;
      papers.push({
        title: item.title ?? "",
        authors: (item.authors ?? []).map((a: any) => a.name).filter(Boolean).slice(0, 8),
        journal: item.venue ?? "Unknown journal",
        publicationDate: item.publicationDate ?? `${item.year ?? ""}`,
        doi: item.externalIds?.DOI,
        abstract: item.abstract ?? "",
        link: item.url ?? (item.externalIds?.DOI ? `https://doi.org/${item.externalIds.DOI}` : ""),
        source: "Semantic Scholar"
      });
    }
  }

  return papers.filter((paper) => paper.title);
}

export function deduplicate(items: LiteratureItem[]): LiteratureItem[] {
  const seen = new Set<string>();
  const result: LiteratureItem[] = [];
  for (const item of items.sort((a, b) => b.relevanceScore - a.relevanceScore)) {
    const key = item.doi ? `doi:${item.doi}` : `title:${item.title.toLowerCase().replace(/\W+/g, " ").trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}

export async function fetchLiterature(config: AppConfig, queries: string[], days: number): Promise<LiteratureItem[]> {
  const raw = (
    await Promise.all([
      searchOpenAlex(queries, days),
      searchCrossref(queries, days),
      searchSemanticScholar(queries, days)
    ])
  ).flat();

  return deduplicate(raw.map((paper) => hydratePaper(paper, config))).filter((paper) => paper.relevanceScore >= 20);
}
