import en from "./en.json";
import ru from "./ru.json";

export const getLocale = () => /^\/ru(?:\/|$)/.test(window.location.pathname) ? "ru" : "en";
export const t = (key) => (getLocale() === "ru" ? ru : en)[key];

export const pagePath = pathname => pathname.replace(/^\/ru(?=\/|$)/, "") || "/";

export function localizedHref(href) {
  return getLocale() === "ru" && /^\/(?!\/)/.test(href) ? "/ru" + href : href;
}
