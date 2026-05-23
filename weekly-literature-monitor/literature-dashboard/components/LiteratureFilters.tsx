"use client";

import { useMemo, useState } from "react";
import type { LiteratureItem } from "@/lib/types";
import { LiteratureCard } from "./LiteratureCard";

export function LiteratureFilters({ items }: { items: LiteratureItem[] }) {
  const [tag, setTag] = useState("all");
  const [section, setSection] = useState("all");
  const [journal, setJournal] = useState("all");
  const [minScore, setMinScore] = useState(0);
  const [days, setDays] = useState(30);

  const tags = [...new Set(items.flatMap((item) => item.tags))].sort();
  const sections = [...new Set(items.map((item) => item.recommendedSection))].sort();
  const journals = [...new Set(items.map((item) => item.journal).filter(Boolean))].sort();

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const published = item.publicationDate ? new Date(item.publicationDate).getTime() : 0;
        const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
        if (published && published < cutoff) return false;
        if (tag !== "all" && !item.tags.includes(tag)) return false;
        if (section !== "all" && item.recommendedSection !== section) return false;
        if (journal !== "all" && item.journal !== journal) return false;
        return item.relevanceScore >= minScore;
      }),
    [items, tag, section, journal, minScore, days]
  );

  return (
    <>
      <section className="filters">
        <label>
          Time range
          <select value={days} onChange={(event) => setDays(Number(event.target.value))}>
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
            <option value={30}>Last 30 days</option>
          </select>
        </label>
        <label>
          Tag
          <select value={tag} onChange={(event) => setTag(event.target.value)}>
            <option value="all">All</option>
            {tags.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>
          Section
          <select value={section} onChange={(event) => setSection(event.target.value)}>
            <option value="all">All</option>
            {sections.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>
          Journal
          <select value={journal} onChange={(event) => setJournal(event.target.value)}>
            <option value="all">All</option>
            {journals.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="wideFilter">
          Min score
          <input type="range" min="0" max="100" value={minScore} onChange={(event) => setMinScore(Number(event.target.value))} />
          <span>{minScore}</span>
        </label>
      </section>
      <div className="listHeader">{filtered.length} papers</div>
      <section className="paperList">
        {filtered.map((item) => <LiteratureCard key={item.id} item={item} />)}
      </section>
    </>
  );
}
