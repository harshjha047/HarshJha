/* global process -- build-time env, read on the server and in next.config.mjs */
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

/* EEA, UK and Switzerland: analytics storage is denied by default (cookieless pings only) */
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
  "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

/*
  Consent Mode v2 defaults. Must run before GTM loads, so it is an inline script in <head>.
  Ads are denied everywhere; a future consent banner only needs to call gtag('consent', 'update', ...).
*/
export const CONSENT_DEFAULTS_SCRIPT = `(function(w){w.dataLayer=w.dataLayer||[];function g(){w.dataLayer.push(arguments)}
g('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
g('consent','default',{analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)}});
g('set','ads_data_redaction',true);})(window);`;

/* Minimum CSP additions for GTM and GA4 tags loaded through it (Google's tag-platform CSP guide) */
export const GTM_CSP = {
  script: "https://www.googletagmanager.com",
  img: "https://*.google-analytics.com https://*.googletagmanager.com",
  connect: "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
};
