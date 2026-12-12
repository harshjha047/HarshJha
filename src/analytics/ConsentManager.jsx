"use client";
/*
  Analytics consent banner and preferences. Rendered only when analytics is on (app/layout.jsx), after
  hydration, into the page's .pf root so it follows the current light/dark theme. Any element with
  data-consent-open (the footer's "Privacy preferences" button) reopens the preferences.
*/
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CONSENT_KEY, parseConsent, serializeConsent, applyConsent, clearCookies } from "./consent.js";

const NONE = { analytics: false, clarity: false };
const OPTIONS = [
  ["analytics", "Website analytics", "Google Analytics: which pages are visited and which links are used."],
  ["clarity", "Session recordings and heatmaps", "Microsoft Clarity: recordings of scrolling and clicks. The contact section is masked."],
];
const COPY = "I use analytics and session recordings to understand how visitors use my portfolio and improve their experience.";

const readStored = () => {
  try { return parseConsent(localStorage.getItem(CONSENT_KEY)); } catch { return null; }
};

export function ConsentManager() {
  const [view, setView] = useState(null); // null | "banner" | "prefs"
  const [choice, setChoice] = useState(NONE);
  const [host, setHost] = useState(null);
  const applied = useRef(null); // the choice already sent to GTM on this page (the <head> script sent the stored one)
  const opener = useRef(null);
  const panel = useRef(null);

  useEffect(() => {
    applied.current = readStored();
    setHost(document.querySelector(".pf") || document.body);
    if (!applied.current) setView("banner");
    const onClick = (e) => {
      const b = e.target instanceof Element ? e.target.closest("[data-consent-open]") : null;
      if (!b) return;
      opener.current = b;
      setChoice(applied.current || NONE);
      setView("prefs");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => { if (view === "prefs") panel.current?.focus(); }, [view]);

  const close = () => {
    setView(applied.current ? null : "banner");
    opener.current?.focus?.();
    opener.current = null;
  };

  const save = (next) => {
    const prev = applied.current;
    try { localStorage.setItem(CONSENT_KEY, serializeConsent(next)); } catch { /* storage unavailable: applies to this page only */ }
    applied.current = next;
    applyConsent(window, next, prev);
    const withdrawn = ["analytics", "clarity"].filter((k) => prev?.[k] && !next[k]);
    if (withdrawn.length) {
      if (withdrawn.includes("clarity") && typeof window.clarity === "function") {
        try {
          window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
          window.clarity("consent", false); // erases Clarity's cookies and stops tracking
        } catch { /* Clarity blocked or not loaded */ }
      }
      clearCookies(document, window.location.hostname, withdrawn);
      // a denied signal does not unload tags already running on this page (they could go on cookieless)
      window.location.reload();
      return;
    }
    setView(null);
    opener.current?.focus?.();
    opener.current = null;
  };

  if (!view || !host) return null;
  return createPortal(
    view === "banner" ? (
      <div className="consent" role="region" aria-label="Privacy preferences">
        <p>{COPY}</p>
        <div className="consent-actions">
          <button type="button" className="consent-btn" onClick={() => save({ analytics: true, clarity: true })}>Accept</button>
          <button type="button" className="consent-btn" onClick={() => save(NONE)}>Reject</button>
          <button type="button" className="consent-more" onClick={() => { setChoice(NONE); setView("prefs"); }}>Manage preferences</button>
        </div>
      </div>
    ) : (
      <form ref={panel} tabIndex={-1} className="consent" role="dialog" aria-labelledby="consent-h" data-lenis-prevent
        onKeyDown={(e) => { if (e.key === "Escape") close(); }}
        onSubmit={(e) => { e.preventDefault(); save(choice); }}>
        <h2 id="consent-h">Privacy preferences</h2>
        <p>{COPY}</p>
        {OPTIONS.map(([k, label, desc]) => (
          <label key={k} className="consent-opt">
            <input type="checkbox" name={k} checked={choice[k]} onChange={(e) => setChoice((c) => ({ ...c, [k]: e.target.checked }))} />
            <span><b>{label}</b><small>{desc}</small></span>
          </label>
        ))}
        <p className="consent-note">No advertising cookies are used.</p>
        <div className="consent-actions">
          <button type="submit" className="consent-btn">Save preferences</button>
          <button type="button" className="consent-more" onClick={close}>Cancel</button>
        </div>
      </form>
    ),
    host,
  );
}
