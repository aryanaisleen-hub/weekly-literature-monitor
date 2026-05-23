import { LiteratureFilters } from "@/components/LiteratureFilters";
import { readLiteratureData } from "@/lib/literature";

export default function LiteraturePage({
  searchParams
}: {
  searchParams?: { days?: string };
}) {
  const data = readLiteratureData();
  const days = searchParams?.days ?? String(data.days);

  return (
    <>
      <section className="pageTitle">
        <div>
          <h1>Literature list</h1>
          <p className="muted">Current dataset covers the latest {days} days. Refresh with `npm run refresh -- --days {days}`.</p>
        </div>
      </section>
      <LiteratureFilters items={data.items} />
    </>
  );
}
