import { readLiteratureData } from "@/lib/literature";

export default function WritingPage() {
  const data = readLiteratureData();
  const sections = ["Introduction", "3.1", "3.3", "3.4", "Discussion"];

  return (
    <>
      <section className="pageTitle">
        <div>
          <h1>Writing assistant</h1>
          <p className="muted">Grouped recommendations for ACP manuscript placement.</p>
        </div>
      </section>
      <div className="detailGrid">
        {sections.map((section) => {
          const items = data.items.filter((item) => item.recommendedSection === section);
          return (
            <section className="panel" key={section}>
              <h2>{section}</h2>
              {items.length ? items.map((item) => (
                <p key={item.id}>
                  <strong>{item.title}</strong><br />
                  <span className="muted">{item.aiSummary?.relationToAcp || item.abstract.slice(0, 240)}</span>
                </p>
              )) : <p className="muted">No papers assigned.</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
