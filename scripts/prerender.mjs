/*
  Build-time static prerendering (runs after `vite build` and the SSR build of src/entry-server.jsx).

  Writes, into dist/:
    index.html               home page with the full portfolio as static HTML
    work/<slug>.html         one page per project, served at /work/<slug> (vercel.json cleanUrls); tier C pages are noindex
    404.html, sitemap.xml, robots.txt, llms.txt

  The browser app still renders client-side (createRoot replaces the static markup), so behaviour,
  animations and theming are unchanged; the static HTML exists for crawlers, link previews and no-JS visitors.
*/
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");

const ssr = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);
const { renderHome, renderProject, WORK, SITE_URL, PERSON, HOME_META, projectMeta, projectPath } = ssr;

const template = await readFile(path.join(dist, "index.html"), "utf8");
if (!template.includes("<!--seo:start-->") || !template.includes("<!--app-->")) {
  throw new Error("dist/index.html is missing the <!--seo:start--> / <!--app--> markers");
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const abs = (p) => SITE_URL + p;
const PERSON_ID = abs("/#person");
const OG_IMAGE = abs("/og.jpg");

const personNode = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: PERSON.name,
  url: abs("/"),
  image: abs(PERSON.image),
  jobTitle: PERSON.jobTitle,
  description: HOME_META.description,
  email: "mailto:" + PERSON.email,
  address: { "@type": "PostalAddress", addressLocality: PERSON.locality, addressRegion: PERSON.region, addressCountry: PERSON.country },
  alumniOf: { "@type": "CollegeOrUniversity", name: PERSON.alumniOf },
  knowsAbout: PERSON.knowsAbout,
  sameAs: PERSON.sameAs,
};

function head({ title, description, url, ogType = "website", index = true, jsonld, imageAlt }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="robots" content="${index ? "index, follow, max-image-preview:large" : "noindex, follow"}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:site_name" content="Harsh Jha" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt || "Harsh Jha — Software Engineer")}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<script type="application/ld+json">${json(jsonld)}</script>`,
  ].join("\n    ");
}

function page(headHtml, appHtml, { keepHeroPreload = true } = {}) {
  let html = template.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, headHtml).replace("<!--app-->", appHtml);
  if (!keepHeroPreload) html = html.replace(/\s*<link rel="preload" href="\/assets\/harsh\.webp"[^>]*>/, "");
  return html;
}

async function write(rel, content) {
  const file = path.join(dist, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
}

/* ---------- home ---------- */
const homeUrl = abs("/");
await write("index.html", page(head({
  title: HOME_META.title,
  description: HOME_META.description,
  url: homeUrl,
  jsonld: {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": abs("/#website"), url: homeUrl, name: "Harsh Jha", inLanguage: "en", author: { "@id": PERSON_ID }, publisher: { "@id": PERSON_ID } },
      { "@type": "ProfilePage", "@id": abs("/#profile"), url: homeUrl, name: HOME_META.title, isPartOf: { "@id": abs("/#website") }, mainEntity: { "@id": PERSON_ID } },
      personNode,
    ],
  },
}), renderHome()));

/* ---------- projects ---------- */
const indexable = [];
for (const p of WORK) {
  const url = abs(projectPath(p));
  const { title, description } = projectMeta(p);
  const index = p.tier !== "C";
  if (index) indexable.push(url);
  await write(path.join("work", p.slug + ".html"), page(head({
    title,
    description,
    url,
    ogType: "article",
    index,
    imageAlt: `${p.title} — a project by Harsh Jha`,
    jsonld: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CreativeWork",
          "@id": url + "#project",
          name: p.title,
          headline: p.title,
          description: p.summary,
          url,
          genre: p.cat,
          keywords: [...new Set([...p.tags, ...(p.stack || "").split(" · ")])].join(", "),
          dateCreated: String(p.year).slice(0, 4),
          author: { "@id": PERSON_ID },
          creator: { "@id": PERSON_ID },
          inLanguage: "en",
          ...(p.live ? { sameAs: p.live } : {}),
        },
        { "@type": "Person", "@id": PERSON_ID, name: PERSON.name, url: homeUrl, sameAs: PERSON.sameAs },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Harsh Jha", item: homeUrl },
            { "@type": "ListItem", position: 2, name: "Work", item: abs("/#work") },
            { "@type": "ListItem", position: 3, name: p.title, item: url },
          ],
        },
      ],
    },
  }), renderProject(p), { keepHeroPreload: false }));
}

/* ---------- 404 (served by Vercel for unknown paths; no app script, so the URL never shows the home page) ---------- */
const notFound = page(
  `<title>Page not found | Harsh Jha</title>\n    <meta name="robots" content="noindex" />`,
  `<main style="font-family:system-ui,sans-serif;max-width:640px;margin:15vh auto;padding:0 24px;line-height:1.6">
      <h1 style="font-size:40px;margin:0 0 12px">Page not found</h1>
      <p>This page doesn’t exist. Try the <a href="/">home page</a>, the <a href="/#work">selected work</a> or the <a href="/#archive">full archive</a>.</p>
    </main>`,
  { keepHeroPreload: false },
).replace(/\s*<script type="module"[^>]*><\/script>/, "").replace(/\s*<link rel="modulepreload"[^>]*>/g, "");
await write("404.html", notFound);

/* ---------- sitemap, robots, llms.txt ---------- */
await write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[homeUrl, ...indexable].map((u) => `  <url><loc>${esc(u)}</loc></url>`).join("\n")}
</urlset>
`);

await write("robots.txt", `User-agent: *
Allow: /

Sitemap: ${abs("/sitemap.xml")}
`);

const tierLines = (tier) => WORK.filter((p) => p.tier === tier).sort((a, b) => (a.order || 99) - (b.order || 99))
  .map((p) => `- [${p.title}](${abs(projectPath(p))}): ${p.summary}`).join("\n");
await write("llms.txt", `# Harsh Jha

> ${HOME_META.description}

Harsh Jha is a software engineer based in ${PERSON.locality}, India. This site is his personal portfolio. Profiles: [LinkedIn](${PERSON.linkedin}), [GitHub](${PERSON.github}). Contact: ${PERSON.email}.

## Case studies

${tierLines("A")}

## Professional projects

${tierLines("B")}

## Other

- [Full portfolio](${homeUrl}): experience, stack, all ${WORK.length} projects and contact details.
- [Résumé (PDF)](${abs("/Harsh-Jha-Resume.pdf")})
`);

await rm(ssrDir, { recursive: true, force: true });
console.log(`prerendered home + ${WORK.length} project pages (${indexable.length} indexable) · sitemap, robots.txt, llms.txt, 404.html`);
