/* Escapes "<" so no string in the data can close the <script> tag early (XSS-safe JSON-LD). */
export default function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
