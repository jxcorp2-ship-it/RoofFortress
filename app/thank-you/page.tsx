import type { Metadata } from "next";
import Link from "next/link";
import { cta } from "@/content/launch";

export const metadata: Metadata = {
  title: { absolute: "Thanks — we got your request | Roof Fortress" },
  robots: { index: false, follow: true },
};

export default async function ThankYou({ searchParams }: { searchParams: Promise<{ form?: string }> }) {
  const { form } = await searchParams;
  const estimate = form === "estimate";
  const notify = form === "notify" || estimate;
  const quick = form === "quick";
  return (
    <main className="container-x section max-w-2xl">
      <p className="eyebrow">Request received</p>
      <h1 className="h2">{notify ? "You're on the list" : quick ? "Your inspection request is in" : cta.thanksTitle}</h1>
      <p className="lead mt-4">
        {estimate
          ? "You're on the list, and we saved your estimate. We'll be in touch as soon as this service opens."
          : notify
            ? "We'll let you know as soon as this service launches."
            : quick
              ? cta.thanksQuick
              : cta.thanksFull}
      </p>
      <Link href="/" className="btn btn-dark mt-8">
        Back to home
      </Link>
    </main>
  );
}
