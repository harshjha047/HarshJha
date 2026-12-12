/*
  Custom GTM events. They go to window.dataLayer, which exists only when GTM is enabled
  (see src/analytics/gtm.js), so every call is a no-op in development and when tracking is off.
  Only the parameters in PARAMS are ever sent: no form contents, names, emails or phone numbers.
*/
const PARAMS = ["project_name", "project_id", "link_location", "link_type", "method"];

export function trackEvent(event, params = {}) {
  const dataLayer = typeof window !== "undefined" ? window.dataLayer : undefined;
  if (!Array.isArray(dataLayer)) return;
  // GTM keeps one merged data model: set every parameter so one event's context never leaks into the next
  const payload = { event };
  for (const key of PARAMS) payload[key] = params[key];
  try { dataLayer.push(payload); } catch { /* tracking must never break the page */ }
}

const STORE_LINKS = { live: "website", play: "google_play", ios: "app_store", ms: "microsoft_store" };

/* Maps a clicked link to [event, params], or null when it is not tracked. Pure, so it is unit-tested. */
export function classifyLink({ href = "", track, linkKind, project, location, resumePath }) {
  const ctx = { project_name: project, link_location: location };
  if (track) return [track, ctx];
  if (STORE_LINKS[linkKind]) return ["project_live_click", { ...ctx, link_type: STORE_LINKS[linkKind] }];
  if (href.startsWith("mailto:")) return ["email_click", { ...ctx, method: "mailto" }];
  if (href.startsWith("tel:")) return ["phone_click", ctx];
  let url;
  try { url = new URL(href, "https://local.invalid"); } catch { return null; }
  if (url.pathname === resumePath) return ["resume_download", ctx];
  if (url.hostname === "github.com") return ["github_click", { ...ctx, link_type: project ? "project_repo" : "profile" }];
  if (/(^|\.)linkedin\.com$/.test(url.hostname)) return ["linkedin_click", ctx];
  return null;
}

/* Where on the page a link sits: "project" inside a case study, else the section id, nav or footer */
export function linkLocation(el) {
  const area = el.closest("[data-project],nav,footer,section");
  if (!area) return "page";
  if (area.hasAttribute("data-project")) return "project";
  if (area.localName !== "section") return area.localName;
  return area.id || area.getAttribute("aria-labelledby")?.replace(/-h$/, "") || "hero";
}
