import type { LegalDoc } from "@/content/legal";
import { Breadcrumbs } from "./ui";

export function LegalPage({ doc, path }: { doc: LegalDoc; path: string }) {
  const updated = new Date(`${doc.updated}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  return (
    <main>
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: doc.title, path },
        ]}
      />
      <article className="container-x max-w-3xl py-10 leading-relaxed">
        <h1 className="h2">{doc.title}</h1>
        <p className="mt-2 text-sm text-muted">Roof Fortress, rooffortress.com · Last updated {updated}</p>
        {doc.sections.map((s) => (
          <section key={s.title} className="mt-8">
            <h2 className="text-xl font-bold">{s.title}</h2>
            {s.paras?.map((p) => (
              <p key={p} className="mt-3">
                {p}
              </p>
            ))}
            {s.list && (
              <ul className="mt-3 list-disc space-y-1 pl-6">
                {s.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
            {s.after?.map((p) => (
              <p key={p} className="mt-3">
                {p}
              </p>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
