---
name: iui-setup
description: "Sets up Inventive UI (@inventive-ui/framework, @inventive-ui/components, asset packages and paid add-ons) in React projects with the iui CLI: new projects, cloned team repos, monorepos, installs, updates and health checks. Use when adding Inventive UI to an app, running iui login, init, setup, install, update, assets or doctor, or when @inventive-ui packages fail to install on a developer machine."
license: MIT
compatibility: "Client-rendered React apps built with Vite or Webpack, and Node.js 20.19+ or 22.12+ for the iui CLI (npm package inventive-ui). Next.js and other frameworks that render on the server are not supported yet."
metadata:
  author: Inventive UI
  summary: "Installing with the iui CLI: new projects, cloned repos, monorepos, updates, health checks"
  version: "0.4.4"
---

# Inventive UI project setup

Inventive UI is installed and kept healthy with the `iui` CLI (npm package `inventive-ui`). The `@inventive-ui/*` packages come from a private registry: installing them needs a signed-in user whose license covers them, or a deploy token in CI (see the `iui-deploy` skill).

**Use the CLI, not hand edits.** It writes the config files, the registry settings and the bundler wiring that match the versions it installs, and `iui doctor` checks the result.

## Supported projects

- Client-rendered React apps, built with **Vite** or **Webpack**.
- **Next.js and other frameworks that render on the server are not supported yet**, like TanStack Start and React Router's framework mode. When a user asks to add Inventive UI to one, tell them this first, and do not present any setup as supported.
- The CLI checks the React, Node and bundler versions the installed packages need, and says what to upgrade. Each package's exact ranges are in its `package.json` (`peerDependencies`).

## Which flow applies

| The project | Flow |
|---|---|
| Has no `.iui/` folder | **New project** |
| Has a committed `.iui/` folder | **Joining a team repo**. Do not run `iui init` again. |
| Runs in CI, on a hosting provider or in Docker | The `iui-deploy` skill |

### New project

```bash
npm install -g inventive-ui
iui login                  # sign in with GitHub in the browser
iui init                   # asks for the bundler; or: iui init -y -f vite | -f webpack
iui assets add             # optional: pick icon and other asset packages
iui doctor
```

`iui login` opens a browser and needs the user: ask them to run it when you cannot.

### Joining a team repo

```bash
npm install -g inventive-ui
iui login
iui setup                  # registry settings, install from the lockfile, health check
```

`iui setup` installs what the lockfile says. It never moves the project to newer versions.

If sign-in reports no seat: on a Team license an Admin gives the user's GitHub email a seat with `iui team add <email>`, then the user runs `iui login` again.

### Monorepos

- Run `iui setup` from the workspace root: it installs once and checks every app that has an `.iui/` folder.
- Run a command for one app from anywhere with `-C`: `iui -C apps/web doctor`.
- `iui init` inside an app sets up that app. `iui init --workspace` sets up once at the root and links every app.

## Wiring: read it from the installed package

How the bundler plugin, the app entry and the provider are wired **changes between framework versions**. `iui init` writes the wiring for the version it installs. To check or repair it:

1. Run `iui doctor`. `iui doctor --fix` applies the safe repairs.
2. For anything doctor does not repair, read the setup page of the installed framework: `get_doc` of the `iui mcp` tools with `package: "framework"`, or `iui docs show framework` (iui CLI 0.0.52 or later), lists the pages and reads one. With an older CLI, the pages are in `node_modules/@inventive-ui/framework/dist/docs/` (find the setup page in `index.json`). It describes the installed version.
3. If the lookup says this version has no docs (that folder does not exist), the installed framework was published before the docs shipped in the package: rely on `iui doctor --fix`, and tell the user that version-matched docs are not available for this version. Do not copy wiring from the website or from memory without saying which version it describes.

## Everyday commands

| Need | Command |
|---|---|
| Check the project (exit code 1 when a check fails) | `iui doctor` |
| Check and repair | `iui doctor --fix` |
| Check the config only, no sign-in or network (CI, pre-commit) | `iui doctor --config-only` |
| What is installed | `iui list` |
| Report newer versions without changing anything | `iui update --check` |
| Install newer versions | `iui update` |
| Reinstall a core package | `iui install framework`, `iui install components` |
| Add a paid add-on the license has | `iui install charts`, `iui install localization` |
| Asset packages | `iui assets list`, `iui assets add <id…>`, `iui assets remove <id>` |
| Who is signed in, what the license covers | `iui whoami`, `iui license`, `iui license addon` |
| Set the project up for AI agents (skills, `AGENTS.md` rules, MCP server) | `iui agents add`; `iui agents` shows the setup |

Global options: `-y` (answer yes, use defaults), `-C <dir>` (run in that folder), `--json` (on the commands that support it), `-q` (quiet), `--debug`.

**The CLI documents itself.** For the commands and options of the installed CLI, run `iui --help` and `iui <command> --help` instead of guessing a flag.

## Updates and the license

- A license includes one year of updates. Versions released inside that window stay installable and keep working after it ends; newer ones need a renewal (`iui license renew`, Admin only).
- **Never update on your own.** `iui update` changes the versions the app builds with. Suggest it, say what it would change (`iui update --check`), and let the user decide.
- Each package has its own version. After an update, read each package's docs again: they changed with it.

## Paid add-ons

Charts and Localization are sold separately. `iui license addon` shows which the license has. An Admin buys one with `iui license addon buy charts` or `iui license addon buy localization`; then each project adds it with `iui install <addon>`. See the `iui-charts` and `iui-i18n` skills.

## Commands that are the person's to run

These spend money, change the license or its members, or sign people out. Suggest the command and what it does, and let the person run it; never run one yourself:

| Command | What it does |
|---|---|
| `iui license renew`, `iui license addon buy <addon>`, `iui license addon renew <addon>`, `iui license addon credits buy`, `iui team seats` | Opens a hosted checkout; nothing is charged until the person pays there (Admin only) |
| `iui license transfer <email>` | Hands the Admin role to someone else |
| `iui team add <email>`, `iui team remove <email>` | Gives or takes a seat |
| `iui devices revoke <id>`, `iui logout` | Signs a device out |
| `iui deploy-token create`, `iui deploy-token revoke <id>` | Creates or revokes a CI credential (see the `iui-deploy` skill) |

The CLI enforces who may run each one (Admin or Member); that does not make it yours to run.

## What to commit

| Commit | Never commit |
|---|---|
| `package.json` and one lockfile | Any real registry token (an `_authToken` value) |
| The three config files: `theme.config.ts`, `assets.config.json`, `component.config.ts` | `.iui/cache/` |
| The `.iui/` folder, except what the project's `.gitignore` excludes | `.env` files |
| The project `.npmrc` the CLI wrote: the registry scope line only, never an auth line (see `iui-deploy`) | The user's own `~/.npmrc` |

The CLI adds the right `.gitignore` entries; do not remove them.

## Troubleshooting

Run `iui doctor` first and act on what it prints: each failed check comes with its fix. Common errors by message and code: [references/troubleshooting.md](references/troubleshooting.md).

| Symptom | Fix |
|---|---|
| `401` or `404` installing `@inventive-ui/*` on a developer machine | `iui login`, then `iui setup` |
| The same in CI or on a host | The `iui-deploy` skill |
| `npm install` fails inside one app of a monorepo | Run `iui setup` from the workspace root |
| Exit code 3 | Sign-in needed: `iui login` |
| Exit code 4 | The CLI is too old: `npm install -g inventive-ui@latest` |
| Styles are missing in the browser | The `iui-styling` skill, "When a class has no effect" |
