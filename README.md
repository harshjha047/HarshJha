# Harsh Jha — Portfolio

Harsh Jha is a software engineer in Noida, India, building business software end to end: B2B commerce and payments, CRM and billing systems, real-time support tools, private AI assistants and the infrastructure behind them.

**Live:** [harshjha.dev](https://harshjha.dev/) · **Résumé:** [`/Harsh-Jha-Resume.pdf`](public/Harsh-Jha-Resume.pdf) · **LinkedIn:** [harsh-jha0047](https://www.linkedin.com/in/harsh-jha0047/) · **GitHub:** [harshjha047](https://github.com/harshjha047) · **Email:** hi@harshjha.dev · **Phone:** +91 87004 06878

![Preview](public/og.jpg)

## What's inside

- **Selected work** — eight flagship case studies (problem → solution → my contribution → challenges → what I built → outcome).
- **More projects** and an **archive** of experiments and early work, plus search and filters across all projects.
- **A URL for every project**, e.g. `/work/fab-five-isp-crm`. Old `/#work/<id>` links are upgraded automatically, and the browser Back button closes a case study.
- **About, experience, stack and contact** — the contact form posts to a form endpoint, or falls back to `mailto:`.

## How it's built

Next.js 16 (App Router) · React 19 · Lenis (smooth scroll, off for reduced-motion users) · plain CSS + inline styles · no UI framework.

Every page is prerendered at build time (static, no server work per request):

| Path | Source | What it gives crawlers and answer engines |
| --- | --- | --- |
| `/` | `app/page.jsx` | Full portfolio HTML, metadata, `Person` / `WebSite` / `ProfilePage` JSON-LD |
| `/work/<slug>` | `app/work/[slug]/page.jsx` | One page per project, `CreativeWork` + `BreadcrumbList` JSON-LD; tier C pages are `noindex` |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.js`, `app/robots.js` | Indexable URLs only |
| `/llms.txt` | `app/llms.txt/route.js` | Plain-text site map for LLMs |

- `src/data/site.js` — identity, contact details and page metadata: the one place to change them.
- `src/seo/` — per-page metadata builder (`metadata.js`), JSON-LD builders and the `<JsonLd>` tag.
- `src/CaseArticle.jsx` — case-study content, rendered on the server for `/work/<slug>`; `src/CaseMedia.jsx` holds its small client-side image fallback; `src/ui.js` the shared style tokens.
- `src/Portfolio.jsx` — the interactive page (client component). Clicking a project opens it in place and updates the URL; loading `/work/<slug>` directly serves the standalone project page.
- `next.config.mjs` — security headers (CSP, HSTS, frame denial, and more).

## Editing content

All project content lives in `src/data/portfolio.js`. Each project has a `tier` (`A` flagship case study, `B` professional project, `C` archive), a stable `slug`, and optional case-study fields that only render when filled in. Everything in that file is public, so keep private notes elsewhere.

Project thumbnails: add a local `img: 'assets/<name>.webp'` (~960×600). Projects without one show their "how it works" flow, a logo, or a remote screenshot of the live site.

## Run locally

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production build in .next/
npm run start     # serve the production build
npm run test:seo  # SEO regression check over the build (titles, canonicals, social tags, JSON-LD, sitemap, links)
SEO_BASE_URL=http://localhost:3000 npm run test:seo   # also checks HTTP status codes, served canonicals and Link headers
```

`test:seo` expects every URL on `https://harshjha.dev` (override with `SEO_EXPECTED_ORIGIN`), so a wrong `NEXT_PUBLIC_SITE_URL` fails the check.

Deploy on Vercel (framework preset: Next.js) and add `harshjha.dev` under Project → Domains.

## Configuration (`.env`, optional)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL. Defaults to `https://harshjha.dev`. Used for canonical URLs, the sitemap, JSON-LD and link-preview images. |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Optional form endpoint (e.g. Formspree). Without it, the contact form opens the visitor's mail app. Its origin is added to the CSP `connect-src` automatically. |
| `NEXT_PUBLIC_GTM_ID` | Google Tag Manager container (`GTM-…`). Loaded only by production builds of the production deployment; the GTM, GA4 and Clarity CSP entries are added only then. Consent starts denied for everyone; the banner (`src/analytics/ConsentManager.jsx`) stores the visitor's choice and sends Consent Mode updates plus the `analytics_consent_granted` / `clarity_consent_granted` events GTM fires its tags on (`src/analytics/consent.js`). Custom events: `src/analytics/events.js`. Both are checked by `npm run test:analytics`. |
