import { WORK } from "../src/data/portfolio.js";
import { absoluteUrl, projectPath, isIndexable } from "../src/data/site.js";

export default function sitemap() {
  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    ...WORK.filter(isIndexable).map((p) => ({ url: absoluteUrl(projectPath(p)), changeFrequency: "yearly", priority: p.tier === "A" ? 0.8 : 0.5 })),
  ];
}
