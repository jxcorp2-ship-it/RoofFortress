"""Second step of the one-time blog port: apply reviewed edits to .tmp/posts/*.json
and write content/postBodies.ts. Run after port-posts.py:  python3 -I scripts/edit-posts.py

Every edit must match at least once, or the script fails (so a stale edit can't silently do nothing).
Why the edits (owner decisions, 2026-11-27): no leak repair / algae offers; Nevada service area only;
6-year warranty for rejuvenation only; rejuvenation is priced per sq ft (no old flat price ranges);
no unconfirmed promises (same-day, transferable warranty); Roof Fortress now plans coatings.
"""
import json
import re
import sys

PRICE = 'priced per square foot of roof (see <a href="/services/roof-rejuvenation">today\'s price</a>)'
NV = "Reno, Sparks, Verdi, Carson City, Incline Village and the Nevada side of Lake Tahoe"

LINKS = [
    ('href="service-rejuvenation.html"', 'href="/services/roof-rejuvenation"'),
    ('href="service-inspection.html"', 'href="/services/roof-inspection"'),
    ('href="index.html#contact"', 'href="/#contact"'),
]

EDITS = {
    "replace-or-rejuvenate-reno": [
        ("A rejuvenation treatment on the same roof runs <strong>$1,800–$3,500</strong>.", f"A rejuvenation treatment is {PRICE}, for up to 80% less."),
        ("A rejuvenated roof with a transferable 6-year warranty", "A rejuvenated roof with a 6-year warranty"),
        ("A rejuvenation treatment at $2,000–$3,500 that buys", "A rejuvenation treatment that buys"),
        ("rejuvenation can add 6–15 years at a fraction of replacement cost", "rejuvenation adds 6+ years per treatment, with a 6-year warranty, for up to 80% less than replacement"),
        ("you're extending functional life and transferring a warranty without overinvesting", "you're extending functional life with a documented warranty without overinvesting"),
    ],
    "lake-tahoe-truckee-roofing": [
        (
            "This guide covers the North Shore and East Shore communities we serve: Incline Village and Crystal Bay on the Nevada side, and Kings Beach, Tahoe City, Truckee, West Shore (Homewood, Tahoma, Meeks Bay), and the surrounding areas on the California side.",
            "This guide covers mountain roofs on both sides of the lake: Incline Village and Crystal Bay in Nevada, and Kings Beach, Tahoe City, Truckee and the West Shore in California. Roof Fortress currently works on the Nevada side.",
        ),
        ("a $2,500–$5,000 rejuvenation with a 6-year warranty", f"a rejuvenation {PRICE.replace('priced', 'treatment priced')}, with a 6-year warranty,"),
        ("is the difference between a $3,000 treatment and a $35,000 replacement.", "is the difference between a rejuvenation treatment and a full replacement."),
        ("Do you serve Truckee, Kings Beach, and Incline Village?", "Do you serve Incline Village and the rest of Lake Tahoe?"),
        (
            "Yes — Roof Fortress services the full North Lake Tahoe region including Incline Village and Crystal Bay (NV), Kings Beach, Tahoe City, Truckee, West Shore (Homewood, Tahoma, Meeks Bay), and surrounding communities. Call (775) 303-1672 to confirm your address and schedule.",
            "We work on the Nevada side of the lake, including Incline Village and Crystal Bay, plus Reno, Sparks, Verdi and Carson City. California-side towns like Truckee and Kings Beach aren't in our service area yet. Call (775) 303-1672 to confirm your address.",
        ),
        (
            "a $3,500–$5,500 treatment vs. a $25,000–$45,000 replacement on a Tahoe property is still 80%+ savings when the roof qualifies.",
            "rejuvenation still costs up to 80% less than a $25,000–$45,000 replacement on a Tahoe property when the roof qualifies.",
        ),
    ],
    "roof-maxx-reno": [
        ("including Carson City, Incline Village, Sparks, Truckee, and the North Shore communities", "including Carson City, Sparks, Verdi and Incline Village"),
        (
            "A locally-based technician understands these conditions — and can actually show up same-day without driving 3 hours from a franchise hub.",
            "A locally based crew understands these conditions and doesn't have to drive hours from a franchise hub.",
        ),
        (
            "<strong>Same-day application</strong> — inspection and treatment in a single visit when conditions allow.",
            "<strong>Installed in 1 day</strong> — no tear-off, no dumpsters.",
        ),
        ("(potentially 24 additional years total)", ""),
        (
            "We serve Reno, Sparks, Carson City, Incline Village, Truckee, Kings Beach, West Shore, and the surrounding communities year-round.",
            f"We serve {NV}.",
        ),
        (
            "Roof Fortress provides the same bio-based shingle rejuvenation technology with local, same-day service.",
            "Roof Fortress provides bio-based GreenSoy™ shingle rejuvenation with a local crew.",
        ),
        ("If you're having trouble reaching a local Roof Maxx dealer in Reno, Carson City, or the North Tahoe area,", "If you're having trouble reaching a local Roof Maxx dealer in Reno, Carson City or Incline Village,"),
        ("Most treatments carry a 5–6 year warranty.", "Each GreenSoy™ treatment carries a 6-year warranty."),
        (
            "Coatings are surface-applied and don't address the underlying brittleness. Rejuvenation is a restorative process; coating is more of a bandage.",
            "Coatings are surface-applied: they suit metal and low-slope roofs (a service we're adding soon), but on asphalt shingles they don't address the underlying brittleness. For shingles, rejuvenation treats the cause.",
        ),
        ("Do you serve Incline Village, Truckee, and Kings Beach?", "Do you serve Incline Village?"),
        (
            "Yes — we service all of Northern Nevada and the North Lake Tahoe region, including Reno, Sparks, Carson City, Incline Village, Kings Beach, Truckee, and West Shore communities. Call us to confirm your address falls within our service area.",
            f"Yes. We serve {NV}. California-side towns like Truckee and Kings Beach aren't in our service area yet. Call us to confirm your address.",
        ),
    ],
    "roof-replacement-cost-reno": [
        ("$1,500–$4,500 Save 80–90% if your roof qualifies", "Priced per sq ft, up to 80% less if your roof qualifies"),
        ("a treatment that restores your existing shingles at roughly 10–20% of replacement cost?", "a treatment that restores your existing shingles for up to 80% less than replacement?"),
        ("What could have been a $2,500 rejuvenation job becomes a $20,000 replacement", "What could have been a rejuvenation job becomes a $20,000 replacement"),
        ("the margin on a $20,000 replacement job is far higher than on a $2,500 rejuvenation treatment.", "the margin on a $20,000 replacement job is far higher than on a rejuvenation treatment."),
        (
            "Significantly — most homes qualify for rejuvenation at $1,500–$4,500, compared to $12,000–$35,000 for full replacement. That's 80–90% savings if your roof is structurally sound.",
            "Yes. Rejuvenation is priced per square foot of roof and costs up to 80% less than a $12,000–$35,000 full replacement, if your roof is structurally sound.",
        ),
        ("Rejuvenation can extend these by 5–6 years per treatment.", "Rejuvenation adds 6+ years per treatment, each with a 6-year warranty."),
        (
            "Yes — we service Reno, Sparks, Carson City, Incline Village, and the North Lake Tahoe region including Kings Beach, Truckee, and West Shore communities.",
            f"Yes. We serve {NV}.",
        ),
    ],
}

# Blocks dropped outright: stat boxes and a table built on old flat rejuvenation prices.
DROP = {
    "roof-replacement-cost-reno": [lambda b: b.get("_stat") and "rejuvenation cost" in json.dumps(b)],
    "roof-maxx-reno": [lambda b: b["type"] == "table" and "$1,500–$4,500" in json.dumps(b, ensure_ascii=False)],
}

META = {
    "roof-maxx-reno": dict(
        title="Roof Maxx in Reno, NV: What Local Homeowners Should Know",
        metaTitle="Roof Maxx in Reno, NV: What Homeowners Should Know",
        metaDescription="Searching for Roof Maxx in Reno? Compare roof rejuvenation options, local availability and GreenSoy™ technology, and your options for extending roof life.",
        tag="Competitor comparison",
        excerpt="Searching for Roof Maxx in Reno? Here's how rejuvenation technology works, what local availability looks like, and what your options are.",
        readMins=7, published="2025-03-01",
    ),
    "roof-replacement-cost-reno": dict(
        title="Roof Replacement Cost in Reno, NV: 2026 Price Guide",
        metaTitle="Roof Replacement Cost in Reno, NV (2026 Price Guide)",
        metaDescription="What does a roof replacement cost in Reno, Sparks and Carson City in 2026? Estimates by home size, plus how to save up to 80% if your roof qualifies.",
        tag="Cost guide",
        excerpt="What does a roof replacement cost in Reno, Sparks and Carson City? 2026 estimates, plus how to save up to 80% if your roof qualifies for rejuvenation.",
        readMins=8, published="2025-03-01",
    ),
    "lake-tahoe-truckee-roofing": dict(
        title="Roofing in Lake Tahoe, Truckee and Incline Village: Why Your Roof Ages Faster",
        metaTitle="Lake Tahoe Roofing: Why Roofs Age Faster at Altitude",
        metaDescription="UV, freeze-thaw cycles, snow load and 300 inches of snow: why roofs at 6,000–7,500 ft age faster and what Tahoe homeowners should do about it.",
        tag="Mountain roofing",
        excerpt="Altitude, UV, freeze-thaw cycles and 300″ of snow. Here's what happens to roofs at 6,000–7,500 ft and what Tahoe homeowners should do about it.",
        readMins=9, published="2025-03-01",
    ),
    "replace-or-rejuvenate-reno": dict(
        title="Replace or Rejuvenate? 5 Signs Your Reno Roof Needs Each",
        metaTitle="Replace or Rejuvenate? 5 Signs for Your Reno Roof",
        metaDescription="Not sure if your Reno roof needs a full replacement or just rejuvenation? Here are 5 clear signs for each, so you can stop guessing and make the right call.",
        tag="Decision guide",
        excerpt="Not sure if your roof needs a full replacement or just rejuvenation? Here are the 5 clear signs for each, so you don't overpay or underinvest.",
        readMins=7, published="2026-04-04",
    ),
}
UPDATED = "2026-11-27"
ORDER = ["roof-maxx-reno", "roof-replacement-cost-reno", "lake-tahoe-truckee-roofing", "replace-or-rejuvenate-reno"]


def main():
    posts = []
    for slug in ORDER:
        d = json.load(open(f".tmp/posts/{slug}.json"))
        d["body"] = [b for b in d["body"] if not any(f(b) for f in DROP.get(slug, []))]
        s = json.dumps(d, ensure_ascii=False)
        for old, new in LINKS:
            s = s.replace(old.replace('"', '\\"'), new.replace('"', '\\"'))
        for old, new in EDITS.get(slug, []):
            o, n = json.dumps(old, ensure_ascii=False)[1:-1], json.dumps(new, ensure_ascii=False)[1:-1]
            if o not in s:
                sys.exit(f"edit did not match in {slug}: {old[:70]}")
            s = s.replace(o, n)
        s = s.replace(" ()", "").replace(" .", ".")
        d = json.loads(s)
        for b in d["body"]:
            b.pop("_stat", None)
        leftover = re.findall(r'href="(?!/|https?:)[^"]*"', s.replace('\\"', '"'))
        if leftover:
            sys.exit(f"unconverted links in {slug}: {leftover}")
        posts.append({"slug": slug, **META[slug], "updated": UPDATED, "body": d["body"], "faqs": d["faqs"]})

    out = [
        "// Generated by scripts/edit-posts.py from legacy/blog-*.html (2026-11-27). Edit here directly from now on.",
        'import type { Post } from "./posts";',
        "",
        f"export const posts: Post[] = {json.dumps(posts, ensure_ascii=False, indent=2)};",
        "",
    ]
    open("content/postBodies.ts", "w").write("\n".join(out))
    print(f"wrote content/postBodies.ts ({len(posts)} posts)")


if __name__ == "__main__":
    main()
