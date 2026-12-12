/* /llms.txt: a plain-text map of the site for LLM-based answer engines (https://llmstxt.org). */
import { WORK } from "../../src/data/portfolio.js";
import { PERSON, HOME_META, RESUME_PATH, absoluteUrl, projectPath } from "../../src/data/site.js";

export const dynamic = "force-static";

const byOrder = (a, b) => (a.order || 99) - (b.order || 99);
const tierLines = (tier) => WORK.filter((p) => p.tier === tier).sort(byOrder)
  .map((p) => `- [${p.title}](${absoluteUrl(projectPath(p))}): ${p.summary}`).join("\n");

export function GET() {
  const body = `# ${PERSON.name}

> ${HOME_META.description}

${PERSON.name} is a ${PERSON.jobTitle.toLowerCase()} based in ${PERSON.locality}, India. This site is his personal portfolio. Profiles: [LinkedIn](${PERSON.linkedin}), [GitHub](${PERSON.github}). Contact: ${PERSON.email}, ${PERSON.phone}.

## Case studies

${tierLines("A")}

## Professional projects

${tierLines("B")}

## Other

- [Full portfolio](${absoluteUrl("/")}): experience, stack, all ${WORK.length} projects and contact details.
- [Résumé (PDF)](${absoluteUrl(RESUME_PATH)})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
