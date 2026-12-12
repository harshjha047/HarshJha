/*
  Analytics consent: the stored choice and what it sends to GTM and Clarity.
  parseConsent, applyConsent and cleanUrl must stay self-contained (no outside references):
  gtm.js inlines their source into the <head> script that runs before GTM loads.
*/
export const CONSENT_KEY = "hj-consent";
export const CONSENT_VERSION = 1;

/* Stored value -> { analytics, clarity }, or null when missing, malformed or from an older version */
export function parseConsent(raw) {
  try {
    var c = JSON.parse(raw);
    if (!c || c.v !== 1 || typeof c.analytics !== "boolean" || typeof c.clarity !== "boolean") return null;
    return { analytics: c.analytics, clarity: c.clarity };
  } catch {
    return null;
  }
}

export const serializeConsent = (c) => JSON.stringify({ v: CONSENT_VERSION, analytics: !!c.analytics, clarity: !!c.clarity });

/*
  Sends a choice to Consent Mode (ads always denied) and Clarity's Consent API. The *_consent_granted
  events fire only when a permission becomes active: on every page load for a returning visitor
  (prev is null), or once when it is granted. GTM uses them to fire the GA4 and Clarity tags.
*/
export function applyConsent(w, c, prev) {
  var dl = (w.dataLayer = w.dataLayer || []);
  function gtag() { dl.push(arguments); }
  gtag("consent", "update", {
    analytics_storage: c.analytics ? "granted" : "denied",
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  });
  if (c.clarity) {
    // Clarity's own queue stub: calls made before its script loads are replayed when it does
    w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
    w.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  }
  if (c.analytics && !(prev && prev.analytics)) dl.push({ event: "analytics_consent_granted" });
  if (c.clarity && !(prev && prev.clarity)) dl.push({ event: "clarity_consent_granted" });
}

/* Path to show instead of href with every query parameter except utm_* removed, or null when nothing changes */
export function cleanUrl(href) {
  var u = new URL(href), drop = [];
  u.searchParams.forEach(function (_, k) { if (!/^utm_(source|medium|campaign|term|content)$/.test(k)) drop.push(k); });
  if (!drop.length) return null;
  drop.forEach(function (k) { u.searchParams.delete(k); });
  return u.pathname + u.search + u.hash;
}

/* First-party analytics cookies set by GA4 and Clarity */
const COOKIE_RE = { analytics: /^(_ga|_ga_.+|_gid|_gat.*)$/, clarity: /^(_clck|_clsk)$/ };

/* Deletes the cookies of each withdrawn permission, on this host and every parent domain they may be set on */
export function clearCookies(doc, host, kinds) {
  const names = doc.cookie.split(";").map((s) => s.split("=")[0].trim()).filter((n) => kinds.some((k) => COOKIE_RE[k].test(n)));
  const parts = host.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push("; domain=." + parts.slice(i).join("."));
  for (const n of names) for (const d of domains) doc.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  return names;
}
