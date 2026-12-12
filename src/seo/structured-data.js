/* schema.org JSON-LD graphs for search engines and AI answer engines. Pure data: no React. */
import { PERSON, HOME_META, absoluteUrl, projectPath } from "../data/site.js";

const PERSON_ID = absoluteUrl("/#person");
const WEBSITE_ID = absoluteUrl("/#website");
const HOME_URL = absoluteUrl("/");

const personNode = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: PERSON.name,
  url: HOME_URL,
  image: absoluteUrl(PERSON.image),
  jobTitle: PERSON.jobTitle,
  description: HOME_META.description,
  email: "mailto:" + PERSON.email,
  telephone: PERSON.phone,
  address: { "@type": "PostalAddress", addressLocality: PERSON.locality, addressRegion: PERSON.region, addressCountry: PERSON.country },
  alumniOf: { "@type": "CollegeOrUniversity", name: PERSON.alumniOf },
  knowsAbout: PERSON.knowsAbout,
  sameAs: PERSON.sameAs,
};

export const homeJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": WEBSITE_ID, url: HOME_URL, name: PERSON.name, inLanguage: "en", author: { "@id": PERSON_ID }, publisher: { "@id": PERSON_ID } },
    { "@type": "ProfilePage", "@id": absoluteUrl("/#profile"), url: HOME_URL, name: HOME_META.title, isPartOf: { "@id": WEBSITE_ID }, mainEntity: { "@id": PERSON_ID } },
    personNode,
  ],
});

export const projectJsonLd = (p) => {
  const url = absoluteUrl(projectPath(p));
  return {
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
        keywords: [...new Set([...p.tags, ...(p.stack || "").split(" · ")])].filter(Boolean).join(", "),
        dateCreated: String(p.year).slice(0, 4),
        author: { "@id": PERSON_ID },
        creator: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        inLanguage: "en",
        ...(p.live ? { sameAs: p.live } : {}),
      },
      { "@type": "Person", "@id": PERSON_ID, name: PERSON.name, url: HOME_URL, sameAs: PERSON.sameAs },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: PERSON.name, item: HOME_URL },
          { "@type": "ListItem", position: 2, name: "Work", item: absoluteUrl("/#work") },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
    ],
  };
};
