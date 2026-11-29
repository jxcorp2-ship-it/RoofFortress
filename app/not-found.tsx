import Link from "next/link";
import { cta } from "@/content/launch";

export default function NotFound() {
  return (
    <main className="container-x section max-w-2xl">
      <p className="eyebrow">404</p>
      <h1 className="h2">We couldn&apos;t find that page</h1>
      <p className="lead mt-4">It may have moved when we updated the site. Try one of these instead:</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-dark">
          Home
        </Link>
        <Link href="/services" className="btn btn-outline">
          Services
        </Link>
        <Link href="/#contact" className="btn btn-primary">
          {cta.button}
        </Link>
      </div>
    </main>
  );
}
