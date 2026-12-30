// Validates every skill against the Agent Skills specification
// (https://agentskills.io/specification) and the skill authoring best practices
// (https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices).
//
// Errors fail the run (exit 1); warnings are printed but pass.
//
// Usage: npm run validate:skills

import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { TOC_MIN_LINES, hasToc, relativeLinks } from "./lib/markdown.ts";

const repoRoot = path.resolve(import.meta.dirname, "..");
const skillsDir = path.join(repoRoot, "skills");
const pkgVersion = (JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8")) as { version: string }).version;

const ALLOWED_KEYS = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]);
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RESERVED_WORDS = ["anthropic", "claude"];
const XML_TAG_RE = /<\/?[a-zA-Z][^>]*>/;
const MAX_BODY_LINES = 500;
const MAX_BODY_TOKENS = 5000;
/** A skill's row in the AGENTS.md guide index: a few words, since AGENTS.md is loaded in every session. */
const MAX_SUMMARY_CHARS = 100;
/** AGENTS.md as a whole, for the same reason. */
const MAX_AGENTS_BYTES = 6000;

interface Problem {
  level: "error" | "warning";
  file: string;
  message: string;
}

const problems: Problem[] = [];
const error = (file: string, message: string) => problems.push({ level: "error", file, message });
const warn = (file: string, message: string) => problems.push({ level: "warning", file, message });
const rel = (p: string) => path.relative(repoRoot, p);

function splitFrontmatter(text: string): { data: unknown; body: string } | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return null;
  return { data: parseYaml(m[1]!), body: m[2]! };
}

function checkFrontmatter(file: string, folder: string, data: unknown): void {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    error(file, "frontmatter must be a YAML mapping");
    return;
  }
  const fm = data as Record<string, unknown>;

  for (const key of Object.keys(fm)) {
    if (!ALLOWED_KEYS.has(key)) error(file, `unknown frontmatter field "${key}"`);
  }

  // name
  const name = fm.name;
  if (typeof name !== "string" || name.length === 0) {
    error(file, "name is required");
  } else {
    if (name.length > 64) error(file, `name is ${name.length} characters (max 64)`);
    if (!NAME_RE.test(name)) error(file, "name may only contain a-z, 0-9 and single hyphens, not at the start or end");
    if (name !== folder) error(file, `name "${name}" must match its folder "${folder}"`);
    for (const word of RESERVED_WORDS) if (name.includes(word)) error(file, `name must not contain the reserved word "${word}"`);
  }

  // description
  const description = fm.description;
  if (typeof description !== "string" || description.trim().length === 0) {
    error(file, "description is required");
  } else {
    if (description.length > 1024) error(file, `description is ${description.length} characters (max 1024)`);
    if (XML_TAG_RE.test(description)) error(file, "description must not contain XML tags");
    if (!/\buse (it )?(when|whenever|for)\b/i.test(description)) {
      warn(file, 'description should say when to use the skill (e.g. "Use when …")');
    }
    const first = description.split(/\s+/)[0] ?? "";
    if (/^(i|you|we|use)$/i.test(first) || !/s$/.test(first)) {
      warn(file, `description should open in third person ("Builds …", "Sets up …"), found "${first}"`);
    }
  }

  // optional fields
  if (fm.compatibility !== undefined) {
    if (typeof fm.compatibility !== "string" || fm.compatibility.length === 0 || fm.compatibility.length > 500) {
      error(file, "compatibility must be a string of 1-500 characters");
    }
  }
  if (fm.license !== undefined && typeof fm.license !== "string") error(file, "license must be a string");
  if (fm["allowed-tools"] !== undefined && typeof fm["allowed-tools"] !== "string") {
    error(file, "allowed-tools must be a space-separated string");
  }
  if (fm.metadata === undefined) {
    error(file, "metadata.summary is required: what the guide covers, in a few words (the AGENTS.md index shows it)");
  } else {
    const meta = fm.metadata;
    if (typeof meta !== "object" || meta === null || Array.isArray(meta)) {
      error(file, "metadata must be a map of string keys to string values");
    } else {
      for (const [k, v] of Object.entries(meta)) {
        if (typeof v !== "string") error(file, `metadata.${k} must be a string (quote numbers such as versions)`);
      }
      const summary = (meta as Record<string, unknown>).summary;
      if (typeof summary !== "string" || summary.trim().length === 0) {
        error(file, "metadata.summary is required: what the guide covers, in a few words (the AGENTS.md index shows it)");
      } else if (summary.length > MAX_SUMMARY_CHARS) {
        error(file, `metadata.summary is ${summary.length} characters (max ${MAX_SUMMARY_CHARS})`);
      }
      const version = (meta as Record<string, unknown>).version;
      if (version !== undefined && version !== pkgVersion) {
        error(file, `metadata.version "${String(version)}" does not match package.json version "${pkgVersion}"`);
      }
    }
  }
}

function checkLinks(file: string, skillRoot: string, text: string): void {
  for (const { target, line } of relativeLinks(text)) {
    if (target.includes("\\")) error(file, `line ${line}: use forward slashes in paths (${target})`);
    const filePart = decodeURIComponent(target.split("#")[0]!);
    if (!filePart) continue;
    const resolved = path.resolve(path.dirname(file), filePart);
    if (!resolved.startsWith(skillRoot + path.sep)) {
      error(file, `line ${line}: link leaves the skill folder (${target}); skills must be self-contained`);
    } else if (!fs.existsSync(resolved)) {
      error(file, `line ${line}: broken link (${target})`);
    }
  }
}

function checkSkill(folder: string): void {
  const skillRoot = path.join(skillsDir, folder);
  const skillFile = path.join(skillRoot, "SKILL.md");
  const file = rel(skillFile);

  if (!fs.existsSync(skillFile)) {
    error(rel(skillRoot), "missing SKILL.md");
    return;
  }

  const text = fs.readFileSync(skillFile, "utf8");
  let parsed: ReturnType<typeof splitFrontmatter>;
  try {
    parsed = splitFrontmatter(text);
  } catch (e) {
    error(file, `frontmatter is not valid YAML: ${(e as Error).message}`);
    return;
  }
  if (!parsed) {
    error(file, "must start with YAML frontmatter between --- lines");
    return;
  }

  checkFrontmatter(file, folder, parsed.data);

  const bodyLines = parsed.body.split("\n").length;
  if (bodyLines > MAX_BODY_LINES) error(file, `body is ${bodyLines} lines (keep under ${MAX_BODY_LINES}; move detail to references/)`);
  const tokens = Math.round(parsed.body.length / 4);
  if (tokens > MAX_BODY_TOKENS) warn(file, `body is ~${tokens} tokens (recommended under ${MAX_BODY_TOKENS})`);

  checkLinks(skillFile, skillRoot, text);

  // Reference files: one level of links from SKILL.md, a contents list when long.
  const files = fs.readdirSync(skillRoot, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md") && path.join(e.parentPath, e.name) !== skillFile)
    .map((e) => path.join(e.parentPath, e.name));

  for (const ref of files) {
    const refText = fs.readFileSync(ref, "utf8");
    checkLinks(ref, skillRoot, refText);
    if (refText.split("\n").length > TOC_MIN_LINES && !hasToc(refText)) {
      error(rel(ref), `over ${TOC_MIN_LINES} lines without a table of contents (run npm run build:tocs)`);
    }
    const relFromSkill = path.relative(skillRoot, ref).split(path.sep).join("/");
    if (!text.includes(`(${relFromSkill}`)) {
      warn(rel(ref), "not linked from SKILL.md; agents only find files that SKILL.md points to");
    }
  }
}

/** The Claude Code plugin. Its users get a release only when the version in plugin.json changes; one in the marketplace entry is ignored. */
function checkPlugin(): void {
  const read = (file: string) => JSON.parse(fs.readFileSync(path.join(repoRoot, file), "utf8")) as Record<string, unknown>;
  const manifest = ".claude-plugin/plugin.json";
  const { version } = read(manifest);
  if (version !== pkgVersion) error(manifest, `version "${String(version)}" does not match package.json version "${pkgVersion}"`);
  const marketplace = ".claude-plugin/marketplace.json";
  if ((read(marketplace).plugins as object[]).some((plugin) => "version" in plugin)) error(marketplace, `a plugin entry must not set version: it belongs in ${manifest} only`);
}

/** AGENTS.md: every agent loads it in every session, so it stays short. */
function checkAgentsFile(): void {
  const file = "AGENTS.md";
  const bytes = fs.statSync(path.join(repoRoot, file)).size;
  if (bytes > MAX_AGENTS_BYTES) error(file, `is ${bytes} bytes (max ${MAX_AGENTS_BYTES}): it is loaded in every session; move detail into a skill`);
}

const folders = fs.readdirSync(skillsDir, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name);

for (const folder of folders) checkSkill(folder);
checkPlugin();
checkAgentsFile();

const errors = problems.filter((p) => p.level === "error");
const warnings = problems.filter((p) => p.level === "warning");
for (const p of [...errors, ...warnings]) {
  console[p.level === "error" ? "error" : "warn"](`${p.level === "error" ? "✖" : "⚠"} ${p.file}: ${p.message}`);
}
console.log(`\nChecked ${folders.length} skills: ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length > 0 ? 1 : 0);
