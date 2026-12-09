// Markdown helpers shared by the build and validation scripts.

export const TOC_START = "<!-- toc:start -->";
export const TOC_END = "<!-- toc:end -->";

/** Files longer than this need a table of contents (Agent Skills best practices). */
export const TOC_MIN_LINES = 100;

export interface Heading {
  level: number;
  text: string;
  slug: string;
}

/** Removes fenced code blocks so headings and links inside examples are ignored. */
export function stripCodeFences(text: string): string {
  return text.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
}

/** GitHub-compatible heading anchor. */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
}

export function headings(text: string, maxLevel = 3): Heading[] {
  const seen = new Map<string, number>();
  const out: Heading[] = [];
  for (const line of stripCodeFences(text).split("\n")) {
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const level = m[1]!.length;
    const raw = m[2]!;
    const base = slugify(raw);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    if (level < 2 || level > maxLevel) continue;
    out.push({ level, text: raw.replace(/`/g, ""), slug: n === 0 ? base : `${base}-${n}` });
  }
  return out;
}

/** True when the file already has a hand-written table of contents near the top. */
export function hasManualToc(text: string): boolean {
  const top = text.split("\n").slice(0, 60).join("\n");
  return /^#{1,3}\s+(table of )?contents\b/im.test(top) && !top.includes(TOC_START);
}

export function hasToc(text: string): boolean {
  return text.includes(TOC_START) || hasManualToc(text);
}

function renderToc(text: string): string {
  const items = headings(text).map(
    (h) => `${"  ".repeat(h.level - 2)}- [${h.text}](#${h.slug})`,
  );
  return [TOC_START, "**Contents**", "", ...items, TOC_END].join("\n");
}

/**
 * Inserts (or refreshes) a generated table of contents below the first H1 for
 * files over TOC_MIN_LINES lines. Files with a hand-written contents section
 * are left alone. Returns the text unchanged when nothing is needed.
 */
export function ensureToc(text: string): string {
  if (text.includes(TOC_START)) {
    const withoutToc = text.replace(new RegExp(`${TOC_START}[\\s\\S]*?${TOC_END}\\n*`), "");
    return text.replace(new RegExp(`${TOC_START}[\\s\\S]*?${TOC_END}`), renderToc(withoutToc));
  }
  if (text.split("\n").length <= TOC_MIN_LINES || hasManualToc(text)) return text;
  if (headings(text).length < 2) return text;

  const lines = text.split("\n");
  const h1 = lines.findIndex((l) => /^#\s+/.test(l));
  const at = h1 === -1 ? 0 : h1 + 1;
  lines.splice(at, 0, "", renderToc(text));
  return lines.join("\n");
}

export interface Link {
  target: string;
  line: number;
}

/** Relative link targets (not URLs or in-page anchors) outside code fences. */
export function relativeLinks(text: string): Link[] {
  const out: Link[] = [];
  stripCodeFences(text)
    .split("\n")
    .forEach((line, i) => {
      for (const m of line.matchAll(/\]\(([^)\s]+)\)/g)) {
        const target = m[1]!;
        if (/^([a-z]+:|#)/i.test(target)) continue;
        out.push({ target, line: i + 1 });
      }
    });
  return out;
}
