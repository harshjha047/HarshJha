import Portfolio from "../src/Portfolio.jsx";
import JsonLd from "../src/seo/JsonLd.jsx";
import { homeJsonLd } from "../src/seo/structured-data.js";
import { HOME_META } from "../src/data/site.js";

export const metadata = {
  alternates: { canonical: "/" },
  openGraph: { title: HOME_META.title, description: HOME_META.ogDescription, url: "/" },
  twitter: { title: HOME_META.title, description: HOME_META.ogDescription },
};

export default function HomePage() {
  return (
    <>
      <link rel="preload" href="/assets/harsh.webp" as="image" fetchPriority="high" />
      <JsonLd data={homeJsonLd()} />
      <Portfolio />
    </>
  );
}
