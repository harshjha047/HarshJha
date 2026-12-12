import { GoogleTagManager } from "@next/third-parties/google";
import { PERSON, SITE_URL } from "../src/data/site.js";
import { GTM_ID, ANALYTICS_ENABLED, CONSENT_DEFAULTS_SCRIPT } from "../src/analytics/gtm.js";
import { TrackLinks } from "../src/analytics/TrackLinks.jsx";
import { ConsentManager } from "../src/analytics/ConsentManager.jsx";
import "../src/index.css";
import "../src/portfolio.css";

/* Site-wide fields only. Title, description, canonical, robots and social tags come from src/seo/metadata.js per page. */
export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: PERSON.name,
  authors: [{ name: PERSON.name, url: SITE_URL }],
  creator: PERSON.name,
  icons: { icon: { url: PERSON.image, type: "image/webp" } },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the inline script below adds the "js" class before React hydrates
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Lets CSS hide scroll-reveal blocks only when JavaScript will reveal them again */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
        <link rel="preload" href="/assets/ClashDisplay-Variable.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/assets/Switzer-Variable.woff2" as="font" type="font/woff2" crossOrigin="" />
        {/* Consent defaults (and a returning visitor's saved choice) must be in the dataLayer before GTM loads */}
        {ANALYTICS_ENABLED && <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULTS_SCRIPT }} />}
      </head>
      {/* Loads gtm.js once, after hydration; the root layout never remounts */}
      {ANALYTICS_ENABLED && <GoogleTagManager gtmId={GTM_ID} />}
      <body>{children}{ANALYTICS_ENABLED && <><TrackLinks /><ConsentManager /></>}</body>
    </html>
  );
}
