import type { Metadata } from "next";
import Link from "next/link";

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
      <h1 className="h2">{notify ? "You're on the list" : quick ? "Your inspection request is in" : "You're on the schedule"}</h1>
      <p className="lead mt-4">
        {estimate
          ? "You're on the list, and we saved your estimate. We'll be in touch as soon as this service opens."
          : notify
            ? "We'll let you know as soon as this service launches."
            : quick
              ? "We'll call you to book your free inspection and confirm a time that works. If you need us sooner, call (775) 303-1672."
              : "We'll call you to confirm your free inspection. If you need us sooner, call (775) 303-1672."}
      </p>
      <Link href="/" className="btn btn-dark mt-8">
        Back to home
      </Link>
    </main>
  );
}
