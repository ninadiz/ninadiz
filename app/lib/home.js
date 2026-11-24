import { load } from "js-yaml";
import { locale } from "../i18n/index.js";
import english from "../../content/home/home.md?raw";
import russian from "../../content/home/home.ru.md?raw";

const source = locale === "ru" ? russian : english;
export const home = load(source.match(/^---\n([\s\S]*?)\n---/)[1]);
