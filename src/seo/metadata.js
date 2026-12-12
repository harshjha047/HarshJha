/*
  Complete per-page metadata. Next.js replaces (does not merge) a page's openGraph, twitter,
  robots and alternates objects with the layout's, so every page gets all of them from here.
*/
import { PERSON, OG_IMAGE } from "../data/site.js";

export function pageMetadata({ title, description, socialDescription = description, path, type = "website", imageAlt, index = true }) {
  const image = { ...OG_IMAGE, alt: imageAlt || `${PERSON.name} — ${PERSON.jobTitle}` };
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: true },
    openGraph: { type, siteName: PERSON.name, locale: "en_IN", title, description: socialDescription, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description: socialDescription, images: [image] },
  };
}
