// Regenerates the skills index inside AGENTS.md from each skills/*/SKILL.md
// frontmatter, linking to the files on GitHub so agents without Agent Skills
// support can still open them. A row holds the skill's short summary, not its
// description: AGENTS.md is loaded in every session, and a tool with skills
// already has the descriptions.
//
// Usage: npm run build:agents [-- github-blob-base-url]

import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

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
  metadata?: { summary?: string };
}

interface Skill {
  folder: string;
  name: string;
  /** What the guide covers, in a few words. The full description is in the skill, where a tool with skills reads it. */
  summary: string;
  hasReferences: boolean;
}

function parseFrontmatter(text: string): SkillFrontmatter {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1];
  return block ? (parseYaml(block) as SkillFrontmatter) : {};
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
      const summary = fm.metadata?.summary;
      if (!summary) throw new Error(`skills/${d.name}/SKILL.md: missing metadata.summary`);
      return {
        folder: d.name,
        name: fm.name,
        summary,
        hasReferences: fs.existsSync(path.join(skillsDir, d.name, "references")),
      };
    });
}

// Package names as code. A bare @name in a rules file is an import: Claude Code and Gemini CLI look for a file with that name.
const asCode = (text: string): string => text.replace(/@inventive-ui(?:\/[a-z0-9-]+)?/g, "`$&`");

function renderIndex(skills: Skill[]): string {
  const treeBase = base.replace("/blob/", "/tree/");
  const rows = skills.map((s) => {
    const refs = s.hasReferences ? ` · [references](${treeBase}/skills/${s.folder}/references)` : "";
    return `| [${s.name}](${base}/skills/${s.folder}/SKILL.md)${refs} | ${asCode(s.summary).replace(/\|/g, "\\|")} |`;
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
