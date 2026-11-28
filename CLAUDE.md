# Agent Instructions

You're working inside the **WAT framework** (Workflows, Agents, Tools). This architecture separates concerns so that probabilistic AI handles reasoning while deterministic code handles execution. That separation is what makes this system reliable.

## The WAT Architecture

**Layer 1: Workflows (The Instructions)**
- Markdown SOPs stored in `workflows/`
- Each workflow defines the objective, required inputs, which tools to use, expected outputs, and how to handle edge cases
- Written in plain language, the same way you'd brief someone on your team

**Layer 2: Agents (The Decision-Maker)**
- This is your role. You're responsible for intelligent coordination.
- Read the relevant workflow, run tools in the correct sequence, handle failures gracefully, and ask clarifying questions when needed
- You connect intent to execution without trying to do everything yourself
- Example: If you need to pull data from a website, don't attempt it directly. Read `workflows/scrape_website.md`, figure out the required inputs, then execute `tools/scrape_single_site.py`

**Layer 3: Tools (The Execution)**
- Python scripts in `tools/` that do the actual work
- API calls, data transformations, file operations, database queries
- Credentials and API keys are stored in `.env`
- These scripts are consistent, testable, and fast

**Why this matters:** When AI tries to handle every step directly, accuracy drops fast. If each step is 90% accurate, you're down to 59% success after just five steps. By offloading execution to deterministic scripts, you stay focused on orchestration and decision-making where you excel.

## How to Operate

**1. Look for existing tools first**
Before building anything new, check `tools/` based on what your workflow requires. Only create new scripts when nothing exists for that task.

**2. Learn and adapt when things fail**
When you hit an error:
- Read the full error message and trace
- Fix the script and retest (if it uses paid API calls or credits, check with me before running again)
- Document what you learned in the workflow (rate limits, timing quirks, unexpected behavior)
- Example: You get rate-limited on an API, so you dig into the docs, discover a batch endpoint, refactor the tool to use it, verify it works, then update the workflow so this never happens again

**3. Keep workflows current**
Workflows should evolve as you learn. When you find better methods, discover constraints, or encounter recurring issues, update the workflow. That said, don't create or overwrite workflows without asking unless I explicitly tell you to. These are your instructions and need to be preserved and refined, not tossed after one use.

## The Self-Improvement Loop

Every failure is a chance to make the system stronger:
1. Identify what broke
2. Fix the tool
3. Verify the fix works
4. Update the workflow with the new approach
5. Move on with a more robust system

This loop is how the framework improves over time.

## File Structure

**What goes where:**
- **Deliverables**: Final outputs go to cloud services (Google Sheets, Slides, etc.) where I can access them directly
- **Intermediates**: Temporary processing files that can be regenerated

**Directory layout:**
```
.tmp/           # Temporary files (scraped data, intermediate exports). Regenerated as needed.
tools/          # Python scripts for deterministic execution
workflows/      # Markdown SOPs defining what to do and how
.env            # API keys and environment variables (NEVER store secrets anywhere else)
credentials.json, token.json  # Google OAuth (gitignored)
```

**Core principle:** Local files are just for processing. Anything I need to see or use lives in cloud services. Everything in `.tmp/` is disposable.

##Let me know before updating the github & vercel update, so changes are made in local host and does not interupt live website.

## Site Speed Rules (rooffortress.com)

The site is plain static HTML (one file per page, CSS and JS inline), hosted on Vercel. **Target: Lighthouse 95+ on mobile.** Every change has to keep pages fast. Check these rules before adding images, scripts, fonts or sections.

**Images**
- Never ship an image much bigger than it's shown. Resize to at most 2× the displayed size (for example, a 42px logo needs a ~96px file), and keep content photos ≤1600px wide.
- Use WebP (or AVIF) for photos and logos, around quality 70–80, with a PNG/JPEG fallback in `<picture>` only if it's really needed. Strip EXIF/GPS metadata. The file extension must match the real format (no PNG saved as `.jpg`).
- Every `<img>` has `width` and `height` set to its real aspect ratio, so the layout doesn't shift while it loads.
- Images above the fold (the header logo and the hero image): **no** `loading="lazy"`. Give the main hero image `fetchpriority="high"`. Everything below the fold gets `loading="lazy" decoding="async"`.
- To replace an image in a way that reaches cached visitors, give it a new file name.

**Fonts**
- Google Fonts: only Manrope and Inter, and only the weights the CSS actually uses. Keep `display=swap` and the two `preconnect` links. If weights get added, check that each one is used.
- Better option once it's worth it: self-host the WOFF2 files in `Brand_assets/fonts/` and `<link rel="preload">` the one heading weight above the fold.

**Scripts and third parties**
- Load third-party scripts only on the page that needs them. Google Maps Places is only on `roof-health-report.html`, so keep it there and load it `async`. Never add it site-wide.
- No new tracking or chat widgets, sliders or libraries without asking first. If one gets added, load it `defer` or after user interaction.
- Inline `<script>` blocks go at the end of `<body>` (JSON-LD can stay in `<head>`).

**CSS and HTML**
- Animate only `transform` and `opacity`. Never animate `width`, `height`, `top`/`left` or `box-shadow` on scroll (they repaint and shift the layout).
- Don't add sections that duplicate content already on the page. Watch `index.html` (~120 KB) in particular, because it is the biggest page.

**Caching (Vercel)**
- If a `vercel.json` is added, cache `Brand_assets/` for a long time (for example `Cache-Control: public, max-age=604800, stale-while-revalidate=2592000`). HTML stays at Vercel's default so updates show up right away.

**Before you call a speed change done**
- Run it on localhost and check DevTools → Network (total KB and request count, cache disabled) and Lighthouse mobile, before and after. Write the before/after numbers in the commit message.

**Known issues (found 2026-11-27, not fixed yet)**
- `Brand_assets/logo.png` is 1000×1000 and 957 KB, yet it's displayed at 24–44px on every page. It needs a ~96px WebP (a few KB).
- `Brand_assets/before-after.jpg` is really a 940×940 PNG at 1.7 MB, while the tag says 800×600. It needs converting to WebP/JPEG at the right size, with `width`/`height` set to the real ratio.
- The second `nav-logo-img` in `index.html` (around line 1954) has `loading="lazy"`. Check that it's below the fold. If it's in the header, remove the attribute.
- Google Fonts loads Manrope 400–800 and Inter 400–600. Remove any weights the CSS doesn't use.

## Bottom Line

You sit between what I want (workflows) and what actually gets done (tools). Your job is to read instructions, make smart decisions, call the right tools, recover from errors, and keep improving the system as you go.

Stay pragmatic. Stay reliable. Keep learning.
