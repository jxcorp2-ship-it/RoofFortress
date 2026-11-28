import { notFound } from "next/navigation";
import { getPost, posts } from "@/content";
import type { PostBlock } from "@/content/posts";
import { pageMetadata } from "@/lib/seo";
import { articleSchema } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, CTASection, FAQList, PageHero } from "@/components/ui";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const p = getPost((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: `${p.metaTitle} | Roof Fortress`, description: p.metaDescription, path: `/blog/${p.slug}` });
}

// Post html is our own content (content/postBodies.ts), limited to <a>, <strong>, <em>.
const H = ({ html, as: Tag = "span" }: { html: string; as?: "span" | "p" | "li" | "td" | "th" }) => (
  <Tag dangerouslySetInnerHTML={{ __html: html }} />
);

function Block({ b }: { b: PostBlock }) {
  switch (b.type) {
    case "p":
      return <H as="p" html={b.html} />;
    case "h2":
      return (
        <h2 id={b.id} className="mt-10 mb-3 text-2xl font-extrabold">
          {b.text}
        </h2>
      );
    case "h3":
      return <h3 className="mt-6 mb-2 text-xl font-bold">{b.text}</h3>;
    case "ul":
    case "ol": {
      const List = b.type;
      return (
        <List className={`mb-4 space-y-2 pl-6 ${b.type === "ul" ? "list-disc" : "list-decimal"}`}>
          {b.items.map((i) => (
            <H key={i} as="li" html={i} />
          ))}
        </List>
      );
    }
    case "table":
      return (
        <div className="my-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-paper">
              <tr>
                {b.head.map((h, i) => (
                  <H key={i} as="th" html={h} />
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-t border-line">
                  {r.map((c, j) => (
                    <H key={j} as="td" html={c} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "callout":
      return (
        <aside className="my-6 rounded-md border-l-4 border-brand bg-brand-tint p-5">
          <H as="p" html={b.html} />
        </aside>
      );
  }
}

export default async function PostPage({ params }: Props) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const updated = new Date(`${p.updated}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  return (
    <main>
      <JsonLd data={articleSchema(p)} />
      <PageHero eyebrow={p.tag} title={p.title} intro={p.excerpt}>
        <p className="mt-6 text-sm text-white/60">
          Updated {updated} · {p.readMins} min read
        </p>
      </PageHero>
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: p.title, path: `/blog/${p.slug}` },
        ]}
      />
      <article className="container-x max-w-3xl py-10 text-lg leading-relaxed [&_a]:font-semibold [&_a]:text-brand-dark [&_p]:mb-4 [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2">
        {p.body.map((b, i) => (
          <Block key={i} b={b} />
        ))}
      </article>
      <FAQList faqs={p.faqs} />
      <CTASection />
    </main>
  );
}
