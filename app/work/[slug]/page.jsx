import { notFound } from "next/navigation";
import { StaticProjectPage } from "../../../src/Portfolio.jsx";
import JsonLd from "../../../src/seo/JsonLd.jsx";
import { projectJsonLd } from "../../../src/seo/structured-data.js";
import { WORK } from "../../../src/data/portfolio.js";
import { projectMeta, projectPath, isIndexable, OG_IMAGE } from "../../../src/data/site.js";

// Every project page is built at deploy time; unknown slugs are a real 404.
export const dynamicParams = false;
export const generateStaticParams = () => WORK.map((p) => ({ slug: p.slug }));

const projectBySlug = (slug) => WORK.find((p) => p.slug === slug);

export async function generateMetadata({ params }) {
  const p = projectBySlug((await params).slug);
  if (!p) return {};
  const { title, description } = projectMeta(p);
  const url = projectPath(p);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: isIndexable(p) ? undefined : { index: false, follow: true },
    openGraph: { type: "article", title, description, url, images: [{ ...OG_IMAGE, alt: `${p.title} — a project by Harsh Jha` }] },
    twitter: { title, description },
  };
}

export default async function ProjectPage({ params }) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  return (
    <>
      <JsonLd data={projectJsonLd(p)} />
      <StaticProjectPage project={p} />
    </>
  );
}
