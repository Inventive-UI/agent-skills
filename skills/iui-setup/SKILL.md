---
name: iui-setup
description: "Sets up Inventive UI (@inventive-ui/framework, @inventive-ui/components, asset packages) in React projects with the iui CLI, covering new projects, cloned team repos, monorepos, and Vite, Webpack or Next.js wiring. Use when adding Inventive UI to an app, running iui login/init/setup/install/update/doctor, or when @inventive-ui packages fail to install locally."
compatibility: "Projects using Inventive UI (@inventive-ui/framework, @inventive-ui/components) with React 19 and Node.js 20+, managed with the iui CLI (npm package inventive-ui)."
metadata:
  author: Inventive UI
  version: "0.2.0"
---

# Inventive UI project setup

Inventive UI is installed and maintained through the `iui` CLI (npm package `inventive-ui`). Packages under `@inventive-ui/*` live on a **private registry** and need a licensed, signed-in user (or a deploy token in CI — see the `iui-deploy` skill).

Always prefer the CLI over hand-editing: it writes configs, `.npmrc`, and the generated bootstrap consistently, and `iui doctor` checks the result.

## Requirements

- Node.js 20+
- React 19.x (Vite 6+ for Vite projects)
- The user's verified GitHub email must hold a seat on an Inventive UI license

## Decide which flow applies

| Situation | Flow |
|---|---|
| Project has no `.iui/` folder | **New project** |
| Repo already has a committed `.iui/` folder | **Joining a team repo** — do **not** run `iui init` |
| CI, Vercel, Netlify, Docker | Use the `iui-deploy` skill |

### New project

```bash
npm install -g inventive-ui
iui login                     # device code → approve in browser (GitHub)
iui init                      # interactive; or: iui init -y -f vite   (presets: vite | react)
iui install assets            # optional picker; or: iui install assets icons-lucide material-symbols
iui doctor
```

`iui init` registers the project, writes `theme.config.ts`, `component.config.ts`, `assets.config.json`, the project `.npmrc` (scope line only), `.iui/` metadata and `.iui/generated/bootstrap.generated.tsx`, and installs both `@inventive-ui/framework` and `@inventive-ui/components`. (`iui install components` is only needed to reinstall.)

The `vite` preset also writes `vite.config.ts`. For **Next.js and Webpack apps use `-f react` and wire the bundler by hand** (below) — `init` does not write `next.config` or `webpack.config`.

### Joining a team repo

```bash
npm install -g inventive-ui
iui login
iui setup          # writes .npmrc, installs from the lockfile, runs doctor
iui setup --fix    # also apply safe fixes
```

`iui setup` never upgrades packages. Use `iui update` for newer versions.

If login reports no seat, the license admin must run `iui team add <github-email>`, then the user runs `iui login` again.

### Monorepos

- Run `iui setup` from the **workspace root**; it installs at the root and runs doctor for every app with a `.iui/` folder.
- Per-app `iui init` (a `.iui/` in each app) is the recommended layout; `iui init --workspace` is the opt-in shared-root alternative.
- Target one app from anywhere with `-C`: `iui -C apps/docs update -y`.

## Bundler wiring (compile-first CSS)

Inventive UI generates CSS at dev/build time in Node. **Without the bundler plugin no utility CSS is produced.** `iui init -f vite` scaffolds the Vite config; Next.js and Webpack are wired by hand. Verify the wiring whenever styles are missing.

Full file-by-file setups: [references/vite-webpack.md](references/vite-webpack.md) and [references/nextjs.md](references/nextjs.md).

**Vite** — `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { inventiveUiVite, IUI_ASSET_OPTIMIZE_DEPS_EXCLUDE } from "@inventive-ui/framework/vite";

export default defineConfig({
  plugins: [...inventiveUiVite({ root: import.meta.dirname }), react()],
  optimizeDeps: { exclude: [...IUI_ASSET_OPTIMIZE_DEPS_EXCLUDE] },
});
```

Never add `@inventive-ui/framework` to `optimizeDeps.include` or `exclude` — the plugin handles it.

**Webpack** — `plugins: [...inventiveUiWebpack()]` from `@inventive-ui/framework/webpack`, plus `html-webpack-plugin` in the app.

**Next.js**
- `next.config.*`: `export default withIUI({ ... })` from `@inventive-ui/framework/next`
- Root layout: `import "@inventive-ui/framework/next/bootstrap"`, wrap with `<IUIRegistry>` (from `@inventive-ui/framework/next/registry`), and `<IUIProvider>` (from `@inventive-ui/framework`) inside it
- Add `suppressHydrationWarning` to `<html>` (theme class is set before hydration)
- **Turbopack is not supported** — `withIUI()` hooks Next's webpack build. On Next 16+, run `next dev --webpack` and `next build --webpack` (update the `package.json` scripts).
- App Router only, and React 19 is required (so Next 15+).

**App entry (Vite / Webpack)** — import the CLI-managed bootstrap bridge, then wrap the app:

```tsx
import "./iui/bootstrap";            // src/iui/bootstrap.ts, managed by iui
import { IUIProvider } from "@inventive-ui/framework";

createRoot(document.getElementById("root")!).render(
  <IUIProvider>
    <App />
  </IUIProvider>,
);
```

The generated bootstrap merges `theme.config.ts` + `assets.config.json`, registers `component.config.ts`, and initializes the framework before render. Do not edit `src/iui/bootstrap.ts` or anything in `.iui/generated/` — they are regenerated.

Confirm compile mode in the browser console: `globalThis.__IUI_BUILD__` should show `{ mode: "compile", ... }`.

## Using components

```tsx
import { Button, Tag } from "@inventive-ui/components";
// or per-component subpath: import { Button } from "@inventive-ui/components/Button";
```

Use **named imports**. `import * as UI from "@inventive-ui/components"` makes the compiler scan the whole package (larger CSS, logs a warning).

`iui list -a` shows every component available in the registry; `iui list` shows what the project has installed. Component docs: https://docs.inventiveui.com

## What to commit

| Commit | Never commit |
|---|---|
| `package.json` and **one** lockfile | Any `_authToken` value |
| `.iui/project.json`, `.iui/components.json`, `.iui/packages.json`, `.iui/workspace.json`, `.iui/generated/` | `.iui/cache/*`, `.iui/classes.cache.json`, `.iui/build-*`, `public/iui/` |
| `src/iui/bootstrap.ts` (CLI-managed bridge) | |
| `theme.config.ts`, `component.config.ts`, `assets.config.json` | `~/.npmrc` |
| Project `.npmrc` with the scope line (and, for CI, only the `${IUI_DEPLOY_TOKEN}` reference) | `.env` files |

## Everyday commands

| Need | Command |
|---|---|
| Health check (exit 1 on failure) | `iui doctor` / `iui doctor --fix` |
| CI / pre-commit check, no login | `iui doctor --config-only` |
| Upgrade framework, components, assets | `iui update` (`-y` for all, `--check` to only report) |
| Add / remove asset packages | `iui install assets <ids>` / `iui assets remove <id>` |
| Who am I / license window | `iui whoami`, `iui license` |

Asset package ids: `icons-lucide`, `icons-material`, `icons-phosphor`, `material-symbols`, `illustrations`, `logos`, `color-logos`, `flags`, `emoji`, `loaders`, `file-types`.

## Reference files

Read these when the summary above isn't enough:

| File | Contents |
|---|---|
| [references/cli-reference.md](references/cli-reference.md) | Every `iui` command, option, environment variable and exit code |
| [references/vite-webpack.md](references/vite-webpack.md) | Complete Vite and Webpack setups, plugin options, Storybook |
| [references/nextjs.md](references/nextjs.md) | Complete Next.js App Router setup, server/client import rules, errors |
| [references/project-files.md](references/project-files.md) | Every file the CLI creates, who owns it, `.gitignore`, monorepo layouts |
| [references/troubleshooting.md](references/troubleshooting.md) | Every `iui doctor` warning and fix; install, login, license, seat and device errors |

## Troubleshooting

Run `iui doctor` first and act on its warnings — it checks auth, registry reach, config tiers, plugin wiring, bootstrap paths and version drift. Exact warning texts and fixes: [references/troubleshooting.md](references/troubleshooting.md).

| Symptom | Fix |
|---|---|
| `401` / `404` installing `@inventive-ui/*` locally | `iui login`, then `iui setup` |
| `npm install` fails inside `apps/*` | Run `iui setup` from the monorepo root |
| Exit code 3 | Not signed in, session ended, or a user-only command run with just `IUI_DEPLOY_TOKEN` — run `iui login` |
| Exit code 4 | CLI too old — `npm install -g inventive-ui@latest` |
| Multiple lockfiles | Keep one package manager; set `"packageManager"` in `package.json` |
| `Cannot destructure property 'package' of 'node.target'` | Upgrade npm (10.8+) and framework (≥ 1.0.21), then delete `node_modules` + lockfile and reinstall. Do not use `--legacy-peer-deps` |
