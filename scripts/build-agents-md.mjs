#!/usr/bin/env node
// Regenerates the skills index inside AGENTS.md from each skills/*/SKILL.md
// frontmatter, linking to the files on GitHub so agents without Agent Skills
// support can still open them.
//
// Usage: node scripts/build-agents-md.mjs [github-blob-base-url]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.argv[2] ?? "https://github.com/Inventive-UI/agent-skills/blob/main").replace(/\/$/, "");
const agentsFile = path.join(repoRoot, "AGENTS.md");
const skillsDir = path.join(repoRoot, "skills");

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

const rows = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(skillsDir, d.name, "SKILL.md")))
  .map((d) => {
    const fm = frontmatter(fs.readFileSync(path.join(skillsDir, d.name, "SKILL.md"), "utf8"));
    const refs = path.join(skillsDir, d.name, "references");
    const refLink = fs.existsSync(refs) ? ` · [references](${base.replace("/blob/", "/tree/")}/skills/${d.name}/references)` : "";
    // First sentence of the description is the "what"; the rest is the "when".
    const desc = (fm.description ?? "").replace(/\|/g, "\\|");
    return `| [${fm.name ?? d.name}](${base}/skills/${d.name}/SKILL.md)${refLink} | ${desc} |`;
  });

const index = ["| Guide | Use it for |", "|---|---|", ...rows].join("\n");

const current = fs.readFileSync(agentsFile, "utf8");
const next = current.replace(
  /<!-- skills-index:start -->[\s\S]*<!-- skills-index:end -->/,
  `<!-- skills-index:start -->\n${index}\n<!-- skills-index:end -->`,
);
if (next === current && !current.includes("skills-index:start")) {
  console.error("AGENTS.md is missing the skills-index markers");
  process.exit(1);
}
fs.writeFileSync(agentsFile, next);
console.log(`Updated AGENTS.md index with ${rows.length} skills`);
