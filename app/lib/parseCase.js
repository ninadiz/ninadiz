import { load } from "js-yaml";

export function parseCase(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const data = match ? load(match[1]) ?? {} : {};
  return {
    date: data.date ?? "",
    title: data.title ?? "",
    tags: data.tags ?? [],
    description: data.description ?? "",
    client: data.client ?? "",
    clientLogo: data.clientLogo ?? "",
    clientDescription: data.clientDescription ?? "",
    hidden: data.hidden === true,
    // "ux" and/or "ui": which Cases filter shows the case; empty = every filter
    focus: [].concat(data.focus ?? []).map((f) => String(f).toLowerCase()),
    content: match ? match[2].trim() : raw,
  };
}
