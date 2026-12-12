/* Case-study content. No client directive: on /work/<slug> it renders on the server and ships no JavaScript of its own. */
import { WORK } from "./data/portfolio.js";
import { PERSON, RESUME_PATH, projectPath } from "./data/site.js";
import { THEMES, PAD, MUTED, LABEL, tag, caseLink, bigBtn, byOrder } from "./ui.js";
import { CaseImage } from "./CaseMedia.jsx";

const RESUME = RESUME_PATH;
const { linkedin: LINKEDIN, github: GITHUB, email: EMAIL, phone: PHONE, phoneHref: PHONE_HREF } = PERSON;

/* The case study body: used in the in-page dialog and on the prerendered /work/<slug> page */
export function CaseArticle({ cs, next, actions }) {
  const list = (items) => (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((pt) => <li key={pt} style={{ display: "flex", gap: 12, fontSize: 17 }}><span aria-hidden="true" style={{ flex: "none", ...MUTED }}>↳</span><span>{pt}</span></li>)}
    </ul>
  );
  const block = (title, body) => <section><h2 style={LABEL}>{title}</h2>{body}</section>;
  const para = (t) => <p style={{ fontSize: 18, lineHeight: 1.6, margin: 0 }}>{t}</p>;
  return (
    <article data-project={cs.title} style={{ maxWidth: 1400, margin: "0 auto", padding: `clamp(40px,7vw,96px) ${PAD} 96px` }}>
      <div style={{ fontWeight: 500, fontSize: 15, ...MUTED }}>{cs.year} | {cs.kind}</div>
      <h1 className="clash" style={{ fontWeight: 600, fontSize: "clamp(44px,7.6vw,112px)", lineHeight: 1.04, letterSpacing: "-0.015em", margin: "12px 0 0", maxWidth: "14ch" }}>{cs.title}</h1>
      <p style={{ fontSize: "clamp(19px,1.8vw,24px)", lineHeight: 1.45, maxWidth: "46ch", margin: "24px 0 0" }}>{cs.summary}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 24 }}>{cs.tags.map((x) => <span key={x} style={{ ...tag, fontSize: 14 }}>{x}</span>)}</div>
      <div style={{ marginTop: 48, aspectRatio: "16/8", width: "100%", borderRadius: 28, overflow: "hidden", position: "relative", background: "repeating-linear-gradient(135deg,#efefef 0 10px,#e6e6e6 10px 20px)" }}>
        <CaseImage key={cs.id} cs={cs} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: "40px 64px", marginTop: 64 }}>
        {cs.problem && block("The problem", para(cs.problem))}
        {cs.solution && block("The solution", para(cs.solution))}
        {cs.contribution && block("My contribution", para(cs.contribution))}
        {cs.challenges?.length > 0 && block("Technical challenges", list(cs.challenges))}
        {cs.points.length > 0 && block("What I built", list(cs.points))}
        {cs.outcome && block("Outcome", <>
          <p className="clash" style={{ fontWeight: 600, fontSize: 32, lineHeight: 1.15, margin: 0 }}>{cs.outcome}</p>
          {cs.outcomeNote && <p style={{ fontSize: 15, lineHeight: 1.55, margin: "14px 0 0", ...MUTED }}>{cs.outcomeNote}</p>}
        </>)}
      </div>
      <div style={{ marginTop: 56, fontSize: 15, ...MUTED }}>{cs.stack}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 20 }}>
        {[["live", "Live site"], ["github", "GitHub"], ["play", "Google Play"], ["ios", "App Store"], ["ms", "Microsoft Store"]].filter(([k]) => cs[k]).map(([k, label]) => (
          <a key={k} href={cs[k]} data-link={k} target="_blank" rel="noopener" className="case-link" style={caseLink}>{label} ↗</a>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 40 }}>{actions(next)}</div>
    </article>
  );
}

/* ---------- prerendered project page (what crawlers and no-JS visitors get at /work/<slug>) ---------- */

export function StaticProjectPage({ project }) {
  const flagship = WORK.filter((p) => p.tier === "A" && p.id !== project.id).sort(byOrder);
  const sameTier = WORK.filter((p) => p.tier === project.tier).sort(byOrder);
  const i = sameTier.findIndex((p) => p.id === project.id);
  const next = sameTier.length > 1 ? sameTier[(i + 1) % sameTier.length] : flagship[0];
  return (
    <div className="pf" style={THEMES.light}>
      <nav aria-label="Main" style={{ maxWidth: 1400, margin: "0 auto", padding: `18px ${PAD}`, display: "flex", gap: 16, flexWrap: "wrap", fontSize: 14, ...MUTED }}>
        <a href="/">Harsh Jha</a><a href="/#work">Work</a><a href="/#about">About</a><a href="/#experience">Experience</a><a href="/#contact">Contact</a><a href={RESUME}>Résumé</a>
      </nav>
      <main>
        <CaseArticle cs={project} next={next} actions={(n) => <>
          <a href="/#contact" style={bigBtn(true)}>Build something like this ↗</a>
          {n && <a href={projectPath(n)} style={bigBtn(false)}>Next: {n.title}</a>}
        </>} />
        <section aria-labelledby="more-h" style={{ maxWidth: 1400, margin: "0 auto", padding: `0 ${PAD} 64px` }}>
          <h2 id="more-h" style={LABEL}>More case studies by Harsh Jha</h2>
          <ul style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {flagship.map((p) => <li key={p.id}><a href={projectPath(p)} className="case-link" style={caseLink}>{p.title}</a></li>)}
            <li><a href="/#archive" className="case-link" style={caseLink}>All {WORK.length} projects</a></li>
          </ul>
        </section>
      </main>
      <footer style={{ maxWidth: 1400, margin: "0 auto", padding: `24px ${PAD} 40px`, fontSize: 13, display: "flex", flexWrap: "wrap", gap: 20, ...MUTED }}>
        <span>© Harsh Jha — Software Engineer, Noida, India</span>
        <a href={LINKEDIN} rel="noopener">LinkedIn</a><a href={GITHUB} rel="noopener">GitHub</a><a href={`mailto:${EMAIL}`}>{EMAIL}</a><a href={PHONE_HREF}>{PHONE}</a>
        <button type="button" data-consent-open className="consent-link">Privacy preferences</button>
      </footer>
    </div>
  );
}
