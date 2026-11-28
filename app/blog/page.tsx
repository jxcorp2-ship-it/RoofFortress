import Link from "next/link";
import { posts } from "@/content";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs, CTASection, PageHero } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Roofing Guides for Reno & Lake Tahoe Homeowners | Roof Fortress",
  description:
    "Plain answers to roofing questions for Reno, Sparks, Carson City and Lake Tahoe: replacement costs, rejuvenation vs. replacement, mountain roofs and Roof Maxx.",
  path: "/blog",
});

export default function BlogIndex() {
  return (
    <main>
      <PageHero eyebrow="Roofing knowledge base" title="Guides for Reno and Lake Tahoe homeowners" intro="Real answers to real roofing questions, written for the Northern Nevada climate." />
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ]}
      />
      <section className="section pt-8">
        <ul className="container-x grid gap-5 md:grid-cols-2">
          {posts.map((p) => (
            <li key={p.slug} data-check="post-teaser" className="card flex flex-col p-6">
              <p className="text-xs font-semibold tracking-wide text-earth uppercase">{p.tag}</p>
              <h2 className="mt-2 text-xl font-extrabold">
                <Link href={`/blog/${p.slug}`} className="text-navy no-underline hover:text-brand-dark">
                  {p.title}
                </Link>
              </h2>
              <p className="mt-2 flex-1 text-muted">{p.excerpt}</p>
              <p className="mt-4 text-sm text-muted">{p.readMins} min read</p>
            </li>
          ))}
        </ul>
      </section>
      <CTASection />
    </main>
  );
}
