import { getLocale } from "../i18n/index.js";
import { parseCase } from "./parseCase.js";
import { findPoster } from "./poster.js";

const VIDEO_RE = /\.(mp4|webm|mov)$/i;

const markdownModules = import.meta.glob("/content/cases/*/index{,.ru}.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

const assetModules = import.meta.glob(
  "/content/cases/*/**/*.{png,jpg,jpeg,gif,svg,webp,mp4,webm,mov,pdf,docx}",
  { eager: true, query: "?url", import: "default" }
);

function slugFromPath(path) {
  const parts = path.split("/");
  return parts[parts.indexOf("cases") + 1];
}

const assetsBySlug = {};
for (const [path, url] of Object.entries(assetModules)) {
  const slug = slugFromPath(path);
  const filename = path.split("/").at(-1);
  assetsBySlug[slug] ??= {};
  assetsBySlug[slug][filename] = url;
}

const casesByLocale = { en: {}, ru: {} };

for (const [path, raw] of Object.entries(markdownModules)) {
  const englishPath = path.replace(/\.ru\.md$/, ".md");
  if (!Object.hasOwn(markdownModules, englishPath)) continue;
  const slug = slugFromPath(path);
  const locale = path.endsWith(".ru.md") ? "ru" : "en";
  casesByLocale[locale][slug] = { slug, ...parseCase(raw), assets: assetsBySlug[slug] ?? {} };
}

export const getCases = () => casesByLocale[getLocale()];

export function getCase(slug) {
  return getCases()[slug];
}

// The cover is the first image in the case body, the same rule the build uses
// for link previews (metatags/prerender-meta.mjs). Covers are shown as <img>,
// so when that first image is a video its poster is used instead.
export function coverOf(caseData) {
  const src = caseData.content.match(/!\[[^\]]*\]\(([^)\s]+)/)?.[1];
  if (!src) return null;
  const filename = src.split("/").pop();
  if (VIDEO_RE.test(filename)) {
    return findPoster(filename, (name) => caseData.assets[name]) ?? null;
  }
  return caseData.assets[src] ?? caseData.assets[filename] ?? null;
}
