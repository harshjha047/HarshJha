/*
  Identity and page metadata, shared by the app (client-side title updates)
  and scripts/prerender.mjs (static HTML, sitemap, JSON-LD).
  Only verified profiles go in `sameAs`.
*/

export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://harsh-jha.vercel.app").replace(/\/+$/, "");

export const PERSON = {
  name: "Harsh Jha",
  jobTitle: "Software Engineer",
  email: "harshjha.00004@gmail.com",
  image: "/assets/harsh.webp",
  locality: "Noida",
  region: "Uttar Pradesh",
  country: "IN",
  alumniOf: "IITM College of Engineering, Delhi",
  github: "https://github.com/harshjha047",
  linkedin: "https://www.linkedin.com/in/harsh-jha0047/",
  sameAs: ["https://www.linkedin.com/in/harsh-jha0047/", "https://github.com/harshjha047"],
  knowsAbout: [
    "Software engineering", "Backend development", "Node.js", "React", "Next.js", "MongoDB", "PostgreSQL",
    "WebRTC", "Real-time systems", "Payment gateway integration", "Billing systems", "Local LLMs",
  ],
};

export const HOME_META = {
  title: "Harsh Jha — Software Engineer",
  description:
    "Harsh Jha is a software engineer in Noida, India, building business software end to end: B2B commerce and payments, CRM and billing systems, real-time support tools, private AI assistants and the infrastructure behind them.",
  ogDescription:
    "Software engineer building B2B commerce, CRM and billing systems, real-time support tools, private AI assistants and their infrastructure.",
};

export const projectPath = (p) => `/work/${p.slug}`;

export const projectMeta = (p) => {
  const title = `${p.title}${p.tier === "A" ? " — case study" : ""} | Harsh Jha`;
  const description = (p.metaDescription || p.summary).slice(0, 300);
  return { title, description };
};
