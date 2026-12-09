// Regenerates the skills index inside AGENTS.md from each skills/*/SKILL.md
// frontmatter, linking to the files on GitHub so agents without Agent Skills
// support can still open them.
//
// Usage: npm run build:agents [-- github-blob-base-url]

import fs from "node:fs";
import path from "node:path";

const DEFAULT_BASE = "https://github.com/Inventive-UI/agent-skills/blob/main";
const START = "<!-- skills-index:start -->";
const END = "<!-- skills-index:end -->";

const repoRoot = path.resolve(import.meta.dirname, "..");
const base = (process.argv[2] ?? DEFAULT_BASE).replace(/\/$/, "");
const agentsFile = path.join(repoRoot, "AGENTS.md");
const skillsDir = path.join(repoRoot, "skills");

interface SkillFrontmatter {
  name?: string;
  description?: string;
}

interface Skill {
  folder: string;
  name: string;
  description: string;
  hasReferences: boolean;
}

/** Reads the simple `key: value` frontmatter used by SKILL.md files. */
function parseFrontmatter(text: string): SkillFrontmatter {
  const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1];
  if (!block) return {};
  const out: Record<string, string> = {};
  for (const line of block.split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

function readSkills(): Skill[] {
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(skillsDir, d.name, "SKILL.md")))
    .map((d): Skill => {
      const fm = parseFrontmatter(fs.readFileSync(path.join(skillsDir, d.name, "SKILL.md"), "utf8"));
      if (fm.name !== d.name) {
        throw new Error(`skills/${d.name}/SKILL.md: frontmatter name "${fm.name}" must match the folder name`);
      }
      if (!fm.description) throw new Error(`skills/${d.name}/SKILL.md: missing description`);
      return {
        folder: d.name,
        name: fm.name,
        description: fm.description,
        hasReferences: fs.existsSync(path.join(skillsDir, d.name, "references")),
      };
    });
}

function renderIndex(skills: Skill[]): string {
  const treeBase = base.replace("/blob/", "/tree/");
  const rows = skills.map((s) => {
    const refs = s.hasReferences ? ` · [references](${treeBase}/skills/${s.folder}/references)` : "";
    return `| [${s.name}](${base}/skills/${s.folder}/SKILL.md)${refs} | ${s.description.replace(/\|/g, "\\|")} |`;
  });
  return ["| Guide | Use it for |", "|---|---|", ...rows].join("\n");
}

function main(): void {
  const current = fs.readFileSync(agentsFile, "utf8");
  if (!current.includes(START) || !current.includes(END)) {
    console.error(`AGENTS.md is missing the ${START} / ${END} markers`);
    process.exit(1);
  }

  const skills = readSkills();
  const next = current.replace(
    new RegExp(`${START}[\\s\\S]*${END}`),
    `${START}\n${renderIndex(skills)}\n${END}`,
  );
  fs.writeFileSync(agentsFile, next);
  console.log(`Updated AGENTS.md index with ${skills.length} skills`);
}

main();
