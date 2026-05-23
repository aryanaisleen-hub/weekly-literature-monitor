import { readLiteratureData } from "@/lib/literature";

export default function WeeklyPage() {
  const data = readLiteratureData();
  const bySection = data.items.reduce<Record<string, number>>((acc, item) => {
    acc[item.recommendedSection] = (acc[item.recommendedSection] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <section className="pageTitle">
        <div>
          <h1>Weekly summary</h1>
          <p className="muted">A compact view for deciding what should enter the manuscript.</p>
        </div>
      </section>
      <section className="twoCol">
        <div className="panel">
          <h2>Section distribution</h2>
          {Object.entries(bySection).map(([section, count]) => (
            <p key={section}><strong>{section}</strong>: {count} papers</p>
          ))}
        </div>
        <div className="panel">
          <h2>Top signals</h2>
          {data.items.slice(0, 8).map((item) => (
            <p key={item.id}><strong>{item.relevanceScore}</strong> {item.title}</p>
          ))}
        </div>
      </section>
    </>
  );
}
