// Adds or refreshes a generated table of contents in every skill reference file
// longer than 100 lines, as the Agent Skills best practices recommend, so an
// agent can see a long file's scope from its first lines and jump to a section.
//
// Usage: npm run build:tocs

import fs from "node:fs";
import path from "node:path";
import { ensureToc } from "./lib/markdown.ts";

const skillsDir = path.resolve(import.meta.dirname, "../skills");

function referenceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md") && e.name !== "SKILL.md")
    .map((e) => path.join(e.parentPath, e.name));
}

let changed = 0;
for (const file of referenceFiles(skillsDir)) {
  const current = fs.readFileSync(file, "utf8");
  const next = ensureToc(current);
  if (next !== current) {
    fs.writeFileSync(file, next);
    changed++;
  }
}
console.log(`Tables of contents: ${changed} file(s) updated`);
