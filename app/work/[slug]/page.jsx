import { notFound } from "next/navigation";
import { StaticProjectPage } from "../../../src/CaseArticle.jsx";
import JsonLd from "../../../src/seo/JsonLd.jsx";
import { projectJsonLd } from "../../../src/seo/structured-data.js";
import { WORK } from "../../../src/data/portfolio.js";
import { pageMetadata } from "../../../src/seo/metadata.js";
import { projectMeta, projectPath, isIndexable } from "../../../src/data/site.js";

// Every project page is built at deploy time; unknown slugs are a real 404.
export const dynamicParams = false;
export const generateStaticParams = () => WORK.map((p) => ({ slug: p.slug }));

const projectBySlug = (slug) => WORK.find((p) => p.slug === slug);

export async function generateMetadata({ params }) {
  const p = projectBySlug((await params).slug);
  if (!p) return {};
  return pageMetadata({ ...projectMeta(p), path: projectPath(p), type: "article", imageAlt: `${p.title} — a project by Harsh Jha`, index: isIndexable(p) });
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
