export const metadata = { title: "Page not found | Harsh Jha", robots: { index: false } };

export default function NotFound() {
  return (
    <main style={{ fontFamily: "system-ui,sans-serif", maxWidth: 640, margin: "15vh auto", padding: "0 24px", lineHeight: 1.6 }}>
      <h1 style={{ fontSize: 40, margin: "0 0 12px" }}>Page not found</h1>
      <p>
        This page doesn’t exist. Try the <a href="/" style={{ textDecoration: "underline" }}>home page</a>, the{" "}
        <a href="/#work" style={{ textDecoration: "underline" }}>selected work</a> or the{" "}
        <a href="/#archive" style={{ textDecoration: "underline" }}>full archive</a>.
      </p>
    </main>
  );
}
