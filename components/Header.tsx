import Link from "next/link";
import { cta, launchLine, offerServices } from "@/content";
import { site } from "@/content/site";

type NavItem = { href: string; label: string; soon?: boolean };

export function navItems(): NavItem[] {
  return [
    ...offerServices().map((s) => ({ href: `/services/${s.slug}`, label: s.shortName, soon: s.status === "coming-soon" })),
    { href: "/services/roof-inspection", label: "Free Inspection" },
    { href: "/blog", label: "Blog" },
  ];
}

function Soon() {
  return <span className="ml-1 rounded bg-earth-tint px-1.5 py-0.5 text-[11px] font-semibold text-earth uppercase">Soon</span>;
}

export function Header() {
  const items = navItems();
  const line = launchLine();
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" prefetch={false} className="flex items-center gap-2 font-display text-lg font-extrabold text-navy no-underline">
            {/* Plain img: the logo is tiny and must not get a preload link (see CLAUDE.md speed rules). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-96.webp" alt="" width={40} height={40} fetchPriority="low" />
            {site.name}
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-6">
              {items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className="text-[15px] font-medium text-ink no-underline hover:text-brand-dark">
                    {i.label}
                    {i.soon && <Soon />}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <a href={`tel:${site.phone}`} className="hidden font-semibold text-navy no-underline sm:inline">
              {site.phoneDisplay}
            </a>
            <Link href="/#contact" className="btn btn-primary hidden min-h-10 py-2 sm:inline-flex">
              {cta.button}
            </Link>
            <details className="relative lg:hidden">
              <summary className="btn btn-outline min-h-10 cursor-pointer list-none py-2" aria-label="Menu">
                Menu
              </summary>
              <nav aria-label="Mobile" className="card absolute right-0 mt-2 w-64 p-2 shadow-lg">
                <ul>
                  {items.map((i) => (
                    <li key={i.href}>
                      <Link href={i.href} className="block rounded px-3 py-2.5 text-ink no-underline hover:bg-paper">
                        {i.label}
                        {i.soon && <Soon />}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/#contact" className="btn btn-primary mt-2 w-full">
                      {cta.button}
                    </Link>
                  </li>
                </ul>
              </nav>
            </details>
          </div>
        </div>
      </header>
      {line && <p className="bg-navy px-4 py-2 text-center text-sm font-medium text-white">{line}</p>}
    </>
  );
}
