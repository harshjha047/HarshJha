"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { WORK, WORK_CATS, JOBS, STACK, CLONES, findProject } from "./data/portfolio.js";
import { SITE_URL, HOME_META, PERSON, RESUME_PATH, projectMeta, projectPath } from "./data/site.js";
import { initSmoothScroll, scrollToId, stopScroll, startScroll } from "./smooth.js";
import { initCrew } from "./crew.js";

/* ---------- static content ---------- */

const B = "/assets/brands/";
/* Stable, shareable résumé URL (lives in /public, so the filename never gets a hash) */
const RESUME = RESUME_PATH;
const { linkedin: LINKEDIN, instagram: INSTAGRAM, github: GITHUB, email: EMAIL, phone: PHONE, phoneHref: PHONE_HREF } = PERSON;
/* Optional: set NEXT_PUBLIC_CONTACT_ENDPOINT (e.g. a Formspree form URL) to send the brief without a mail app */
const CONTACT_ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || "";

const LOGOS = {
  gorevive: B + "gorevive.avif",
  div: B + "div.webp",
  cc: B + "creative-circuit-light.webp",
  ac: B + "academor.webp",
  ff: B + "fab5.webp",
  ty: B + "testyantra-dark.svg",
};
const JOB_LOGO = { gr: "gorevive", cc: "cc", ty: "ty", ac: "ac", ff: "ff" };

const BRANDS = [
  { name: "GoRevive", src: B + "gorevive.avif", link: "https://gorevive.in" },
  { name: "Fab Five Network", src: B + "fab5.webp", link: "https://fab5network.com" },
  { name: "DIV", src: B + "div.webp", link: "https://thediv.in" },
  { name: "Creative Circuit", src: B + "creative-circuit-light.webp", link: "https://creative-circuit.vercel.app/", tall: true },
  { name: "Bharat Radius", src: B + "bharat-radius.webp", link: "https://bharatradius.com/" },
  { name: "Qspiders · Test Yantra", src: B + "testyantra-dark.svg", link: "https://www.testyantra.com" },
  { name: "Bahikhata", src: B + "bahikhata.webp", link: "https://bahikhata.fab5connect.com/", tall: true },
  { name: "Samadhan", src: B + "samadhan.webp", link: "https://samadhan.fab5connect.com/", tall: true },
  { name: "Drishti", src: B + "drishti.webp", link: "https://drishti-tan.vercel.app", tall: true },
  { name: "DIV Sign", src: B + "divsign.webp", tall: true },
  { name: "Finvia", src: B + "finvia.webp", tall: true },
  { name: "Academor", src: B + "academor.webp", link: "https://academor.com", tall: true },
  { name: "Playbeat", src: B + "playbeat.webp", link: "https://spontaneous-parfait-fee957.netlify.app/", tall: true },
  { name: "DAV Networks", link: "https://davnetworks.in/" },
  { name: "Ulfat", link: "https://ulfat-in.vercel.app" },
  { name: "Samridhi", link: "https://samridhisi.vercel.app" },
  { name: "FABTECH", link: "https://fabtech-five.vercel.app" },
];

const WORDS = ["Software", "Backend", "Full-stack", "Product"];
const NEEDS = ["Web platform", "Mobile app", "Brand site", "Real-time / WebRTC", "Full-time role"];
const AVAILABILITY = "Open to roles & freelance";
const THEMES = {
  light: { "--bg": "#ffffff", "--fg": "#000000", "--muted": "#6b6b6b", "--line": "rgba(0,0,0,.12)", "--soft": "#f4f4f4" },
  dark: { "--bg": "#111111", "--fg": "#ffffff", "--muted": "#9a9a9a", "--line": "rgba(255,255,255,.16)", "--soft": "#1b1b1b" },
};

const THEME_KEY = "pf-theme";
const initialDark = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved === "dark";
  } catch { /* storage unavailable */ }
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;
};

/* Every project has its own URL (/work/<slug>). Old shared links (#work/<id>) still resolve. */
const caseFromLocation = () => {
  if (typeof window === "undefined") return null;
  const { pathname, hash } = window.location;
  const m = pathname.match(/^\/work\/([^/]+)\/?$/) || hash.match(/^#work\/(.+)$/);
  const p = m ? findProject(decodeURIComponent(m[1])) : null;
  return p ? p.id : null;
};

/* Keep the tab title, description and canonical in step with the open view */
const applyHead = (p) => {
  if (typeof document === "undefined") return;
  const meta = p ? projectMeta(p) : HOME_META;
  const url = SITE_URL + (p ? projectPath(p) : "/");
  document.title = meta.title;
  const set = (sel, val) => document.head.querySelector(sel)?.setAttribute(sel.startsWith("link") ? "href" : "content", val);
  set('meta[name="description"]', meta.description);
  set('link[rel="canonical"]', url);
  set('meta[property="og:title"]', meta.title);
  set('meta[property="og:description"]', meta.description);
  set('meta[property="og:url"]', url);
};

const norm = (t) => t.replace(/\s+\d[\d.]*$/, "").trim();
const STRIPES = "repeating-linear-gradient(135deg,rgba(127,127,127,.10) 0 10px,rgba(127,127,127,.17) 10px 20px)";
/* Fallback only: projects without a local `img` get a remote screenshot of their live site. Prefer adding a local .webp to data/portfolio.js. */
const shotSrc = (u, w = 960) => "https://s.wordpress.com/mshots/v1/" + encodeURIComponent(u) + `?w=${w}&h=${Math.round(w * 0.625)}`;
const withBase = (src) => (src && src.startsWith("assets/") ? "/" + src : src);
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
const typeLabelOf = (p) => p.label || (p.client ? "Client" : "Personal");
const byOrder = (a, b) => (a.order || 99) - (b.order || 99);

/* ---------- shared styles ---------- */

const PAD = "clamp(20px,4.5vw,64px)";
const H2 = { fontFamily: "'Clash',sans-serif", fontWeight: 600, fontSize: "clamp(48px,7vw,96px)", lineHeight: 1.1, letterSpacing: "-0.01em", margin: 0 };
const MUTED = { color: "var(--muted)" };
const LABEL = { fontWeight: 500, fontSize: 14, color: "var(--muted)", margin: "0 0 12px" };
const pill = (t) => ({ fontFamily: "inherit", fontWeight: 500, fontSize: 14, borderRadius: 999, padding: "7px 14px", cursor: "pointer", whiteSpace: "nowrap", flex: "none", border: `1px solid ${t.border}`, background: t.bg, color: t.fg });
const tag = { fontWeight: 500, fontSize: 15, border: "1px solid var(--line)", borderRadius: 4, padding: "4px 14px" };
const lineInput = { font: "inherit", fontWeight: 500, fontSize: 20, color: "var(--fg)", background: "transparent", border: 0, borderBottom: "1px solid var(--line)", padding: "12px 0", outline: "none" };
const ctaBtn = { display: "inline-flex", alignItems: "center", fontWeight: 500, fontSize: 14, lineHeight: 1.2, whiteSpace: "nowrap", borderRadius: 999, padding: "10px 16px", border: "1px solid var(--line)", textDecoration: "none", transition: "transform .3s ease,border-color .2s ease" };
const caseLink = { fontWeight: 500, fontSize: 15, border: "1px solid var(--line)", borderRadius: 999, padding: "8px 16px", textDecoration: "none" };
const bigBtn = (solid) => ({ fontFamily: "inherit", fontWeight: 500, fontSize: 16, color: solid ? "var(--bg)" : "var(--fg)", background: solid ? "var(--fg)" : "transparent", border: solid ? 0 : "1px solid var(--line)", borderRadius: 999, padding: "16px 28px", cursor: "pointer", textDecoration: "none", display: "inline-block" });

/* Plain left-clicks open the case study in place; middle-click / Cmd-click keep normal link behaviour */
const inPlace = (fn) => (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  fn();
};

/* ---------- small pieces ---------- */

function BrandLogo({ b }) {
  const [failed, setFailed] = useState(false);
  if (b.src && !failed) {
    return <img src={b.src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} style={{ maxWidth: "100%", maxHeight: b.tall ? 66 : 48, objectFit: "contain", display: "block" }} />;
  }
  return <span style={{ display: "block", fontFamily: "'Clash',sans-serif", fontWeight: 600, fontSize: 20, letterSpacing: "-0.01em", color: "#111", textAlign: "center", lineHeight: 1.15 }}>{b.name}</span>;
}

function JobLogo({ k }) {
  return (
    <span aria-hidden="true" style={{ flex: "none", width: 56, height: 56, borderRadius: 14, background: "#fff", border: "1px solid rgba(0,0,0,.1)", display: "grid", placeItems: "center", overflow: "hidden", padding: 8 }}>
      <img src={LOGOS[k]} alt="" loading="lazy" referrerPolicy="no-referrer" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }} />
    </span>
  );
}

/* How a project works, as a row of steps — used where there is no real screenshot to show */
function Flow({ steps, big }) {
  return (
    <span className={big ? "flow big" : "flow"} role="img" aria-label={"How it works: " + steps.join(", then ")}>
      {steps.map((st, i) => <span key={st} aria-hidden="true" style={{ display: "contents" }}>{i > 0 && <i>→</i>}<b>{st}</b></span>)}
    </span>
  );
}

function LogoTile({ src, big }) {
  return (
    <span style={{ position: "absolute", inset: 0, background: "#fff", display: "grid", placeItems: "center" }}>
      <img src={src} alt="" loading="lazy" decoding="async" className="thumb-img" style={{ maxWidth: big ? "40%" : "55%", maxHeight: "45%", objectFit: "contain" }} />
    </span>
  );
}

/* Hover zoom is pure CSS (.card:hover .thumb-img), so hovering never re-renders the page */
function Thumb({ p }) {
  const [imgOk, setImgOk] = useState(true);
  if (!p.img && p.flow) return <Flow steps={p.flow} />;
  if (!p.img && p.logo) return <LogoTile src={p.logo} />;
  const src = withBase(p.img) || (p.live ? shotSrc(p.live) : null);
  return (
    <>
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: STRIPES, display: "flex", alignItems: "flex-end", padding: 14, fontFamily: "ui-monospace,Menlo,monospace", fontSize: 12, color: "#767676" }}>{p.cat}</span>
      {src && imgOk && <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setImgOk(false)} className="thumb-img"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block", background: "#fff" }} />}
    </>
  );
}

function CaseImage({ cs }) {
  const [failed, setFailed] = useState(false);
  if (!cs.img && cs.flow) return <Flow steps={cs.flow} big />;
  if (!cs.img && cs.logo) return <LogoTile src={cs.logo} big />;
  const src = withBase(cs.img) || (cs.live ? shotSrc(cs.live, 1440) : null);
  if (src && !failed) {
    return <img src={src} alt={`${cs.title} — screenshot of the live site`} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }} />;
  }
  return <span aria-hidden="true" style={{ position: "absolute", left: 20, bottom: 16, fontFamily: "ui-monospace,Menlo,monospace", fontSize: 13, color: "#767676" }}>{cs.cat}</span>;
}

/* Ticking pieces live in their own components so only they re-render, not the whole page */
function Clock() {
  const fmt = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  const [time, setTime] = useState(""); // empty in static HTML so hydration matches; filled on mount
  useEffect(() => {
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return <>{time}</>;
}

/* Cycles once through the words and settles on the first, so the headline doesn't move forever */
function RotatingWord() {
  const [w, setW] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setW(n % WORDS.length);
      if (n >= WORDS.length) clearInterval(id);
    }, 2400);
    return () => clearInterval(id);
  }, []);
  return <span key={w} style={{ display: "inline-block", animation: "pf-rise .5s cubic-bezier(.2,.8,.2,1)" }}>{WORDS[w]}</span>;
}

/* Flagship work: big stacking cards. Each sticks a little lower than the last, so they pile up like a deck. */
const ACCENTS = { gorevive: "#1f9d55", crm: "#7048e8", webrtc: "#3b6cff", support: "#ff6a2b", invoicepro: "#e8590c", aiv1: "#0c8599", monitor: "#e03131", cyberlens: "#5c940d" };
function SelectedCase({ p, i, onOpen }) {
  const steps = p.flow || [];
  const dur = Math.max(3.2, steps.length * 0.9);
  return (
    <a href={projectPath(p)} onClick={inPlace(() => onOpen(p.id))} className="case rv"
      style={{ position: "sticky", top: 88 + i * 14, "--ac": ACCENTS[p.id] || "#3b6cff", "--dur": dur + "s", color: "inherit", textDecoration: "none", textAlign: "left", cursor: "pointer", width: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "clamp(28px,4vw,56px)", alignItems: "stretch", padding: "clamp(22px,3.4vw,44px)", background: "var(--bg)", border: "1px solid var(--line)", borderRadius: 28, boxShadow: "0 -24px 60px -30px rgba(0,0,0,.18)" }}>
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <span className="case-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, paddingTop: 6 }}>
            <span className="case-type" style={{ fontSize: 12, fontWeight: 500, color: "#fff", borderRadius: 999, padding: "4px 10px" }}>{p.typeLabel}</span>
            <span style={{ fontSize: 13, ...MUTED }}>{p.year}</span>
          </span>
        </span>
        <span style={{ display: "block", fontSize: 14, ...MUTED, marginTop: "clamp(20px,3vw,36px)" }}>{p.kind}</span>
        <span className="clash" style={{ display: "block", fontWeight: 600, fontSize: "clamp(32px,3.4vw,52px)", lineHeight: 1.05, letterSpacing: "-.01em", marginTop: 8 }}>{p.title}</span>
        <span style={{ display: "block", fontSize: "clamp(16px,1.3vw,19px)", lineHeight: 1.55, marginTop: 18, maxWidth: "44ch" }}>{p.contribution || p.summary}</span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 20 }}>
          {p.tags.slice(0, 3).map((tg) => <span key={tg} style={{ fontWeight: 500, fontSize: 13, border: "1px solid var(--line)", borderRadius: 999, padding: "4px 12px" }}>{tg}</span>)}
        </span>
        <span style={{ flex: 1, minHeight: 24 }} />
        <span className="case-cta" style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 500, fontSize: 15, color: "var(--bg)", background: "var(--fg)", borderRadius: 999, padding: "13px 20px", transition: "gap .3s ease" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--ac)" }} />Read the case study <span aria-hidden="true">→</span>
        </span>
      </span>
      <span className="case-panel" aria-hidden="true" style={{ display: "flex", flexDirection: "column", minHeight: 360, padding: "clamp(20px,2.6vw,32px)" }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, fontFamily: "ui-monospace,Menlo,monospace", fontSize: 11, letterSpacing: ".12em", color: "rgba(255,255,255,.6)" }}>
          <span>HOW IT WORKS</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--ac)", boxShadow: "0 0 10px var(--ac)" }} />{p.live ? "LIVE" : "BUILT"}</span>
        </span>
        <span style={{ flex: 1, display: "flex", alignItems: "center", padding: "24px 0 8px" }}>
          <span className="pipe" style={{ width: "100%" }}>
            {steps.map((st, k) => <span key={st} className="pipe-step" style={{ animationDelay: (k * dur / Math.max(1, steps.length)).toFixed(2) + "s" }}>{st}</span>)}
          </span>
        </span>
        <span style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: 11, color: "rgba(255,255,255,.55)", letterSpacing: ".06em" }}>{(p.stack || "").split(" · ").slice(0, 5).join(" · ")}</span>
      </span>
    </a>
  );
}

/* The case study body: used in the in-page dialog and on the prerendered /work/<slug> page */
function CaseArticle({ cs, next, actions }) {
  const list = (items) => (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((pt) => <li key={pt} style={{ display: "flex", gap: 12, fontSize: 17 }}><span aria-hidden="true" style={{ flex: "none", ...MUTED }}>↳</span><span>{pt}</span></li>)}
    </ul>
  );
  const block = (title, body) => <section><h2 style={LABEL}>{title}</h2>{body}</section>;
  const para = (t) => <p style={{ fontSize: 18, lineHeight: 1.6, margin: 0 }}>{t}</p>;
  return (
    <article style={{ maxWidth: 1400, margin: "0 auto", padding: `clamp(40px,7vw,96px) ${PAD} 96px` }}>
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
          <a key={k} href={cs[k]} target="_blank" rel="noopener" className="case-link" style={caseLink}>{label} ↗</a>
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
      </footer>
    </div>
  );
}

/* ---------- page ---------- */

export default function Portfolio() {
  // Server HTML is always light with no case open; the browser-only values are applied after hydration.
  const [dark, setDark] = useState(false);
  const [caseId, setCaseId] = useState(null);
  const [jobOpen, setJobOpen] = useState({ gr: true });
  const [form, setForm] = useState({ name: "", email: "", msg: "" });
  const [needs, setNeeds] = useState([]);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [drafted, setDrafted] = useState(false);
  const [briefCopied, setBriefCopied] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [type, setType] = useState("All");
  const [year, setYear] = useState("All");
  const [tech, setTech] = useState("All");
  const [techOpen, setTechOpen] = useState(false);
  const root = useRef(null);
  const dialog = useRef(null);
  const copyT = useRef(null);
  const returnFocus = useRef(null);

  useEffect(() => () => clearTimeout(copyT.current), []);
  useEffect(() => initCrew(root.current), []);
  useEffect(() => initSmoothScroll(), []);
  useEffect(() => setDark(initialDark()), []);

  /* theme: follow the OS by default, remember an explicit choice */
  const toggleDark = () => setDark((d) => {
    try { localStorage.setItem(THEME_KEY, d ? "light" : "dark"); } catch { /* storage unavailable */ }
    return !d;
  });

  /* case study <-> URL, so links are shareable and the browser Back button closes the case study */
  useEffect(() => {
    const sync = () => {
      // upgrade an old #work/<id> link to its /work/<slug> URL
      const legacy = window.location.hash.match(/^#work\/(.+)$/);
      const lp = legacy && findProject(decodeURIComponent(legacy[1]));
      if (lp) window.history.replaceState(window.history.state, "", projectPath(lp));
      setCaseId(caseFromLocation());
    };
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => { window.removeEventListener("popstate", sync); window.removeEventListener("hashchange", sync); };
  }, []);
  useEffect(() => { applyHead(caseId ? findProject(caseId) : null); }, [caseId]);
  const openCase = (id) => {
    const p = findProject(id);
    if (!p) return;
    if (caseFromLocation()) window.history.replaceState(window.history.state, "", projectPath(p));
    else window.history.pushState({ pfCase: true }, "", projectPath(p));
    setCaseId(p.id);
  };
  const closeCase = () => {
    if (window.history.state?.pfCase) window.history.back();
    else { window.history.replaceState(null, "", "/" + window.location.search); setCaseId(null); }
  };

  /* while a case study is open: lock page scroll, Escape closes, Tab stays inside the dialog */
  const caseOpen = !!caseId;
  useEffect(() => {
    if (!caseOpen) return;
    returnFocus.current = document.activeElement;
    stopScroll();
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector(FOCUSABLE)?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") { closeCase(); return; }
      if (e.key !== "Tab" || !dialog.current) return;
      const els = [...dialog.current.querySelectorAll(FOCUSABLE)];
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      startScroll();
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, [caseOpen]);

  const copyEmail = () => {
    try { navigator.clipboard.writeText(EMAIL); } catch { /* clipboard unavailable */ }
    setCopied(true);
    clearTimeout(copyT.current);
    copyT.current = setTimeout(() => setCopied(false), 1800);
  };

  const t = dark ? THEMES.dark : THEMES.light;
  const tone = (on) => ({ on, bg: on ? t["--fg"] : "transparent", fg: on ? t["--bg"] : t["--fg"], border: on ? t["--fg"] : t["--line"] });

  /* ----- work data ----- */
  const all = useMemo(() => WORK.map((p) => ({
    ...p,
    techs: [...new Set([...p.tags, ...(p.stack || "").split(" · ")].map(norm).filter(Boolean))],
    typeLabel: typeLabelOf(p),
    cta: p.problem || p.outcome ? "Read case study →" : "View project →",
    y: String(p.year).slice(0, 4),
  })), []);
  const techOpts = useMemo(() => {
    const counts = {};
    all.forEach((p) => p.techs.forEach((x) => { counts[x] = (counts[x] || 0) + 1; }));
    return Object.keys(counts).filter((x) => counts[x] >= 2).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b)).slice(0, 18);
  }, [all]);
  const years = useMemo(() => [...new Set(all.map((p) => p.y))].sort().reverse(), [all]);
  const cats = useMemo(() => WORK_CATS.filter((c) => all.some((p) => p.cat === c)), [all]);
  const types = useMemo(() => ["Client", "Personal", "Brand"].filter((x) => all.some((p) => p.typeLabel === x)), [all]);

  const ql = q.trim().toLowerCase();
  const list = all.filter((p) => (cat === "All" || p.cat === cat) && (type === "All" || p.typeLabel === type) && (year === "All" || p.y === year) && (tech === "All" || p.techs.includes(tech))
    && (!ql || [p.title, p.kind, p.summary, p.cat, ...p.techs].join(" ").toLowerCase().includes(ql)));
  const filtered = cat !== "All" || type !== "All" || year !== "All" || tech !== "All" || !!ql;
  const clearFilters = () => { setQ(""); setCat("All"); setType("All"); setYear("All"); setTech("All"); };
  const opts = (value, setter, values, labels) => values.map((v, i) => ({ v, label: labels ? labels[i] : v, ...tone(value === v), pick: () => setter(value === v && v !== "All" ? "All" : v) }));
  const pillBtn = (c, extra) => <button key={c.v} type="button" onClick={c.pick} aria-pressed={c.on} style={{ ...pill(c), ...extra }}>{c.label}</button>;

  const selected = useMemo(() => all.filter((p) => p.tier === "A").sort(byOrder), [all]);
  const professional = useMemo(() => all.filter((p) => p.tier === "B"), [all]);
  const early = useMemo(() => all.filter((p) => p.tier === "C"), [all]);

  /* ----- case study ----- */
  const seq = list.some((p) => p.id === caseId) ? list : all;
  const csIdx = seq.findIndex((p) => p.id === caseId);
  const cs = csIdx >= 0 ? seq[csIdx] : null;
  const next = cs && seq.length ? seq[(csIdx + 1) % seq.length] : null;
  const nextCase = () => { if (next) { openCase(next.id); if (dialog.current) dialog.current.scrollTop = 0; } };

  /* ----- contact ----- */
  const setField = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v })); };
  const briefText = () => `Hi Harsh,\n\n${form.msg}\n\nLooking for: ${needs.join(", ") || "—"}\n\n— ${form.name} (${form.email})`;
  const mailtoHref = () => `mailto:${EMAIL}?subject=${encodeURIComponent("Project brief from " + form.name)}&body=${encodeURIComponent(briefText())}`;
  const copyBrief = () => {
    try { navigator.clipboard.writeText(briefText()); } catch { /* clipboard unavailable */ }
    setBriefCopied(true);
    clearTimeout(copyT.current);
    copyT.current = setTimeout(() => setBriefCopied(false), 1800);
  };
  const submit = async (e) => {
    e.preventDefault();
    setSendError(false);
    if (!CONTACT_ENDPOINT) { window.location.href = mailtoHref(); setDrafted(true); return; }
    setSending(true);
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, message: form.msg, looking_for: needs.join(", "), _subject: "Portfolio brief from " + form.name }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSent(true);
    } catch {
      setSendError(true);
    } finally {
      setSending(false);
    }
  };

  const card = (p) => (
    <a key={p.id} href={projectPath(p)} className="card rv" onClick={inPlace(() => openCase(p.id))}
      style={{ color: "inherit", textDecoration: "none", textAlign: "left", display: "flex", flexDirection: "column", minWidth: 0 }}>
      <span style={{ display: "block", position: "relative", width: "100%", aspectRatio: "16/10", borderRadius: 16, overflow: "hidden", background: "var(--soft)" }}>
        <Thumb p={p} />
        <span style={{ position: "absolute", left: 12, top: 12, fontSize: 12, fontWeight: 500, background: "var(--bg)", color: "var(--fg)", borderRadius: 999, padding: "4px 10px" }}>{p.typeLabel}</span>
      </span>
      <span style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginTop: 14, width: "100%" }}>
        <span style={{ fontWeight: 500, fontSize: 22, lineHeight: 1.25, minWidth: 0 }}>{p.title}</span>
        <span style={{ fontSize: 14, ...MUTED, whiteSpace: "nowrap" }}>{p.year}</span>
      </span>
      <span style={{ display: "block", fontSize: 14, ...MUTED, marginTop: 2 }}>{p.kind}</span>
      <span style={{ display: "block", fontSize: 15, lineHeight: 1.5, marginTop: 8 }}>{p.summary}</span>
      <span style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
        {p.tags.slice(0, 3).map((tg) => <span key={tg} style={{ fontWeight: 500, fontSize: 12, border: "1px solid var(--line)", borderRadius: 4, padding: "2px 8px" }}>{tg}</span>)}
      </span>
      <span style={{ display: "inline-block", alignSelf: "flex-start", marginTop: 14, fontWeight: 500, fontSize: 14, borderBottom: "1px solid currentColor", paddingBottom: 2 }}>{p.cta}</span>
    </a>
  );

  const bg = caseOpen || undefined; // background is inert while the case study dialog is open

  return (
    <div className="pf" style={t} ref={root}>
      <a href="#top" className="skip">Skip to content</a>
      <div className="grain" aria-hidden="true" />
      <nav aria-label="Main" inert={bg} style={{ position: "sticky", top: 0, zIndex: 30, background: "var(--bg)" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", padding: `18px ${PAD}`, display: "flex", alignItems: "center", gap: 18 }}>
          <div className="rv" style={{ display: "flex", gap: 16, flex: 1, flexWrap: "wrap", fontSize: 14, ...MUTED }}>
            <a href="#top" className="navlink" style={{ textDecoration: "none" }}>Home</a>
            <a href="#work" className="navlink" style={{ textDecoration: "none" }}>Work</a>
            <a href="#about" className="navlink" style={{ textDecoration: "none" }}>About</a>
            <a href="#experience" className="navlink" style={{ textDecoration: "none" }}>Experience</a>
            <a href="#contact" className="navlink" style={{ textDecoration: "none" }}>Contact</a>
          </div>
          <a href={RESUME} target="_blank" rel="noopener" style={{ fontSize: 14, textDecoration: "none", whiteSpace: "nowrap" }}>Résumé ↗</a>
          <button type="button" onClick={toggleDark} aria-label="Dark mode" aria-pressed={dark} className="ring-hover"
            style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid var(--line)", background: "transparent", color: "var(--fg)", display: "grid", placeItems: "center", cursor: "pointer", fontSize: 15 }}>{dark ? "☾" : "☀"}</button>
        </div>
      </nav>

      <main id="top" inert={bg} style={{ maxWidth: 1400, margin: "0 auto", padding: `0 ${PAD}` }}>
        {/* hero */}
        <section style={{ minHeight: "calc(100svh - 72px)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", alignContent: "flex-end", gap: "32px 48px", padding: "40px 0 clamp(32px,6vh,64px)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "clamp(12px,2vh,20px)", minWidth: 0, flex: "0 1 auto" }}>
            <div className="rv" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 28px", fontSize: 14, ...MUTED, alignSelf: "flex-start" }}>
              <span>{AVAILABILITY}</span>
              <span>SDE @ GoRevive</span>
              <span>Noida · <Clock /> IST</span>
            </div>
            <h1 className="clash" style={{ fontWeight: 600, fontSize: "clamp(40px,6vw,96px)", lineHeight: 1.22, letterSpacing: "-0.01em", margin: 0 }}>
              <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0 .2em" }}><span className="rv">Hi, I’m Harsh Jha,</span>
                <span className="avatar rv" style={{ display: "inline-block", width: "1.45em", height: "1.45em", borderRadius: "50%", overflow: "hidden", flex: "none", transition: "transform .35s cubic-bezier(.3,1.6,.5,1)" }}>
                  <img src="/assets/harsh.webp" alt="Portrait of Harsh Jha" width="160" height="160" fetchPriority="high" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </span>
              </span>
              <span className="rv" style={{ display: "table" }}>a <RotatingWord /></span>
              <span className="rv" style={{ display: "table" }}>Engineer.</span>
            </h1>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: "34ch", margin: "0 0 .6em" }}>
            <dl style={{ display: "grid", gridTemplateColumns: "repeat(3,auto)", justifyContent: "start", columnGap: 32, margin: 0, whiteSpace: "nowrap" }}>
              {[["Projects here", String(all.length)], ["Years building", "3Yrs"], ["Years coding", "6Yrs"]].map(([k, v]) => (
                <div key={k} className="rv"><dt style={{ fontSize: 13, ...MUTED }}>{k}</dt><dd className="clash" style={{ margin: "2px 0 0", fontWeight: 600, fontSize: 36, lineHeight: 1.1 }}>{v}</dd></div>
              ))}
            </dl>
            <p className="rv" style={{ fontSize: 14, lineHeight: 1.6, margin: 0, ...MUTED }}>I build business software end to end — B2B platforms, billing, real-time tools and private AI.</p>
            {/* the three things a recruiter looks for first */}
            <div className="rv" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignSelf: "flex-start" }}>
              <a href={RESUME} target="_blank" rel="noopener" className="grow" style={{ ...ctaBtn, color: "var(--bg)", background: "var(--fg)", border: "1px solid var(--fg)" }}>Résumé ↗</a>
              <a href={`mailto:${EMAIL}`} className="case-link" style={ctaBtn}>Email</a>
              <a href={LINKEDIN} target="_blank" rel="noopener" className="case-link" style={ctaBtn}>LinkedIn ↗</a>
            </div>
          </div>
        </section>

        {/* logo wall */}
        <section aria-labelledby="brands-h" style={{ paddingTop: "clamp(24px,4vw,48px)" }}>
          <h2 id="brands-h" className="rv" style={{ fontWeight: 500, fontSize: 14, ...MUTED, margin: "0 0 16px" }}>Companies, clients &amp; products I’ve built for</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,170px),1fr))", gap: 12 }}>
            {BRANDS.map((b) => {
              const tileStyle = { display: "grid", placeItems: "center", height: 96, padding: "14px 20px", background: "#fff", border: "1px solid var(--line)", borderRadius: 10, textDecoration: "none", transition: "transform .25s ease,box-shadow .25s ease,border-color .25s ease" };
              return b.link
                ? <a key={b.name} href={b.link} target="_blank" rel="noopener" aria-label={b.name} title={b.name} className="brand rv" style={tileStyle}><BrandLogo b={b} /></a>
                : <div key={b.name} role="img" aria-label={b.name} title={b.name} className="rv" style={tileStyle}><BrandLogo b={b} /></div>;
            })}
          </div>
        </section>

        {/* flagship work (tier A) */}
        <section id="work" aria-labelledby="work-h" style={{ scrollMarginTop: 72, paddingTop: "clamp(40px,6vw,80px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "12px 32px", marginBottom: 28 }}>
            <h2 id="work-h" className="rv" style={H2}>Selected work</h2>
            <span className="rv" style={{ fontSize: 14, ...MUTED, paddingBottom: 14 }}>{selected.length} case studies · commerce, CRM, billing, real-time, AI, infrastructure and security</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "clamp(20px,3vw,32px)" }}>
            {selected.map((p, i) => <SelectedCase key={p.id} p={p} i={i} onOpen={openCase} />)}
          </div>
        </section>

        {/* professional projects (tier B) */}
        <section id="projects" aria-labelledby="projects-h" style={{ scrollMarginTop: 72, paddingTop: "clamp(72px,9vw,120px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "12px 32px" }}>
            <h2 id="projects-h" className="rv" style={H2}>More projects</h2>
            <span className="rv" style={{ fontSize: 14, ...MUTED, paddingBottom: 14 }}>{professional.length} professional builds · platforms, AI, real-time, infrastructure and client sites</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,320px),1fr))", gap: "48px 24px", marginTop: 28 }}>
            {professional.map((p) => card(p))}
          </div>
        </section>

        {/* about */}
        <section id="about" aria-labelledby="about-h" style={{ scrollMarginTop: 72, paddingTop: "clamp(72px,9vw,120px)", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "24px clamp(40px,6vw,96px)", alignItems: "start" }}>
          <h2 id="about-h" className="rv" style={H2}>About</h2>
          <div className="rv" style={{ display: "flex", flexDirection: "column", gap: 18, fontSize: 19, lineHeight: 1.6, maxWidth: "60ch" }}>
            <p>I’m Harsh Jha, a software engineer in Noida, India, currently a Software Development Engineer at GoRevive. I build business software end to end, from the data model and the API to the screens people use every day and the servers it all runs on.</p>
            <p style={MUTED}>Most of my work is for operating businesses: a refurbished-electronics wholesale platform, an ISP’s CRM, billing, support and remote-access tools, a private AI assistant that runs on local models, and websites for small companies. Alongside that I write small tools and libraries, such as a headless auth package and a transactional email service.</p>
            <p style={MUTED}>I studied computer applications (BCA) at IITM College of Engineering, Delhi, from 2022 to 2025.</p>
          </div>
        </section>

        {/* experience */}
        <section id="experience" aria-labelledby="experience-h" style={{ scrollMarginTop: 72, paddingTop: "clamp(72px,9vw,120px)" }}>
          <h2 id="experience-h" className="rv" style={{ ...H2, marginBottom: 20 }}>Experience</h2>
          {JOBS.map((j) => {
            const isOpen = !!jobOpen[j.id];
            return (
              <div key={j.id} className="rv" style={{ borderBottom: "1px solid var(--line)" }}>
                <h3 style={{ margin: 0 }}>
                  <button type="button" onClick={() => setJobOpen((s) => ({ ...s, [j.id]: !isOpen }))} aria-expanded={isOpen} aria-controls={"job-" + j.id}
                    style={{ fontFamily: "inherit", color: "inherit", textAlign: "left", width: "100%", background: "transparent", border: 0, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 24px", padding: "16px 8px", cursor: "pointer" }}>
                    {JOB_LOGO[j.id] && <JobLogo k={JOB_LOGO[j.id]} />}
                    <span style={{ flex: "1 1 280px", minWidth: 0 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 12, fontWeight: 500, fontSize: "clamp(24px,2.4vw,32px)", lineHeight: 1.2 }}>
                        {j.company}
                        {j.current && <span style={{ fontSize: 12, fontWeight: 500, background: "var(--fg)", color: "var(--bg)", borderRadius: 999, padding: "3px 10px" }}>Now</span>}
                      </span>
                      <span style={{ display: "block", fontWeight: 500, fontSize: 14, ...MUTED, marginTop: 2 }}>{j.role} | {j.place}</span>
                    </span>
                    <span style={{ fontSize: 15, ...MUTED, whiteSpace: "nowrap" }}>{j.dates}</span>
                    <span aria-hidden="true" style={{ flex: "none", width: 44, height: 44, display: "grid", placeItems: "center", fontSize: 22 }}>{isOpen ? "−" : "+"}</span>
                  </button>
                </h3>
                <ul id={"job-" + j.id} hidden={!isOpen} style={{ listStyle: "none", margin: 0, padding: "0 8px 24px", flexDirection: "column", gap: 8, maxWidth: 760, display: isOpen ? "flex" : "none" }}>
                  {j.points.map((pt) => <li key={pt} style={{ display: "flex", gap: 12, fontSize: 16, ...MUTED }}><span aria-hidden="true" style={{ flex: "none" }}>↳</span><span>{pt}</span></li>)}
                </ul>
              </div>
            );
          })}
        </section>

        {/* archive (tier C + search across everything) */}
        <section id="archive" aria-labelledby="archive-h" style={{ scrollMarginTop: 72, paddingTop: "clamp(72px,9vw,120px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "12px 32px" }}>
            <h2 id="archive-h" className="rv" style={H2}>Archive</h2>
            <span className="rv" style={{ fontSize: 14, ...MUTED, paddingBottom: 14 }}>Experiments, early projects and smaller builds</span>
          </div>
          <ul className="rv" style={{ marginTop: 24, borderTop: "1px solid var(--line)" }}>
            {early.map((p) => (
              <li key={p.id} style={{ borderBottom: "1px solid var(--line)" }}>
                <a href={projectPath(p)} onClick={inPlace(() => openCase(p.id))} className="row-link"
                  style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 24px", padding: "14px 8px", textDecoration: "none" }}>
                  <span style={{ fontWeight: 500, fontSize: 20, flex: "1 1 220px" }}>{p.title}</span>
                  <span style={{ fontSize: 14, ...MUTED, flex: "2 1 280px" }}>{p.summary}</span>
                  <span style={{ fontSize: 14, ...MUTED, whiteSpace: "nowrap" }}>{p.year}</span>
                </a>
              </li>
            ))}
          </ul>
          {/* practice clones: kept, but low-key so client work leads */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 24, fontSize: 14, ...MUTED }}>
            <span style={{ marginRight: 4 }}>Practice clones:</span>
            {CLONES.map((c) => (
              <a key={c.name} href={c.link} target="_blank" rel="noopener" className="chip-link" style={{ ...tag, fontSize: 13, padding: "2px 12px", textDecoration: "none", transition: "transform .2s ease,box-shadow .2s ease" }}>{c.name}</a>
            ))}
          </div>
          {!archiveOpen ? (
            <button type="button" className="rv" onClick={() => setArchiveOpen(true)} style={{ fontFamily: "inherit", marginTop: 32, fontWeight: 500, fontSize: 16, color: "var(--fg)", background: "transparent", border: "1px solid var(--line)", borderRadius: 999, padding: "14px 24px", cursor: "pointer" }}>Search and filter all {all.length} projects ↓</button>
          ) : (
            <>
          <div style={{ position: "sticky", top: 72, zIndex: 20, background: "var(--bg)", marginTop: 28, padding: "14px 0", borderBottom: "1px solid var(--line)", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px 24px" }}>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects or tech…" aria-label="Search projects" className="line-input"
                style={{ ...lineInput, fontSize: 18, flex: "1 1 240px", maxWidth: 380, minWidth: 0, padding: "8px 0" }} />
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 20px" }}>
                <div role="group" aria-label="Project type" style={{ display: "flex", gap: 6 }}>{opts(type, setType, ["All", ...types]).map((c) => pillBtn(c))}</div>
                <div role="group" aria-label="Year" style={{ display: "flex", gap: 6 }}>{opts(year, setYear, ["All", ...years]).map((c) => pillBtn(c))}</div>
                <button type="button" onClick={() => setTechOpen((o) => !o)} aria-expanded={techOpen} style={pill(tone(tech !== "All"))}>{tech === "All" ? "Stack " + (techOpen ? "▴" : "▾") : tech + " ✕"}</button>
              </div>
            </div>
            <div role="group" aria-label="Category" className="no-scrollbar" style={{ display: "flex", gap: 6, overflowX: "auto" }}>
              {opts(cat, setCat, ["All", ...cats], ["All work", ...cats]).map((c) => pillBtn(c))}
            </div>
            {techOpen && (
              <div role="group" aria-label="Technology" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {opts(tech, setTech, techOpts).map((c) => pillBtn(c))}
              </div>
            )}
          </div>

          <div role="status" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginTop: 20, fontSize: 14, ...MUTED }}>
            <span>{filtered ? `${list.length} of ${all.length} projects` : `All ${all.length} projects`}</span>
            {filtered && <button type="button" onClick={clearFilters} style={{ fontFamily: "inherit", fontSize: 14, fontWeight: 500, color: "var(--fg)", background: "transparent", border: 0, borderBottom: "1px solid currentColor", padding: "0 0 2px", cursor: "pointer" }}>Clear filters</button>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,320px),1fr))", gap: "48px 24px", marginTop: 24 }}>
            {list.map((p) => card(p))}
          </div>
          {list.length === 0 && (
            <div style={{ padding: "64px 0", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 }}>
              <div className="clash" style={{ fontWeight: 600, fontSize: 32, lineHeight: 1.15 }}>Nothing matches that.</div>
              <button type="button" onClick={clearFilters} style={{ fontFamily: "inherit", fontWeight: 500, fontSize: 15, color: "var(--fg)", background: "transparent", border: "1px solid var(--line)", borderRadius: 999, padding: "8px 16px", cursor: "pointer" }}>Clear filters</button>
            </div>
          )}
            </>
          )}
        </section>

        {/* stack */}
        <section aria-labelledby="stack-h" style={{ paddingTop: "clamp(72px,9vw,120px)" }}>
          <h2 id="stack-h" className="rv" style={{ ...H2, marginBottom: 28 }}>Stack</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))", gap: "28px 48px" }}>
            {STACK.map((s) => (
              <div key={s.label}>
                <h3 style={{ fontWeight: 500, fontSize: 14, ...MUTED, margin: "0 0 10px" }}>{s.label}</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{s.items.map((it) => <span key={it} style={tag}>{it}</span>)}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "24px 48px", marginTop: 56, paddingTop: 28, borderTop: "1px solid var(--line)" }}>
            {[["Leadership", "Technical Head, Playbeat Cultural Society — led a team of 4"], ["Hackathons", "Top 5 placement, multiple participations"], ["Education", "BCA, IITM College of Engineering, Delhi · 2022–25"]].map(([k, v]) => (
              <div key={k}><div style={{ fontWeight: 500, fontSize: 14, ...MUTED }}>{k}</div><div style={{ fontWeight: 500, fontSize: 20, marginTop: 6 }}>{v}</div></div>
            ))}
          </div>
        </section>

        {/* contact */}
        <section id="contact" aria-labelledby="contact-h" style={{ scrollMarginTop: 72, paddingTop: "clamp(96px,12vw,180px)", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "40px clamp(40px,6vw,96px)", alignItems: "start" }}>
          <div>
            <h2 id="contact-h" className="rv" style={{ ...H2, lineHeight: 1.05 }}>Let’s work together</h2>
            <p style={{ fontSize: 18, ...MUTED, margin: "20px 0 0", maxWidth: "40ch" }}>Have a product to build or a role to fill? Send a short brief — I reply within a day.</p>
            <button type="button" onClick={copyEmail} aria-label={copied ? "Email address copied" : `Copy email address ${EMAIL}`} style={{ fontFamily: "inherit", marginTop: 28, display: "inline-flex", alignItems: "center", gap: 12, fontWeight: 500, fontSize: 18, color: "var(--fg)", background: "transparent", border: 0, borderBottom: "1px solid var(--fg)", padding: "0 0 4px", cursor: "pointer" }}>{copied ? "Copied ✓" : EMAIL + " ⧉"}</button>
            <p style={{ fontSize: 16, margin: "16px 0 0", ...MUTED }}>or call / WhatsApp <a href={PHONE_HREF} style={{ color: "var(--fg)", borderBottom: "1px solid currentColor" }}>{PHONE}</a></p>
          </div>
          {!sent ? (
            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <input value={form.name} onChange={setField("name")} required placeholder="Your name" aria-label="Name" autoComplete="name" className="line-input" style={lineInput} />
              <input type="email" value={form.email} onChange={setField("email")} required placeholder="Email" aria-label="Email" autoComplete="email" className="line-input" style={lineInput} />
              <div role="group" aria-label="What are you looking for?" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {NEEDS.map((n) => {
                  const on = needs.includes(n);
                  return <button key={n} type="button" aria-pressed={on} onClick={() => setNeeds((s) => (on ? s.filter((x) => x !== n) : [...s, n]))} style={{ ...pill(tone(on)), fontSize: 15, padding: "8px 16px", flex: undefined, whiteSpace: undefined }}>{n}</button>;
                })}
              </div>
              <textarea value={form.msg} onChange={setField("msg")} rows={3} placeholder="Tell me about the project" aria-label="Message" className="line-input" style={{ ...lineInput, resize: "vertical" }} />
              {sendError && (
                <p role="alert" style={{ fontSize: 15, margin: 0, ...MUTED }}>
                  Couldn’t send that. <a href={mailtoHref()} style={{ textDecoration: "underline" }}>Open it in your mail app</a> or email {EMAIL}.
                </p>
              )}
              <button type="submit" disabled={sending} className="grow" style={{ opacity: sending ? 0.6 : 1, alignSelf: "flex-start", fontFamily: "inherit", display: "inline-flex", alignItems: "center", gap: 12, fontWeight: 500, fontSize: 16, color: "var(--bg)", background: "var(--fg)", border: 0, borderRadius: 999, padding: "16px 32px", cursor: "pointer", transition: "transform .3s ease" }}>{sending ? "Sending…" : CONTACT_ENDPOINT ? "Send brief" : "Open email draft"} <span aria-hidden="true">↗</span></button>
              {drafted && (
                <p role="status" style={{ fontSize: 15, lineHeight: 1.5, margin: 0, ...MUTED }}>
                  Your mail app should have opened with the brief. Nothing opened? Email {EMAIL} —{" "}
                  <button type="button" onClick={copyBrief} style={{ fontFamily: "inherit", fontSize: 15, fontWeight: 500, color: "var(--fg)", background: "transparent", border: 0, borderBottom: "1px solid currentColor", padding: 0, cursor: "pointer" }}>{briefCopied ? "Copied" : "Copy brief"}</button>
                </p>
              )}
            </form>
          ) : (
            <div role="status">
              <div className="clash" style={{ fontWeight: 600, fontSize: 36, lineHeight: 1.15 }}>Thanks, {(form.name || "friend").split(" ")[0]} {CONTACT_ENDPOINT ? "— got it. I’ll reply within a day." : "— your mail app has the brief ready."}</div>
              <button type="button" onClick={() => { setSent(false); setForm({ name: "", email: "", msg: "" }); setNeeds([]); }} style={{ fontFamily: "inherit", marginTop: 20, fontWeight: 500, fontSize: 15, color: "var(--fg)", background: "transparent", border: "1px solid var(--line)", borderRadius: 999, padding: "8px 16px", cursor: "pointer" }}>Write another</button>
            </div>
          )}
        </section>
      </main>

      <footer inert={bg} style={{ maxWidth: 1400, margin: "0 auto", padding: `clamp(120px,16vw,220px) ${PAD} 40px` }}>
        <div style={{ fontSize: 16 }}>Need more information about me? Here’s my <a href={RESUME} target="_blank" rel="noopener" style={MUTED}>↗ Résumé</a></div>
        <div className="clash" style={{ fontWeight: 500, fontSize: "clamp(40px,6vw,80px)", lineHeight: 1.2, ...MUTED, marginTop: "clamp(48px,8vw,96px)" }}>GitHub:</div>
        <a href={GITHUB} target="_blank" rel="noopener me" className="clash gh" style={{ display: "inline-block", fontWeight: 500, fontSize: "clamp(40px,6vw,80px)", lineHeight: 1.2, color: "var(--fg)", textDecoration: "none", transition: "letter-spacing .3s ease" }}>@harshjha047</a>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, marginTop: 64, fontSize: 13, ...MUTED }}>
          <span>© {new Date().getFullYear()} Harsh Jha</span>
          <span style={{ display: "flex", gap: 20 }}>
            <a href={LINKEDIN} target="_blank" rel="noopener me">LinkedIn</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener">Instagram</a>
            <a href={GITHUB} target="_blank" rel="noopener me">GitHub</a>
          </span>
          <span>Noida, India · <Clock /> IST</span>
        </div>
      </footer>

      {cs && (
        <div ref={dialog} data-lenis-prevent role="dialog" className="case-open" aria-modal="true" aria-label={cs.title} style={{ position: "fixed", inset: 0, zIndex: 60, background: "var(--bg)", color: "var(--fg)", overflow: "auto" }}>
          <div style={{ position: "sticky", top: 0, zIndex: 2, background: "var(--bg)" }}>
            <div style={{ maxWidth: 1400, margin: "0 auto", padding: `18px ${PAD}`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <button type="button" onClick={closeCase} className="ring-hover" style={{ fontFamily: "inherit", fontWeight: 500, fontSize: 15, color: "var(--fg)", background: "transparent", border: "1px solid var(--line)", borderRadius: 999, padding: "8px 16px", cursor: "pointer" }}>← Back</button>
              <span style={{ fontSize: 14, ...MUTED }}>{String(csIdx + 1).padStart(2, "0")} / {String(seq.length).padStart(2, "0")}</span>
              <button type="button" onClick={nextCase} style={{ fontFamily: "inherit", fontWeight: 500, fontSize: 15, color: "var(--bg)", background: "var(--fg)", border: 0, borderRadius: 999, padding: "9px 18px", cursor: "pointer" }}>Next →</button>
            </div>
          </div>
          <CaseArticle cs={cs} next={next} actions={(n) => <>
            <button type="button" onClick={() => { closeCase(); setTimeout(() => scrollToId("contact"), 120); }} style={bigBtn(true)}>Build something like this ↗</button>
            {n && <button type="button" onClick={nextCase} style={bigBtn(false)}>Next: {n.title}</button>}
          </>} />
        </div>
      )}
    </div>
  );
}
