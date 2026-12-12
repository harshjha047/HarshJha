import { WORK } from "../src/data/portfolio.js";
import { absoluteUrl, projectPath, isIndexable } from "../src/data/site.js";

// No changefreq/priority (Google ignores both) and no lastModified: the data has no real edit dates, and build time would be a false signal.
export default function sitemap() {
  return [
    { url: absoluteUrl("/") },
    ...WORK.filter(isIndexable).map((p) => ({ url: absoluteUrl(projectPath(p)) })),
  ];
}
