import Link from "next/link";
import { services } from "@/content";
import { LICENSED } from "@/content/config";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="bg-navy text-white/80">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-lg font-extrabold text-white">{site.name}</p>
          <p className="mt-2 text-sm">{site.tagline}.</p>
          <ul className="mt-4 space-y-1 text-sm">
            {site.trust.map((t) => (
              <li key={t}>✓ {t}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Services</p>
          <ul className="mt-3 space-y-2 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="text-white/80 no-underline hover:text-white">
                  {s.name}
                  {s.status === "coming-soon" && " (coming soon)"}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Learn</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/blog" className="text-white/80 no-underline hover:text-white">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/services" className="text-white/80 no-underline hover:text-white">
                All services
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-white/80 no-underline hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-white/80 no-underline hover:text-white">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Contact</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={`tel:${site.phone}`} className="font-semibold text-white no-underline">
                {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="text-white/80 no-underline hover:text-white">
                {site.email}
              </a>
            </li>
            <li>{site.hoursDisplay}</li>
            <li>Based in {site.locality}, NV. Serving {site.areaLine}.</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap justify-between gap-2 py-5 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {site.name}
            {LICENSED.active && LICENSED.licenseNumber && ` · Nevada license #${LICENSED.licenseNumber}`}
          </p>
        </div>
      </div>
    </footer>
  );
}
