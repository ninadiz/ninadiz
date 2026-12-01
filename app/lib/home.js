import { load } from "js-yaml";
import { getLocale } from "../i18n/index.js";
import english from "../../content/home/home.md?raw";
import russian from "../../content/home/home.ru.md?raw";
import heroEnglish from "../../content/hero/hero.md?raw";
import heroRussian from "../../content/hero/hero.ru.md?raw";

const parse = source => load(source.match(/^---\n([\s\S]*?)\n---/)[1]);
const homes = { en: parse(english), ru: parse(russian) };
export const getHome = () => homes[getLocale()];
const base = parse(heroEnglish);
const localized = parse(heroRussian);
export const getHero = () => (getLocale() === "ru" ? localized : base).hero;

const images = import.meta.glob("../../content/hero/src/**/*.{jpg,jpeg,png,webp,avif,svg,gif}", {
  eager: true, import: "default",
});

export const getIndustries = () => Object.entries(base.industries).map(([id, { label, image }]) => ({
  id,
  label: getLocale() === "ru" ? localized.industries[id] ?? label : label,
  image: images[`../../content/hero/${image}`],
}));
