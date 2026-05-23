import Link from "next/link";
import type { LiteratureItem } from "@/lib/types";

export function LiteratureCard({ item }: { item: LiteratureItem }) {
  return (
    <article className="paperCard">
      <div className="paperMeta">
        <span>{item.journal || "Unknown journal"}</span>
        <span>{item.publicationDate || "No date"}</span>
        <span>{item.source}</span>
      </div>
      <div className="paperHeader">
        <h3>
          <Link href={`/literature/${item.id}`}>{item.title}</Link>
        </h3>
        <div className="score">{item.relevanceScore}</div>
      </div>
      <p className="authors">{item.authors.join(", ") || "Unknown authors"}</p>
      <p className="abstract">{item.aiSummary?.relationToAcp || item.abstract || "No abstract available."}</p>
      <div className="tagRow">
        {item.tags.map((tag) => (
          <span className="tag" key={tag}>{tag}</span>
        ))}
      </div>
      <div className="paperFooter">
        <span>Section: {item.recommendedSection}</span>
        <span>Status: {item.status}</span>
        {item.doi ? <span>DOI: {item.doi}</span> : null}
      </div>
    </article>
  );
}
