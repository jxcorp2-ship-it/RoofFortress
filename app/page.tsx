import Image from "next/image";
import Link from "next/link";
import { faqs, site } from "@/content";
import { home } from "@/content/home";
import { posts } from "@/content/posts";
import { reviews } from "@/content/reviews";
import { pageMetadata } from "@/lib/seo";
import { LeadForm } from "@/components/LeadForm";
import { OfferCards } from "@/components/OfferCards";
import { RoofAgeQuiz } from "@/components/RoofAgeQuiz";
import { FAQList } from "@/components/ui";

// Prices can change when a special ends: rebuild this page daily.
export const revalidate = 86400;

export const metadata = pageMetadata({ title: home.metaTitle, description: home.metaDescription, path: "/" });

function SectionHead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="h2">{title}</h2>
      {intro && <p className="lead mt-3">{intro}</p>}
    </div>
  );
}

export default function Home() {
  const { hero, how, why, blog, contact } = home;
  return (
    <main>
      <section className="bg-gradient-to-br from-navy via-[#112233] to-[#1a3a4a] text-white">
        <div className="container-x grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-semibold tracking-wide text-brand uppercase">{hero.eyebrow}</p>
            <h1 className="text-4xl font-extrabold tracking-tight !text-white sm:text-5xl">{hero.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-white/80">{hero.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#contact" className="btn btn-primary">
                Book Free Inspection
              </Link>
              <a href={`tel:${site.phone}`} className="btn btn-outline-light">
                Call {site.phoneDisplay}
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/80">
              {hero.badges.map((b) => (
                <li key={b}>✓ {b}</li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10">
            <Image
              src="/before-after.webp"
              alt="Weathered roof before and after GreenSoy™ rejuvenation treatment"
              width={940}
              height={940}
              preload
              sizes="(min-width: 1152px) 528px, (min-width: 1024px) 45vw, 100vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>

      <section id="services" className="section">
        <div className="container-x">
          <SectionHead eyebrow="What we do" title="Everything your roof needs" />
          <div className="mt-8">
            <OfferCards />
          </div>
        </div>
      </section>

      <section id="quiz" className="section bg-paper">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionHead
            eyebrow="Free roof check"
            title="Does your roof qualify for rejuvenation?"
            intro="Answer 4 quick questions and we'll call you to go over your results and book a free inspection."
          />
          <RoofAgeQuiz />
        </div>
      </section>

      <section id="how-it-works" className="section">
        <div className="container-x">
          <SectionHead eyebrow={how.eyebrow} title={how.title} intro={how.intro} />
          <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {how.steps.map((s, i) => (
              <li key={s.title} className="card p-6">
                <span className="font-display text-3xl font-extrabold text-brand-dark">{i + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-muted">{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="why-us" className="section bg-navy text-white">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold tracking-wide text-brand uppercase">{why.eyebrow}</p>
            <h2 className="h2 !text-white">{why.title}</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2">
              {why.points.map((p) => (
                <li key={p.title}>
                  <h3 className="text-lg font-bold !text-white">{p.title}</h3>
                  <p className="mt-1 text-white/75">{p.detail}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-white/5 p-6 ring-1 ring-white/10">
            <table className="w-full text-left text-sm">
              <caption className="mb-4 text-left font-display text-lg font-bold text-white">Rejuvenation vs. replacement</caption>
              <thead>
                <tr className="text-white/60">
                  <th scope="col" className="pb-2 font-medium">
                    <span className="sr-only">Compare</span>
                  </th>
                  <th scope="col" className="pb-2 font-semibold text-brand">
                    Rejuvenation
                  </th>
                  <th scope="col" className="pb-2 font-medium">
                    New roof
                  </th>
                </tr>
              </thead>
              <tbody>
                {why.compare.map((r) => (
                  <tr key={r.label} className="border-t border-white/10">
                    <th scope="row" className="py-3 font-medium text-white/80">
                      {r.label}
                    </th>
                    <td className="py-3 font-semibold text-white">{r.us}</td>
                    <td className="py-3 text-white/70">{r.them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section id="testimonials" className="section">
          <div className="container-x">
            <SectionHead eyebrow="Reviews" title="Trusted by homeowners like you" />
            <ul className="mt-8 grid gap-5 md:grid-cols-3">
              {reviews.map((r) => (
                <li key={r.name} className="card p-6">
                  <p>“{r.text}”</p>
                  <p className="mt-3 text-sm font-semibold">
                    {r.name}, {r.town}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section id="blog" className="section bg-paper">
        <div className="container-x">
          <SectionHead eyebrow={blog.eyebrow} title={blog.title} intro={blog.intro} />
          <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {posts.map((p) => (
              <li key={p.slug} data-check="post-teaser" className="card flex flex-col p-6">
                <p className="text-xs font-semibold tracking-wide text-earth uppercase">{p.tag}</p>
                <h3 className="mt-2 text-lg font-bold">
                  <Link href={`/blog/${p.slug}`} className="text-navy no-underline hover:text-brand-dark">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-2 flex-1 text-sm text-muted">{p.excerpt}</p>
                <p className="mt-4 text-xs text-muted">{p.readMins} min read</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FAQList faqs={faqs} />

      <section id="contact" className="section bg-brand-tint">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHead eyebrow={contact.eyebrow} title={contact.title} intro={contact.intro} />
            <ul className="mt-6 space-y-4">
              {contact.points.map((p) => (
                <li key={p.title}>
                  <p className="font-semibold text-navy">✓ {p.title}</p>
                  <p className="text-sm text-muted">{p.detail}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-muted">
              Prefer to call?{" "}
              <a href={`tel:${site.phone}`} className="font-semibold text-navy">
                {site.phoneDisplay}
              </a>{" "}
              · {site.hoursDisplay}
            </p>
          </div>
          <div className="card p-6 sm:p-8">
            <h3 className="text-xl font-extrabold">Book your free inspection</h3>
            <p className="mb-5 text-sm text-muted">Takes less than 2 minutes.</p>
            <LeadForm variant="inspection" source="/" />
          </div>
        </div>
      </section>
    </main>
  );
}
