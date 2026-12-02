# Harsh Jha — Portfolio

Harsh Jha is a software engineer in Noida, India, building business software end to end: B2B commerce and payments, CRM and billing systems, real-time support tools, private AI assistants and the infrastructure behind them.

**Live:** [harsh-jha.vercel.app](https://harsh-jha.vercel.app/) · **Résumé:** [`/Harsh-Jha-Resume.pdf`](public/Harsh-Jha-Resume.pdf) · **LinkedIn:** [harsh-jha0047](https://www.linkedin.com/in/harsh-jha0047/) · **GitHub:** [harshjha047](https://github.com/harshjha047) · **Email:** harshjha.00004@gmail.com

![Preview](public/og.jpg)

## What's inside

- **Selected work** — eight flagship case studies (problem → solution → my contribution → challenges → what I built → outcome).
- **More projects** and an **archive** of experiments and early work, plus search and filters across all projects.
- **A URL for every project**, e.g. `/work/fab-five-isp-crm`. Old `/#work/<id>` links are upgraded automatically, and the browser Back button closes a case study.
- **About, experience, stack and contact** — the contact form posts to a form endpoint, or falls back to `mailto:`.

## How it's built

React 19 · Vite 7 · Lenis (smooth scroll, off for reduced-motion users) · plain CSS + inline styles · no UI framework.

`npm run build` does three things:

1. `vite build` — the browser app.
2. `vite build --ssr src/entry-server.jsx` — a build-time copy of the same components.
3. `scripts/prerender.mjs` — renders the home page and every project page to static HTML in `dist/`, with page titles, descriptions, canonical URLs, Open Graph tags and JSON-LD, plus `sitemap.xml`, `robots.txt`, `llms.txt` and `404.html`.

So search engines, link previews and visitors without JavaScript get the real content, while the app still runs client-side as before. No server is needed; `vercel.json` serves `/work/<slug>` from `work/<slug>.html` (`cleanUrls`) and adds a few security headers.

## Editing content

All project content lives in `src/data/portfolio.js`. Each project has a `tier` (`A` flagship case study, `B` professional project, `C` archive), a stable `slug`, and optional case-study fields that only render when filled in. Everything in that file is public, so keep private notes elsewhere.

Project thumbnails: add a local `img: 'assets/<name>.webp'` (~960×600). Projects without one show their "how it works" flow, a logo, or a remote screenshot of the live site.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in dist/
npm run preview   # serve dist/
```

## Configuration (`.env`, optional)

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Public URL with no trailing slash. Defaults to `https://harsh-jha.vercel.app`; set it if the site moves to its own domain. Used for canonical URLs, the sitemap and link-preview images. |
| `VITE_CONTACT_ENDPOINT` | Optional form endpoint (e.g. Formspree). Without it, the contact form opens the visitor's mail app. |
