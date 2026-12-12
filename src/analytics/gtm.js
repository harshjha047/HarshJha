/* global process -- build-time env, read on the server and in next.config.mjs */
import { CONSENT_KEY, parseConsent, applyConsent, cleanUrl } from "./consent.js";
/*
  Google Tag Manager switch, shared by app/layout.jsx (renders it) and next.config.mjs (CSP).
  On only for production builds of the production deployment (not `next dev`, not Vercel preview
  builds) and only with a well-formed NEXT_PUBLIC_GTM_ID.
*/
export const GTM_ID = (process.env.NEXT_PUBLIC_GTM_ID || "").trim();

export const ANALYTICS_ENABLED =
  process.env.NODE_ENV === "production" &&
  (process.env.VERCEL_ENV || "production") === "production" &&
  /^GTM-[A-Z0-9]{4,12}$/.test(GTM_ID);

/*
  Runs in <head> before GTM loads. Everything is denied by default, everywhere; a saved choice is
  replayed before any tag can fire, and URL parameters other than utm_* are dropped so they never
  reach GA4 or Clarity. The consent-on class shows the footer's "Privacy preferences" button.
*/
export const CONSENT_DEFAULTS_SCRIPT = `(function(w){var dl=w.dataLayer=w.dataLayer||[];function g(){dl.push(arguments)}
g('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
g('set','ads_data_redaction',true);
w.document.documentElement.classList.add('consent-on');
try{var p=(${cleanUrl})(w.location.href);if(p)w.history.replaceState(w.history.state,'',p)}catch(e){}
var c=null;try{c=(${parseConsent})(w.localStorage.getItem(${JSON.stringify(CONSENT_KEY)}))}catch(e){}
if(c)(${applyConsent})(w,c,null);})(window);`;

/*
  Minimum CSP additions for the tags GTM loads: GA4 (Google's tag-platform CSP guide) and Microsoft
  Clarity (its tag at www.clarity.ms loads scripts.clarity.ms, sends to [a-z].clarity.ms, syncs via c.bing.com)
*/
export const GTM_CSP = {
  script: "https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms",
  img: "https://*.google-analytics.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com",
  connect: "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.clarity.ms",
};
