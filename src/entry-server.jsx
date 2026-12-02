/* eslint-disable react-refresh/only-export-components -- build-time entry, never hot-reloaded */
/* Build-time only: imported by scripts/prerender.mjs to turn the app into static HTML. Never shipped to browsers. */
import { renderToString } from "react-dom/server";
import Portfolio, { StaticProjectPage } from "./Portfolio.jsx";

export const renderHome = () => renderToString(<Portfolio />);
export const renderProject = (project) => renderToString(<StaticProjectPage project={project} />);

export { WORK } from "./data/portfolio.js";
export { SITE_URL, PERSON, HOME_META, projectMeta, projectPath } from "./data/site.js";
