import { notFound } from "next/navigation";
import { StatusControls } from "@/components/StatusControls";
import { findPaper } from "@/lib/literature";

export default function LiteratureDetailPage({ params }: { params: { id: string } }) {
  const paper = findPaper(params.id);
  if (!paper) notFound();

  return (
    <article className="detailGrid">
      <section className="pageTitle">
        <div>
          <h1>{paper.title}</h1>
          <p className="muted">{paper.authors.join(", ")}</p>
        </div>
        <div className="score">{paper.relevanceScore}</div>
      </section>

      <section className="panel">
        <div className="paperMeta">
          <span>{paper.journal}</span>
          <span>{paper.publicationDate}</span>
          <span>{paper.doi || "No DOI"}</span>
          <a href={paper.link} target="_blank" rel="noreferrer">Source link</a>
        </div>
        <div className="tagRow">
          {paper.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
        </div>
      </section>

      <section className="twoCol">
        <div className="panel">
          <h2>AI Chinese summary</h2>
          <p><strong>研究问题：</strong>{paper.aiSummary?.researchQuestion}</p>
          <p><strong>数据与方法：</strong>{paper.aiSummary?.dataMethods}</p>
          <p><strong>主要结论：</strong>{paper.aiSummary?.keyFindings}</p>
          <p><strong>与 ACP 论文的关系：</strong>{paper.aiSummary?.relationToAcp}</p>
          <p><strong>推荐位置：</strong>{paper.aiSummary?.recommendedSection || paper.recommendedSection}</p>
        </div>
        <aside className="panel">
          <h2>Reading status</h2>
          <StatusControls id={paper.id} initialStatus={paper.status} />
          <p className="muted">Status changes are stored in this browser. Connect a database such as Vercel Postgres or Supabase for multi-device sync.</p>
        </aside>
      </section>

      <section className="panel">
        <h2>Abstract</h2>
        <p>{paper.abstract || "No abstract available."}</p>
      </section>
    </article>
  );
}
