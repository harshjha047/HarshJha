/*
  SEO regression check over the production build (run after `next build`): `npm run test:seo`.
  Reads the prerendered HTML in .next/server/app and fails on anything that would hurt indexing:
  missing/duplicate titles or descriptions, wrong canonicals, broken JSON-LD, sitemap/noindex
  disagreements, multiple <h1>s and internal links to pages that do not exist.
*/
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, ".next", "server", "app");
if (!existsSync(appDir)) throw new Error("No build found: run `npm run build` first.");

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const all = (html, re) => [...html.matchAll(re)].map((m) => decode(m[1]));
const meta = (html, attr, key) => all(html, new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`, "g"));

/* The production origin is fixed here, not read from the build, so a wrong NEXT_PUBLIC_SITE_URL fails the check */
const origin = (process.env.SEO_EXPECTED_ORIGIN || "https://harshjha.dev").replace(/\/+$/, "");
const canonicalTags = (html) => html.match(/<link\b[^>]*\brel=["']?canonical\b[^>]*>/gi) || [];
const hrefOf = (tag) => decode(tag.match(/\bhref="([^"]*)"/)?.[1] ?? "");

const sitemap = await readFile(path.join(appDir, "sitemap.xml.body"), "utf8");
const sitemapUrls = all(sitemap, /<loc>([^<]+)<\/loc>/g);
const badSitemapUrls = sitemapUrls.filter((u) => !u.startsWith(origin + "/"));
if (badSitemapUrls.length) throw new Error(`sitemap URLs not on ${origin}: ${badSitemapUrls.slice(0, 3).join(", ")}`);

const workFiles = (await readdir(path.join(appDir, "work"))).filter((f) => f.endsWith(".html"));
const pages = [["/", "index.html"], ...workFiles.map((f) => ["/work/" + f.replace(/\.html$/, ""), path.join("work", f)])];
const routes = new Set(pages.map(([r]) => r));

const errors = [];
const warnings = [];
const seenTitles = new Map();
const seenDescriptions = new Map();
const noindexRoutes = new Set();
const imageStats = { total: 0, decorative: 0 };

for (const [route, file] of pages) {
  const html = await readFile(path.join(appDir, file), "utf8");
  const fail = (msg) => errors.push(`${route}: ${msg}`);
  const expectedUrl = origin + (route === "/" ? "" : route);

  if (!/<html lang="en"/.test(html)) fail('missing <html lang="en">');
  const stray = html.match(/https?:\/\/(localhost|127\.0\.0\.1|[\w-]*harsh-jha\.vercel\.app)[^"\s<]*/);
  if (stray) fail(`development or old-domain URL in output: ${stray[0]}`);

  const titles = all(html, /<title>([^<]*)<\/title>/g);
  if (titles.length !== 1) fail(`expected 1 <title>, found ${titles.length}`);
  const title = titles[0] || "";
  if (seenTitles.has(title)) fail(`duplicate title also used by ${seenTitles.get(title)}`);
  seenTitles.set(title, route);
  if (title.length > 65) warnings.push(`${route}: title is ${title.length} chars`);

  const descriptions = meta(html, "name", "description");
  if (descriptions.length !== 1) fail(`expected 1 meta description, found ${descriptions.length}`);
  const description = descriptions[0] || "";
  if (seenDescriptions.has(description)) fail(`duplicate description also used by ${seenDescriptions.get(description)}`);
  seenDescriptions.set(description, route);
  if (description.length < 70 || description.length > 160) warnings.push(`${route}: description is ${description.length} chars`);

  const canonicals = canonicalTags(html).map(hrefOf);
  if (canonicals.length !== 1) fail(`expected 1 canonical, found ${canonicals.length}`);
  else if (canonicals[0].replace(/\/$/, "") !== expectedUrl) fail(`canonical ${canonicals[0]} should be ${expectedUrl}`);

  const ogUrls = meta(html, "property", "og:url");
  if (ogUrls.length !== 1 || ogUrls[0].replace(/\/$/, "") !== expectedUrl) fail(`og:url [${ogUrls.join(", ")}] should be exactly ${expectedUrl}`);
  for (const key of ["og:title", "og:description", "og:image", "og:type", "og:site_name", "og:locale"]) {
    if (!meta(html, "property", key).length) fail(`missing ${key}`);
  }
  for (const img of [...meta(html, "property", "og:image"), ...meta(html, "name", "twitter:image")]) {
    if (!img.startsWith(origin + "/")) fail(`social image ${img} is not on ${origin}`);
  }

  /* Every <img> needs an alt attribute; alt="" is correct for decorative/redundant images, so it is only counted */
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter((t) => !/\balt=/i.test(t));
  if (noAlt.length) fail(`${noAlt.length} <img> without an alt attribute, e.g. ${noAlt[0].slice(0, 90)}`);
  imageStats.total += imgs.length;
  imageStats.decorative += imgs.filter((t) => /\balt=""/.test(t)).length;
  const card = meta(html, "name", "twitter:card")[0];
  if (card !== "summary_large_image") fail(`twitter:card is ${card}, expected summary_large_image`);

  const robots = meta(html, "name", "robots");
  if (robots.length !== 1) fail(`expected 1 robots meta, found ${robots.length}`);
  if (/noindex/.test(robots[0] || "")) noindexRoutes.add(route);

  const h1s = html.match(/<h1[\s>]/g) || [];
  if (h1s.length !== 1) fail(`expected 1 <h1>, found ${h1s.length}`);

  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (jsonLd.length !== 1) fail(`expected 1 JSON-LD block, found ${jsonLd.length}`);
  for (const block of jsonLd) {
    try {
      const graph = JSON.parse(block)["@graph"] || [];
      for (const node of graph) for (const key of ["@id", "url", "item"]) {
        if (typeof node[key] === "string" && !node[key].startsWith(origin)) fail(`JSON-LD ${key} ${node[key]} is not on ${origin}`);
      }
    } catch (e) { fail(`JSON-LD does not parse: ${e.message}`); }
  }

  for (const href of all(html, /<a [^>]*href="(\/[^"#?]*)[^"]*"/g)) {
    const target = href.replace(/\/$/, "") || "/";
    if (!routes.has(target) && !existsSync(path.join(root, "public", target))) fail(`internal link to missing ${href}`);
  }
}

const expectedSitemap = pages.map(([r]) => r).filter((r) => !noindexRoutes.has(r)).map((r) => origin + (r === "/" ? "/" : r)).sort();
const actualSitemap = [...sitemapUrls].sort();
if (JSON.stringify(expectedSitemap) !== JSON.stringify(actualSitemap)) {
  const missing = expectedSitemap.filter((u) => !actualSitemap.includes(u));
  const extra = actualSitemap.filter((u) => !expectedSitemap.includes(u));
  errors.push(`sitemap mismatch: missing [${missing.join(", ")}] extra [${extra.join(", ")}]`);
}

const robotsTxt = await readFile(path.join(appDir, "robots.txt.body"), "utf8");
if (/Disallow:\s*\/\s*$/m.test(robotsTxt)) errors.push("robots.txt disallows the whole site");
if (!robotsTxt.includes(`Sitemap: ${origin}/sitemap.xml`)) errors.push("robots.txt does not point to the sitemap");

const llms = await readFile(path.join(appDir, "llms.txt.body"), "utf8");
for (const url of all(llms, /\]\((https?:[^)]+)\)/g).filter((u) => u.startsWith(origin))) {
  const p = new URL(url).pathname.replace(/\/$/, "") || "/";
  if (!routes.has(p) && !existsSync(path.join(root, "public", p))) errors.push(`llms.txt links to missing ${p}`);
}

/* Client code must not rewrite head tags that Next.js metadata owns: on hydration React re-inserts the
   server copy next to the edited one, so the rendered DOM ends up with two canonicals. */
const chunkDir = path.join(root, ".next", "static");
const chunks = (await readdir(chunkDir, { recursive: true })).filter((f) => f.endsWith(".js"));
for (const f of chunks) {
  const js = await readFile(path.join(chunkDir, f), "utf8");
  if (/rel=\\?["']canonical\\?["']\]|property=\\?["']og:url\\?["']\]/.test(js)) errors.push(`client chunk ${f} selects the canonical/og:url tag (rewrites Next.js metadata)`);
}

/* HTTP checks against a running production server: SEO_BASE_URL=http://localhost:3000 npm run test:seo */
const base = process.env.SEO_BASE_URL?.replace(/\/$/, "");
if (base) {
  const status = async (p) => (await fetch(base + p, { redirect: "manual" })).status;
  for (const url of sitemapUrls) {
    const p = new URL(url).pathname;
    const res = await fetch(base + p, { redirect: "manual" });
    if (res.status !== 200) { errors.push(`HTTP ${res.status} for sitemap URL ${p}`); continue; }
    if (/rel="?canonical/i.test(res.headers.get("link") || "")) errors.push(`${p}: canonical sent in the Link header as well as the HTML`);
    const canon = canonicalTags(await res.text()).map(hrefOf);
    if (canon.length !== 1 || canon[0].replace(/\/$/, "") !== url.replace(/\/$/, "")) errors.push(`${p}: served HTML has canonicals [${canon.join(", ")}], expected ${url}`);
  }
  for (const p of ["/work/this-project-does-not-exist", "/no-such-page"]) {
    const s = await status(p);
    if (s !== 404) errors.push(`HTTP ${s} for unknown URL ${p}, expected 404`);
  }
  for (const p of ["/og.jpg", "/robots.txt", "/sitemap.xml", "/Harsh-Jha-Resume.pdf"]) {
    const s = await status(p);
    if (s !== 200) errors.push(`HTTP ${s} for ${p}`);
  }
  const llmsRes = await fetch(base + "/llms.txt");
  if (!/^text\/plain;\s*charset=utf-8/i.test(llmsRes.headers.get("content-type") || "")) errors.push(`llms.txt content-type is ${llmsRes.headers.get("content-type")}`);
}

warnings.forEach((w) => console.warn("warn  " + w));
errors.forEach((e) => console.error("FAIL  " + e));
console.log(`\norigin ${origin} · ${pages.length} pages, ${sitemapUrls.length} sitemap URLs, ${noindexRoutes.size} noindex · ${imageStats.total} <img> (${imageStats.decorative} alt="") · ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
