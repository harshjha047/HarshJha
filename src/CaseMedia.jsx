"use client";
/* Project visuals. Client component only because CaseImage swaps to a fallback when the screenshot fails to load. */
import { useState } from "react";
import { withBase, shotSrc } from "./ui.js";

/* How a project works, as a row of steps — used where there is no real screenshot to show */
export function Flow({ steps, big }) {
  return (
    <span className={big ? "flow big" : "flow"} role="img" aria-label={"How it works: " + steps.join(", then ")}>
      {steps.map((st, i) => <span key={st} aria-hidden="true" style={{ display: "contents" }}>{i > 0 && <i>→</i>}<b>{st}</b></span>)}
    </span>
  );
}

export function LogoTile({ src, big }) {
  return (
    <span style={{ position: "absolute", inset: 0, background: "#fff", display: "grid", placeItems: "center" }}>
      <img src={src} alt="" loading="lazy" decoding="async" className="thumb-img" style={{ maxWidth: big ? "40%" : "55%", maxHeight: "45%", objectFit: "contain" }} />
    </span>
  );
}

export function CaseImage({ cs }) {
  const [failed, setFailed] = useState(false);
  if (!cs.img && cs.flow) return <Flow steps={cs.flow} big />;
  if (!cs.img && cs.logo) return <LogoTile src={cs.logo} big />;
  const src = withBase(cs.img) || (cs.live ? shotSrc(cs.live, 1440) : null);
  if (src && !failed) {
    return <img src={src} alt={`${cs.title} — screenshot of the live site`} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }} />;
  }
  return <span aria-hidden="true" style={{ position: "absolute", left: 20, bottom: 16, fontFamily: "ui-monospace,Menlo,monospace", fontSize: 13, color: "#767676" }}>{cs.cat}</span>;
}
