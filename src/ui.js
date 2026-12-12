/* Style tokens and small helpers shared by the interactive portfolio and the static project pages. */
export const THEMES = {
  light: { "--bg": "#ffffff", "--fg": "#000000", "--muted": "#6b6b6b", "--line": "rgba(0,0,0,.12)", "--soft": "#f4f4f4" },
  dark: { "--bg": "#111111", "--fg": "#ffffff", "--muted": "#9a9a9a", "--line": "rgba(255,255,255,.16)", "--soft": "#1b1b1b" },
};
export const shotSrc = (u, w = 960) => "https://s.wordpress.com/mshots/v1/" + encodeURIComponent(u) + `?w=${w}&h=${Math.round(w * 0.625)}`;
export const withBase = (src) => (src && src.startsWith("assets/") ? "/" + src : src);
export const byOrder = (a, b) => (a.order || 99) - (b.order || 99);
export const PAD = "clamp(20px,4.5vw,64px)";
export const MUTED = { color: "var(--muted)" };
export const LABEL = { fontWeight: 500, fontSize: 14, color: "var(--muted)", margin: "0 0 12px" };
export const tag = { fontWeight: 500, fontSize: 15, border: "1px solid var(--line)", borderRadius: 4, padding: "4px 14px" };
export const caseLink = { fontWeight: 500, fontSize: 15, border: "1px solid var(--line)", borderRadius: 999, padding: "8px 16px", textDecoration: "none" };
export const bigBtn = (solid) => ({ fontFamily: "inherit", fontWeight: 500, fontSize: 16, color: solid ? "var(--bg)" : "var(--fg)", background: solid ? "var(--fg)" : "transparent", border: solid ? 0 : "1px solid var(--line)", borderRadius: 999, padding: "16px 28px", cursor: "pointer", textDecoration: "none", display: "inline-block" });
