import { ANALYTICS_ENABLED, GTM_CSP } from "./src/analytics/gtm.js";

const isDev = process.env.NODE_ENV !== "production";
const contactEndpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ? new URL(process.env.NEXT_PUBLIC_CONTACT_ENDPOINT).origin : "";
const gtm = (kind) => (ANALYTICS_ENABLED ? " " + GTM_CSP[kind] : "");

/* Pages are static, so no per-request nonce: inline scripts are Next's own hydration data and the GTM consent defaults. */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${gtm("script")}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: https://s.wordpress.com https://*.wp.com${gtm("img")}`, // mshots screenshot fallback; redirects to s0.wp.com while generating
  "font-src 'self'",
  `connect-src 'self'${contactEndpoint ? " " + contactEndpoint : ""}${isDev ? " ws:" : ""}${gtm("connect")}`,
  "form-action 'self' mailto:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      ],
    }];
  },
};

export default nextConfig;
