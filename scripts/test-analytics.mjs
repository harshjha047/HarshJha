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
