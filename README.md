# Inventive UI — Agent Skills

Skills that teach AI coding agents how to build apps with the [Inventive UI](https://inventiveui.com) design system: which component to use and its exact props, project setup, deploys, configuration and styling.

The skills follow the open [Agent Skills](https://agentskills.io) format (`skills/<name>/SKILL.md`), so they work in **Claude Code, Cursor, OpenAI Codex, GitHub Copilot, OpenCode** and any other agent that supports Agent Skills. Agents without skill support can use [`AGENTS.md`](AGENTS.md) instead.

## Skills

| Skill | The agent uses it when you… |
|---|---|
| [`iui-components`](skills/iui-components/SKILL.md) | build UI — picks the right component and reads its full props reference (55 components, 11 input types) |
| [`iui-setup`](skills/iui-setup/SKILL.md) | add Inventive UI to a project, join a team repo, wire Vite/Webpack/Next.js, run `iui` commands |
| [`iui-deploy`](skills/iui-deploy/SKILL.md) | deploy to Vercel/Netlify/GitHub Actions/Docker, or hit `401 Unauthorized` from the registry |
| [`iui-config`](skills/iui-config/SKILL.md) | change theme colors, dark mode, icons, or component presets |
| [`iui-styling`](skills/iui-styling/SKILL.md) | write `className` code, or a utility class has no effect |

Skills load automatically when the task matches — there are no commands to remember. Only each skill's short description is always in context; the body and reference files are read when needed.

## Install

### Any agent — `skills` CLI (recommended)

```bash
npx skills add Inventive-UI/agent-skills
```

It asks which agents to install into. Useful flags:

```bash
npx skills add Inventive-UI/agent-skills -a cursor          # one agent (claude-code, codex, cursor, …)
npx skills add Inventive-UI/agent-skills -g                 # for your user, all projects
npx skills add Inventive-UI/agent-skills --skill iui-deploy # one skill only
npx skills add Inventive-UI/agent-skills -y                 # non-interactive (CI, scripts)
```

Without `-g`, skills are installed into the project (e.g. `.claude/skills/`, `.cursor/skills/`, `.codex/skills/`) — commit them so the whole team gets them.

### GitHub CLI

```bash
gh skill install Inventive-UI/agent-skills --agent cursor
```

### Claude Code plugin (auto-updates)

```
/plugin marketplace add Inventive-UI/agent-skills
/plugin install inventive-ui@inventive-ui
```

Update with `/plugin marketplace update inventive-ui`.

### Manual

Copy the folders in [`skills/`](skills/) into your agent's skills directory, keeping each folder whole (the `references/` next to a `SKILL.md` are part of the skill):

| Agent | Project folder |
|---|---|
| Claude Code | `.claude/skills/` |
| Cursor | `.cursor/skills/` |
| OpenAI Codex | `.codex/skills/` |
| Others | see the agent's Agent Skills docs |

### Agents without Agent Skills support

Copy [`AGENTS.md`](AGENTS.md) into your project root (or append it to an existing one). It holds the must-follow rules and links to each full guide. For tools that read their own instruction file, paste the same content into it — e.g. `.github/copilot-instructions.md` or a Cursor rule.

## Repo layout

```
.claude-plugin/
  marketplace.json                  # Claude Code marketplace catalog
  plugin.json                       # Claude Code plugin manifest (repo root is the plugin)
skills/
  <name>/SKILL.md                   # one folder per skill (Agent Skills format)
  <name>/references/*.md            # detail loaded only when needed
AGENTS.md                           # fallback for agents without skill support
scripts/
  sync-component-docs.ts            # regenerates skills/iui-components/references
  build-tocs.ts                     # adds tables of contents to long reference files
  build-agents-md.ts                # regenerates the guide index in AGENTS.md
  validate-skills.ts                # checks every skill against the spec
  lib/markdown.ts                   # shared Markdown helpers
.github/workflows/validate.yml      # runs the checks on every push and pull request
package.json, tsconfig.json         # maintainer tooling only — not needed to use the skills
```

One `skills/` folder serves every agent; the Claude Code plugin reads it from the repo root.

## Standards

Every skill follows the [Agent Skills specification](https://agentskills.io/specification) and the [skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). `npm run validate` enforces them, locally and in CI.

| Rule | Enforced as |
|---|---|
| Frontmatter is valid YAML with only `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools` | error |
| `name`: 1–64 chars, `a-z 0-9` and single hyphens, matches its folder, no reserved words (`anthropic`, `claude`) | error |
| `description`: 1–1024 chars, no XML tags | error |
| `description` written in third person and says when to use the skill ("Use when …") | warning |
| `compatibility` ≤ 500 chars; `metadata` values are strings; `metadata.version` matches `package.json` | error |
| `SKILL.md` body under 500 lines | error |
| `SKILL.md` body under ~5,000 tokens | warning |
| Relative links only, forward slashes, no broken links, nothing outside the skill folder (skills are self-contained) | error |
| Reference files over 100 lines start with a table of contents | error |
| Every reference file is linked directly from `SKILL.md` (one level deep) | warning |

Each skill's frontmatter looks like this:

```yaml
---
name: iui-deploy
description: "Configures CI and hosting builds … Use when deploying an Inventive UI app, or when a build fails with E401 …"
compatibility: "Projects using Inventive UI (…) with React 19 and Node.js 20+, managed with the iui CLI (npm package inventive-ui)."
metadata:
  author: Inventive UI
  version: "0.2.0"
---
```

Quote the `description` when it contains `: `, otherwise it is invalid YAML.

## Maintaining

The maintenance scripts are TypeScript, run directly by Node's built-in type stripping — no build step. Requires **Node 22.18+**.

```bash
npm install              # typescript, @types/node, yaml
npm run build            # sync component references → tables of contents → AGENTS.md index
npm run validate         # type-check scripts + validate skills against the spec
npm run validate:plugin  # Claude Code plugin manifest check (needs the claude CLI)
```

| Script | Does |
|---|---|
| `sync:components` | Regenerates `skills/iui-components/references/` from the components repo |
| `build:tocs` | Adds or refreshes the generated table of contents (between `toc:start`/`toc:end` markers) in reference files over 100 lines |
| `build:agents` | Regenerates the guide index in `AGENTS.md` |
| `typecheck` | Strict type-check of `scripts/` |
| `validate:skills` | Spec and best-practice checks (table above) |

### Component references

`skills/iui-components/references/` is generated from each component's `component-usage.md` in the components repo. After component docs change:

```bash
npm run sync:components                                  # expects ../components next to this repo
npm run sync:components -- /path/to/components/src/components
```

Don't edit files in `references/` by hand — fix the source doc, then re-run the script.

### AGENTS.md

The guide index between the `skills-index` markers is generated from the skills' frontmatter by `npm run build:agents`. The **Must follow** rules above it are hand-written: when a skill's core rule changes, update them too.

### Writing skills

- **Description:** third person ("Configures …", not "Configure …" or "You can …"); say what the skill does, then "Use when …" with concrete tasks, file names and error messages. It is the only text an agent sees before deciding to load the skill.
- **Name:** lowercase, hyphenated, matching the folder.
- **Body:** under 500 lines. Only include what an agent would not already know; move detail into `references/` and link it directly from `SKILL.md` with a relative path.
- **Agent-neutral:** no tool names, slash commands or features specific to one agent.
- **One term per concept** across a skill (e.g. always "cTag", never also "preset tag").
- **No time-sensitive wording** ("currently", "new in …"); describe the current behaviour.
- **Facts from code:** prefer the code over existing docs when they disagree, and never document an option you could not confirm.

### Releasing

1. `npm run build`, and review the diff in `skills/iui-components/references/`: component API changes (renamed props) may need matching edits in `skills/iui-components/SKILL.md`.
2. Bump the version in `package.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` and each skill's `metadata.version` (the validator fails until they match).
3. `npm run validate` and `npm run validate:plugin`.
4. Test locally: `npx skills add ./ -a <agent>`, or `/plugin marketplace add ./` in Claude Code.
5. Push to `main`. `skills` CLI users update by re-running `npx skills add Inventive-UI/agent-skills`; Claude Code plugin users with `/plugin marketplace update inventive-ui`.
