"use client";
/* One delegated listener for all tracked links, so server-rendered pages (CaseArticle) need no client code */
import { useEffect } from "react";
import { RESUME_PATH } from "../data/site.js";
import { trackEvent, classifyLink, linkLocation } from "./events.js";

export function TrackLinks() {
  useEffect(() => {
    const onClick = (e) => {
      if (e.type === "auxclick" && e.button !== 1) return; // middle-click opens the link too; right-click does not
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!a) return;
      const hit = classifyLink({
        href: a.getAttribute("href"),
        track: a.dataset.track,
        linkKind: a.dataset.link,
        project: a.closest("[data-project]")?.dataset.project,
        location: linkLocation(a),
        resumePath: RESUME_PATH,
      });
      if (hit) trackEvent(...hit);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);
  return null;
}
