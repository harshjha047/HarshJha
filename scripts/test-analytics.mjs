/* Unit checks for the GTM event helper: `npm run test:analytics` */
import assert from "node:assert/strict";
import { classifyLink, trackEvent } from "../src/analytics/events.js";

const resumePath = "/Harsh-Jha-Resume.pdf";
const c = (o) => classifyLink({ resumePath, location: "footer", ...o });

assert.deepEqual(c({ href: "/Harsh-Jha-Resume.pdf" }), ["resume_download", { project_name: undefined, link_location: "footer" }]);
assert.equal(c({ href: "mailto:hi@example.com" })[0], "email_click");
assert.equal(c({ href: "tel:+910000000000" })[0], "phone_click");
assert.deepEqual(c({ href: "https://github.com/x", project: "App" }), ["github_click", { project_name: "App", link_location: "footer", link_type: "project_repo" }]);
assert.equal(c({ href: "https://github.com/x" })[1].link_type, "profile");
assert.equal(c({ href: "https://www.linkedin.com/in/x/" })[0], "linkedin_click");
assert.equal(c({ href: "https://notlinkedin.com/" }), null);
assert.deepEqual(c({ href: "https://app.example", linkKind: "live", project: "App" }), ["project_live_click", { project_name: "App", link_location: "footer", link_type: "website" }]);
assert.equal(c({ href: "https://play.google.com/x", linkKind: "play" })[1].link_type, "google_play");
assert.equal(c({ href: "mailto:x@y.z?body=secret", track: "contact_draft_open" })[0], "contact_draft_open");
assert.equal(c({ href: "/work/some-project" }), null);
assert.equal(c({ href: "https://example.com/" }), null);

// no dataLayer (development, tracking off): nothing happens, nothing throws
globalThis.window = {};
trackEvent("resume_download", { link_location: "footer" });

// only allow-listed parameters are sent, and every one is reset on each event
window.dataLayer = [];
trackEvent("email_click", { link_location: "contact", method: "copy", email: "hi@example.com", message: "form text" });
trackEvent("linkedin_click", { link_location: "footer" });
assert.deepEqual(window.dataLayer[0], { event: "email_click", project_name: undefined, project_id: undefined, link_location: "contact", link_type: undefined, method: "copy" });
assert.equal(window.dataLayer[1].method, undefined);
assert.ok(!JSON.stringify(window.dataLayer).includes("example.com"));

console.log("analytics helper: all checks passed");

/* ---------- consent ---------- */
import vm from "node:vm";
import { CONSENT_KEY, CONSENT_VERSION, parseConsent, serializeConsent, applyConsent, commitConsent, cleanUrl, clearCookies } from "../src/analytics/consent.js";

// stored value: only the two choices and the version; anything else means "ask again"
assert.deepEqual(parseConsent(serializeConsent({ analytics: true, clarity: false })), { analytics: true, clarity: false });
assert.deepEqual(JSON.parse(serializeConsent({ analytics: 1, clarity: 0 })), { v: CONSENT_VERSION, analytics: true, clarity: false });
for (const bad of [null, "", "{", "[]", '{"v":2,"analytics":true,"clarity":true}', '{"v":1,"analytics":"yes","clarity":true}', '{"v":1,"analytics":true}'])
  assert.equal(parseConsent(bad), null, `rejects ${bad}`);

const consentCalls = (dl) => JSON.parse(JSON.stringify(dl.filter((m) => m[0] === "consent").map((m) => [m[1], m[2]])));
const events = (dl) => [...dl.filter((m) => m.event).map((m) => m.event)];
const run = (c, prev) => { const w = {}; applyConsent(w, c, prev); return w; };
const ADS_DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };

// matrix: accept all, reject all, analytics only, Clarity only (prev null = fresh choice or returning visitor)
let w = run({ analytics: true, clarity: true }, null);
assert.deepEqual(consentCalls(w.dataLayer), [["update", { analytics_storage: "granted", ...ADS_DENIED }]]);
assert.deepEqual(events(w.dataLayer), ["analytics_consent_granted", "clarity_consent_granted"]);
assert.deepEqual([...w.clarity.q[0]], ["consentv2", { ad_Storage: "denied", analytics_Storage: "granted" }]);

w = run({ analytics: false, clarity: false }, null);
assert.deepEqual(consentCalls(w.dataLayer), [["update", { analytics_storage: "denied", ...ADS_DENIED }]]);
assert.deepEqual(events(w.dataLayer), []);
assert.equal(w.clarity, undefined, "rejecting never creates the Clarity queue");

w = run({ analytics: true, clarity: false }, null);
assert.deepEqual(events(w.dataLayer), ["analytics_consent_granted"]);
assert.equal(w.clarity, undefined);

w = run({ analytics: false, clarity: true }, null);
assert.equal(consentCalls(w.dataLayer)[0][1].analytics_storage, "denied");
assert.deepEqual(events(w.dataLayer), ["clarity_consent_granted"]);

// saving again with a permission already active on the page does not fire its tag a second time
w = run({ analytics: true, clarity: true }, { analytics: true, clarity: false });
assert.deepEqual(events(w.dataLayer), ["clarity_consent_granted"]);
w = run({ analytics: false, clarity: true }, { analytics: false, clarity: true });
assert.deepEqual(events(w.dataLayer), [], "Clarity already active: no second clarity_consent_granted");
// an existing Clarity (loaded by GTM) receives the call directly
const seen = []; w = { clarity: (...a) => seen.push(a) };
applyConsent(w, { analytics: false, clarity: true }, null);
assert.deepEqual(seen, [["consentv2", { ad_Storage: "denied", analytics_Storage: "granted" }]]);

// only utm_* parameters survive; the hash and path are kept
assert.equal(cleanUrl("https://harshjha.dev/work/x?email=a%40b.c&utm_source=li&name=Bob#top"), "/work/x?utm_source=li#top");
assert.equal(cleanUrl("https://harshjha.dev/?utm_medium=social"), null);
assert.equal(cleanUrl("https://harshjha.dev/"), null);

// withdrawal deletes only that permission's cookies, on the host and its parent domains
const jar = { writes: [], cookie: "" };
const doc = { get cookie() { return "_ga=1; _ga_ABC=2; _clck=3; _clsk=4; pf-theme=dark"; }, set cookie(v) { jar.writes.push(v); } };
assert.deepEqual(clearCookies(doc, "www.harshjha.dev", ["clarity"]), ["_clck", "_clsk"]);
assert.ok(jar.writes.some((v) => v.startsWith("_clck=;") && v.endsWith("domain=.harshjha.dev")));
assert.ok(!jar.writes.some((v) => v.startsWith("_ga") || v.startsWith("pf-theme")));
assert.deepEqual(clearCookies(doc, "harshjha.dev", ["analytics"]), ["_ga", "_ga_ABC"]);

/* the real <head> script, as production renders it, run before "GTM" in a sandbox */
process.env.NODE_ENV = "production";
process.env.NEXT_PUBLIC_GTM_ID = "GTM-TEST0000";
delete process.env.VERCEL_ENV;
const gtm = await import("../src/analytics/gtm.js");
assert.equal(gtm.ANALYTICS_ENABLED, true);
const boot = ({ stored, href = "https://harshjha.dev/", storageThrows = false } = {}) => {
  const replaced = [], classes = [];
  const win = {
    location: { href },
    history: { state: null, replaceState: (s, t, u) => replaced.push(u) },
    document: { documentElement: { classList: { add: (c) => classes.push(c) } } },
    localStorage: { getItem: (k) => { if (storageThrows) throw new Error("blocked"); return k === CONSENT_KEY ? stored ?? null : null; } },
  };
  vm.runInNewContext(gtm.CONSENT_DEFAULTS_SCRIPT, { window: win, URL, JSON });
  return { win, replaced, classes };
};
const DENIED_ALL = { analytics_storage: "denied", ...ADS_DENIED };

// first visit: everything denied, no tag events, no Clarity
let b = boot();
assert.deepEqual(consentCalls(b.win.dataLayer), [["default", DENIED_ALL]]);
assert.deepEqual(events(b.win.dataLayer), []);
assert.equal(b.win.clarity, undefined);
assert.deepEqual(b.classes, ["consent-on"]);
assert.deepEqual(b.replaced, []);

// returning visitor: the saved choice is replayed after the default and before GTM's own messages
b = boot({ stored: serializeConsent({ analytics: false, clarity: true }) });
assert.deepEqual(consentCalls(b.win.dataLayer), [["default", DENIED_ALL], ["update", { analytics_storage: "denied", ...ADS_DENIED }]]);
assert.deepEqual(events(b.win.dataLayer), ["clarity_consent_granted"]);
assert.equal(b.win.clarity.q.length, 1);
b = boot({ stored: serializeConsent({ analytics: false, clarity: false }) });
assert.deepEqual(events(b.win.dataLayer), [], "a saved rejection survives reloads");

// broken or blocked storage falls back to the denied defaults
for (const opts of [{ stored: "garbage" }, { storageThrows: true }]) {
  b = boot(opts);
  assert.deepEqual(consentCalls(b.win.dataLayer), [["default", DENIED_ALL]]);
  assert.deepEqual(events(b.win.dataLayer), []);
}

// personal data in the landing URL is gone before any tag could read it
b = boot({ href: "https://harshjha.dev/work/x?email=hi%40example.com&utm_campaign=cv" });
assert.deepEqual(b.replaced, ["/work/x?utm_campaign=cv"]);

// returning visitor who accepted everything: each tag event once per page load
b = boot({ stored: serializeConsent({ analytics: true, clarity: true }) });
assert.deepEqual(events(b.win.dataLayer), ["analytics_consent_granted", "clarity_consent_granted"]);

/* saving on the page (commitConsent): revocations apply now, new grants wait for the reload */
const page = ({ prev = null, storage = "ok", cookie = "" } = {}) => {
  const store = new Map(prev ? [[CONSENT_KEY, serializeConsent(prev)]] : []);
  const writes = [];
  const w = {
    location: { hostname: "harshjha.dev" },
    document: { get cookie() { return cookie; }, set cookie(v) { writes.push(v); } },
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => { if (storage !== "ok") throw new Error("QuotaExceeded"); store.set(k, v); },
      removeItem: (k) => { if (storage === "blocked") throw new Error("SecurityError"); store.delete(k); },
    },
  };
  if (prev) applyConsent(w, prev, null); // what this page's <head> script already did
  const mark = (w.dataLayer || []).length;
  const save = (next) => {
    const reload = commitConsent(w, next, prev);
    const dl = (w.dataLayer || []).slice(mark);
    return { reload, events: events(dl), consent: consentCalls(dl), stored: store.get(CONSENT_KEY) ?? null, writes };
  };
  return { w, save };
};
const A = { analytics: true, clarity: false }, C = { analytics: false, clarity: true };
const ALL = { analytics: true, clarity: true }, NONE = { analytics: false, clarity: false };

// analytics only -> Clarity only: GA4 revoked now, Clarity only after the reload, exactly once
let p = page({ prev: A, cookie: "_ga=1; _ga_X=2; pf-theme=dark" });
let r = p.save(C);
assert.equal(r.reload, true);
assert.equal(r.stored, serializeConsent(C), "saved before the reload");
assert.deepEqual(r.events, [], "no clarity_consent_granted before the reload");
assert.deepEqual(r.consent, [["update", { analytics_storage: "denied", ...ADS_DENIED }]]);
assert.equal(p.w.clarity, undefined, "Clarity not started before the reload");
assert.ok(r.writes.some((s) => s.startsWith("_ga=;")) && r.writes.some((s) => s.startsWith("_ga_X=;")));
assert.deepEqual(events(boot({ stored: r.stored }).win.dataLayer), ["clarity_consent_granted"]);

// Clarity only -> analytics only: Clarity stopped now, GA4 only after the reload, exactly once
p = page({ prev: C, cookie: "_clck=1" });
r = p.save(A);
assert.equal(r.reload, true);
assert.deepEqual(r.events, []);
assert.deepEqual(r.consent, [["update", { analytics_storage: "denied", ...ADS_DENIED }]]);
assert.deepEqual(JSON.parse(JSON.stringify(p.w.clarity.q.slice(1).map((a) => [...a]))), [
  ["consentv2", { ad_Storage: "denied", analytics_Storage: "denied" }], ["consent", false]]);
assert.ok(r.writes.some((s) => s.startsWith("_clck=;")));
assert.deepEqual(events(boot({ stored: r.stored }).win.dataLayer), ["analytics_consent_granted"]);

// full withdrawal: both revoked, nothing granted after the reload
p = page({ prev: ALL });
r = p.save(NONE);
assert.equal(r.reload, true);
assert.deepEqual(r.events, []);
assert.deepEqual(events(boot({ stored: r.stored }).win.dataLayer), []);

// grants with nothing withdrawn apply on this page, without a reload, once
r = page().save(ALL);
assert.equal(r.reload, false);
assert.deepEqual(r.events, ["analytics_consent_granted", "clarity_consent_granted"]);
r = page({ prev: A }).save(ALL);
assert.equal(r.reload, false);
assert.deepEqual(r.events, ["clarity_consent_granted"]);
r = page({ prev: C }).save(C);
assert.equal(r.reload, false, "re-saving the same choice does not reload");
assert.deepEqual(r.events, []);
r = page().save(NONE);
assert.equal(r.reload, false, "first-visit Reject does not reload");
assert.deepEqual(r.events, []);

// storage full: the old grant is removed, so the reload falls back to the denied defaults
p = page({ prev: ALL, storage: "full" });
r = p.save(C);
assert.equal(r.reload, true);
assert.equal(r.stored, null);
assert.deepEqual(r.events, []);
assert.deepEqual(events(boot({ stored: r.stored }).win.dataLayer), []);
// storage fully blocked: still revokes and reloads, never throws
r = page({ prev: ALL, storage: "blocked" }).save(A);
assert.equal(r.reload, true);
assert.deepEqual(r.events, []);
r = page({ storage: "blocked" }).save(ALL);
assert.equal(r.reload, false, "grant with blocked storage applies to this page only");
assert.deepEqual(r.events, ["analytics_consent_granted", "clarity_consent_granted"]);

/* production CSP: Clarity and GA4 allowed, nothing broader */
const { default: config } = await import("../next.config.mjs");
const csp = (await config.headers())[0].headers.find((h) => h.key === "Content-Security-Policy").value;
const dir = Object.fromEntries(csp.split("; ").map((d) => { const [k, ...v] = d.split(" "); return [k, v]; }));
assert.deepEqual(dir["default-src"], ["'self'"]);
for (const [k, srcs] of Object.entries({ "script-src": ["https://www.clarity.ms", "https://scripts.clarity.ms"], "connect-src": ["https://*.clarity.ms"], "img-src": ["https://*.clarity.ms", "https://c.bing.com"] }))
  for (const s of srcs) assert.ok(dir[k].includes(s), `${k} allows ${s}`);
assert.ok(!csp.includes("unsafe-eval"), "no unsafe-eval in production");
for (const srcs of Object.values(dir)) for (const s of srcs) assert.ok(!/^(\*|https?:|https?:\/\/\*|data:\*?)$/.test(s) || s === "data:", `no unrestricted source: ${s}`);

console.log("consent: all checks passed");
