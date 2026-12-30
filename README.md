# Inventive UI — Agent Skills

Skills that teach AI coding agents how to build apps with the [Inventive UI](https://inventiveui.com) design system: components, charts, localization, project setup, deploys, configuration and styling.

The skills follow the open [Agent Skills](https://agentskills.io) format (`skills/<name>/SKILL.md`), so they work in any agent that supports Agent Skills. Agents without skill support can use [`AGENTS.md`](AGENTS.md) instead.

## How the skills stay correct for your version

An Inventive UI project keeps working on the versions it has installed, and each package has its own version. So the skills hold **no** component lists, props or config options. They hold the workflow and the rules that are true for every version, and they send the agent to the docs that ship inside each installed package:

```
node_modules/@inventive-ui/<package>/dist/docs/            usage docs of the installed version
node_modules/@inventive-ui/<package>/dist/agent-contract/  exact props and types (components, charts)
```

The agent does not open these files whole. It looks things up, one section at a time, through the `iui mcp` tools or the same lookups as commands (`iui docs`, `iui docs search`, `iui docs list`, `iui docs show`, `iui assets search`; iui CLI 0.0.52 or later), so it reads only what the task needs. With an older CLI it reads the files.

When an installed package was published before the docs shipped in it, the agent reads that version's TypeScript types and says so. It never applies the docs of another version without saying so.

## Skills

| Skill | The agent uses it when you… |
|---|---|
| [`iui-components`](skills/iui-components/SKILL.md) | build UI with `@inventive-ui/components` |
| [`iui-charts`](skills/iui-charts/SKILL.md) | add or change a chart (paid Charts add-on) |
| [`iui-i18n`](skills/iui-i18n/SKILL.md) | translate an app (paid Localization add-on) |
| [`iui-setup`](skills/iui-setup/SKILL.md) | add Inventive UI to a project, join a team repo, run `iui` commands |
| [`iui-deploy`](skills/iui-deploy/SKILL.md) | deploy from CI or a hosting provider, or hit `401 Unauthorized` from the registry |
| [`iui-config`](skills/iui-config/SKILL.md) | change theme colors, dark mode, icons, or component presets |
| [`iui-styling`](skills/iui-styling/SKILL.md) | write `className` code, or a utility class has no effect |

Skills load automatically when the task matches — there are no commands to remember. Only each skill's short description is always in context; the body and reference files are read when needed.

## Install

### Any agent — `skills` CLI (recommended)

```bash
npx skills add Inventive-UI/agent-skills
```

It asks which agents to install into, and puts the skills in each agent's own folder. Useful flags:

```bash
npx skills add Inventive-UI/agent-skills -a <agent>         # one agent
npx skills add Inventive-UI/agent-skills -g                 # for your user, all projects
npx skills add Inventive-UI/agent-skills --skill iui-deploy # one skill only
npx skills add Inventive-UI/agent-skills -y                 # non-interactive (CI, scripts)
```

Without `-g`, skills are installed into the project. Commit them so the whole team gets them.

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

Copy the folders in [`skills/`](skills/) into your agent's skills directory, keeping each folder whole (a `references/` folder next to a `SKILL.md` is part of the skill). The agent's own documentation names that directory.

### With the `iui` CLI

In a project that uses Inventive UI, one command installs the skills, writes the rules to `AGENTS.md`, and adds the Inventive UI MCP server to the agents' project configs:

```bash
iui agents add
```

### MCP server (optional)

The `iui` CLI includes a local MCP server, `iui mcp`. It gives agents tools that read the docs, the prop contracts and the asset catalogs of the packages installed in the project, so every answer matches the installed versions. It runs on your machine over stdio: no port, no sign-in, and it changes no file. Its only network use is reading the public asset catalog from cdn.inventiveui.com, to find assets in packages the project has not installed; it sends no project data and works offline from its cache.

`iui agents add` adds it to the project file each agent reads, pinned to the CLI version that wrote it: always to `.mcp.json` (Claude Code, GitHub Copilot), and to the files of Cursor, Codex, Gemini CLI, Antigravity, OpenCode, Kiro, Junie and Devin when the project uses them or you name them, like `iui agents add -a codex`. The [CLI's README](https://www.npmjs.com/package/inventive-ui#iui-agents) lists every file.

The skills do not need it: without it, the agent runs the same lookups as `iui docs` commands, which give the same answers.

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
| The Claude Code plugin sets its `version` in `plugin.json` only, and it matches `package.json` | error |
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
license: MIT
compatibility: "Projects that install @inventive-ui packages from the Inventive UI registry, managed with the iui CLI (npm package inventive-ui)."
metadata:
  author: Inventive UI
  version: "<the version in package.json>"
---
```

Quote the `description` when it contains `: `, otherwise it is invalid YAML.

## Maintaining

The maintenance scripts are TypeScript, run directly by Node's built-in type stripping — no build step. Requires **Node 22.18+**.

```bash
npm install              # typescript, @types/node, yaml
npm run build            # tables of contents → AGENTS.md index
npm run validate         # type-check scripts + validate skills against the spec
npm run validate:plugin  # Claude Code plugin manifest check (needs the claude CLI)
```

| Script | Does |
|---|---|
| `build:tocs` | Adds or refreshes the generated table of contents (between `toc:start`/`toc:end` markers) in reference files over 100 lines |
| `build:agents` | Regenerates the guide index in `AGENTS.md` |
| `typecheck` | Strict type-check of `scripts/` |
| `validate:skills` | Spec and best-practice checks (table above) |

### What belongs in a skill

A skill holds the workflow and the rules that are true for **every** version of the package. Anything that can change between versions belongs in that package's own usage docs, which are built into its `dist/docs/` and published with it:

| Never in a skill | Where it lives |
|---|---|
| Component, part, prop and value names | The components and charts packages' usage docs and contract |
| Config options, utility classes, setup wiring | The framework package's usage docs |
| Localization setup, message rules, command options | The i18n package's usage docs |
| `iui` command options | The CLI's own `--help` |

To correct such a fact, fix the usage doc in the package's repo. Do not copy it here.

### AGENTS.md

The guide index between the `skills-index` markers is generated from the skills' frontmatter by `npm run build:agents`. Each row shows the skill's `metadata.summary`, a few words, not its description: every agent loads `AGENTS.md` in every session, and an agent with skills already has the descriptions. The validator keeps a summary under 100 characters and `AGENTS.md` under 6,000 bytes. The **Must follow** rules above it are hand-written: when a skill's core rule changes, update them too.

### Writing skills

- **Description:** third person ("Configures …", not "Configure …" or "You can …"); say what the skill does, then "Use when …" with concrete tasks, file names and error messages. It is the only text an agent sees before deciding to load the skill.
- **Summary:** `metadata.summary` says what the guide covers in a few words, for the guide index in `AGENTS.md`.
- **Name:** lowercase, hyphenated, matching the folder.
- **Body:** under 500 lines. Only include what an agent would not already know; move detail into `references/` and link it directly from `SKILL.md` with a relative path.
- **Agent-neutral:** no tool names, slash commands or features specific to one agent. The `iui mcp` tools and the `iui` commands are the product's own and are the same in every agent.
- **One way to look things up:** a skill names the `iui mcp` tool and the `iui docs` command for each lookup, and the files only as the way for an older CLI.
- **One term per concept** across a skill (e.g. always "cTag", never also "preset tag").
- **No time-sensitive wording** ("currently", "new in …"); describe the current behaviour.
- **Facts from code:** prefer the code over existing docs when they disagree, and never document an option you could not confirm.
- **Version-neutral:** see "What belongs in a skill" above.

### Releasing

1. `npm run build`.
2. Bump the version in `package.json`, `.claude-plugin/plugin.json` and each skill's `metadata.version` (the validator fails until they match). Claude Code plugin users get a release only when the version in `plugin.json` changes.
3. `npm run validate` and `npm run validate:plugin`.
4. Test locally: `npx skills add ./ -a <agent>`, or `/plugin marketplace add ./` in Claude Code.
5. Push to `main`. `skills` CLI users update by re-running `npx skills add Inventive-UI/agent-skills`; Claude Code plugin users with `/plugin marketplace update inventive-ui`.
