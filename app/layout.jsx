import { PERSON, HOME_META, SITE_URL, OG_IMAGE } from "../src/data/site.js";
import "../src/index.css";
import "../src/portfolio.css";

/* Site-wide defaults; each page overrides title, description, canonical and OG fields. */
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: HOME_META.title,
  description: HOME_META.description,
  applicationName: PERSON.name,
  authors: [{ name: PERSON.name, url: SITE_URL }],
  creator: PERSON.name,
  icons: { icon: { url: PERSON.image, type: "image/webp" } },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: { type: "website", siteName: PERSON.name, locale: "en_IN", images: [{ ...OG_IMAGE, alt: "Harsh Jha — Software Engineer" }] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  alternates: { types: { "text/plain": "/llms.txt" } },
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
      </head>
      <body>{children}</body>
    </html>
  );
}
