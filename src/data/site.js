/*
  Identity and page metadata: the single source for contact details, SEO metadata,
  JSON-LD, the sitemap and llms.txt. Only verified profiles go in `sameAs`.
*/

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://harshjha.dev").replace(/\/+$/, "");

export const PERSON = {
  name: "Harsh Jha",
  jobTitle: "Software Engineer",
  email: "hi@harshjha.dev",
  phone: "+91 87004 06878",
  phoneHref: "tel:+918700406878",
  image: "/assets/harsh.webp",
  locality: "Noida",
  region: "Uttar Pradesh",
  country: "IN",
  alumniOf: "IITM College of Engineering, Delhi",
  github: "https://github.com/harshjha047",
  linkedin: "https://www.linkedin.com/in/harsh-jha0047/",
  instagram: "https://www.instagram.com/harsh_jha0",
  sameAs: ["https://www.linkedin.com/in/harsh-jha0047/", "https://github.com/harshjha047"],
  knowsAbout: [
    "Software engineering", "Backend development", "Node.js", "React", "Next.js", "MongoDB", "PostgreSQL",
    "WebRTC", "Real-time systems", "Payment gateway integration", "Billing systems", "Local LLMs",
  ],
};

export const RESUME_PATH = "/Harsh-Jha-Resume.pdf";
export const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630 };

export const HOME_META = {
  title: "Harsh Jha — Software Engineer",
  description:
    "Harsh Jha is a software engineer in Noida, India, building business software end to end: B2B commerce and payments, CRM and billing systems, real-time support tools, private AI assistants and the infrastructure behind them.",
  ogDescription:
    "Software engineer building B2B commerce, CRM and billing systems, real-time support tools, private AI assistants and their infrastructure.",
};

export const absoluteUrl = (path) => SITE_URL + path;
export const projectPath = (p) => `/work/${p.slug}`;
export const isIndexable = (p) => p.tier !== "C";

export const projectMeta = (p) => {
  const title = `${p.title}${p.tier === "A" ? " — case study" : ""} | Harsh Jha`;
  const description = (p.metaDescription || p.summary).slice(0, 300);
  return { title, description };
};
