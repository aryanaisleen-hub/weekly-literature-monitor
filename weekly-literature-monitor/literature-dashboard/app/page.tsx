import { LiteratureCard } from "@/components/LiteratureCard";
import { readLiteratureData } from "@/lib/literature";

export default function DashboardPage() {
  const data = readLiteratureData();
  const top = data.items.slice().sort((a, b) => b.relevanceScore - a.relevanceScore).slice(0, 5);
  const saved = data.items.filter((item) => item.status === "saved").length;
  const cited = data.items.filter((item) => item.status === "cited").length;
  const high = data.items.filter((item) => item.relevanceScore >= 75).length;

  return (
    <>
      <section className="pageTitle">
        <div>
          <h1>ACP literature monitor</h1>
          <p className="muted">Western Tibetan Plateau PM1 chemistry, transport, biomass burning, secondary formation, and oxidation environment.</p>
        </div>
        <p className="muted">Updated {new Date(data.generatedAt).toLocaleString()}</p>
      </section>

      <section className="statsGrid">
        <div className="stat"><strong>{data.items.length}</strong><span>papers</span></div>
        <div className="stat"><strong>{high}</strong><span>high relevance</span></div>
        <div className="stat"><strong>{saved}</strong><span>saved</span></div>
        <div className="stat"><strong>{cited}</strong><span>cited</span></div>
      </section>

      <section>
        <h2>Priority papers</h2>
        <div className="paperList">
          {top.map((item) => <LiteratureCard key={item.id} item={item} />)}
        </div>
      </section>
    </>
  );
}
