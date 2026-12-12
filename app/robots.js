import { absoluteUrl } from "../src/data/site.js";

// AI crawlers are allowed on purpose: being cited by answer engines (AEO/GEO) is the goal.
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl(""),
  };
}
