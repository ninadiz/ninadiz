import { Link, useLocation } from "react-router-dom";
import { getLocale, pagePath } from "./index.js";

const translations = import.meta.glob("/content/cases/*/index.ru.md", { eager: true, query: "?raw", import: "default" });
export function LanguageLink({ casePage = false }) {
  const location = useLocation();
  const { search, hash } = location;
  const pathname = pagePath(location.pathname);
  const locale = getLocale();
  const english = locale === "en";
  const slug = pathname.split("/")[2];
  if (english && casePage && !translations[`/content/cases/${slug}/index.ru.md`]) return null;
  return <Link className="site-header__btn"
    state={location.state}
    lang={locale} hrefLang={english ? "ru" : "en"}
    aria-label={english ? "EN — switch to Russian" : "RU — переключить на английский"}
    to={(english ? "/ru" : "") + pathname + search + hash}>{locale.toUpperCase()}</Link>;
}
