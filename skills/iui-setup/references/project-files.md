# Project files

<!-- toc:start -->
**Contents**

- [Ownership model](#ownership-model)
- [Files in the app](#files-in-the-app)
- [The three config files](#the-three-config-files)
- [.iui/ metadata](#iui-metadata)
- [Project .npmrc](#project-npmrc)
- [.gitignore entries the CLI appends](#gitignore-entries-the-cli-appends)
- [What to commit](#what-to-commit)
- [Files outside the project](#files-outside-the-project)
- [Monorepo layouts](#monorepo-layouts)
  - [Per-app (default, recommended)](#per-app-default-recommended)
  - [Shared root (--workspace, opt-in)](#shared-root---workspace-opt-in)
  - [Commands in a monorepo](#commands-in-a-monorepo)
<!-- toc:end -->

What `iui init` creates, what the CLI keeps managing afterwards, who owns each file, and what goes into git.

## Ownership model

The CLI follows **scaffold once, patch forever**:

1. Missing file → scaffold a default.
2. Existing file → patch or merge only the Inventive UI parts; never replace the whole file.
3. No drift → no write. `iui list` and `iui doctor` (without `--fix`) write nothing.

Files carrying the comment `// @iui-managed` are CLI-owned and may be rewritten. Without the marker a file is user-owned: the CLI only patches it where that is safe, or leaves it alone.

## Files in the app

| Path | Owner | Written by | Commit |
|---|---|---|---|
| `theme.config.ts` | **You** | `init` scaffolds from framework defaults; `doctor --fix` removes asset/legacy keys | Yes |
| `component.config.ts` | **You** | `init` scaffolds an empty override object; `update` appends new component keys | Yes |
| `assets.config.json` | Shared | `init` and asset installs write/merge it; your edits are preserved | Yes |
| `.npmrc` (project) | Shared | `init`/`setup` keep the scope line; other lines are untouched | Yes (no tokens) |
| `.gitignore` | You | `init`/`setup` (and `doctor --config-only --fix`) append cache entries if the file exists | Yes |
| `tsconfig.json` (and `tsconfig.app.json` for Vite solution-style configs) | You | `init`/`doctor --fix` merge needed keys; comments kept | Yes |
| `tsconfig.node.json` | You (unless scaffolded) | Vite preset: created or extended to include `vite.config.ts` | Yes |
| `vite.config.ts` | You (CLI scaffold is `@iui-managed`) | Vite preset: scaffolded or AST-patched | Yes |
| `next.config.*`, `webpack.config.*`, layouts, entry | **You** | Never written by the CLI | Yes |
| `src/iui/bootstrap.ts` | **CLI** (`@iui-managed`) | `init`, repairs | Yes |
| `.iui/project.json` | CLI | `init` | Yes |
| `.iui/components.json` | CLI | `init`, `install components`, `update` | Yes |
| `.iui/packages.json` | CLI | asset installs/removals | Yes |
| `.iui/workspace.json` | CLI | `init` (lists packages linked to this `.iui/`) | Yes |
| `.iui/generated/bootstrap.generated.tsx` | **CLI** (`@iui-managed`) | `init`, `install`, `update`, `assets`, `doctor --fix` | Yes |
| `.iui/generated/assets.d.ts` | Framework plugin | dev/build | Yes (inside `.iui/generated/`) |
| `.iui/cache/` | Framework plugin / CLI | dev/build, registry state and lock | **No** |
| `.iui-bootstrap.js`, `.iui-bootstrap-server.js`, `.iui-bootstrap-client.js` | Framework plugin | Webpack / Next compiles | **No** |
| `public/iui/` | Framework plugin | Next compiled stylesheet | **No** |
| Legacy: `.iui/classes.cache.json`, `.iui/build-*`, `.iui/utilities.css`, `.iui/slot-*` | Older versions | — | **No** |

Never edit `src/iui/bootstrap.ts` or anything in `.iui/generated/`; they are regenerated. If you need a custom bridge, write your own `src/iui/bootstrap.ts` without the `@iui-managed` marker and the CLI will skip it.

## The three config files

| File | Type (import) | Contains | Must not contain |
|---|---|---|---|
| `theme.config.ts` | `IUIThemeConfig` from `@inventive-ui/framework/config` | `theme` (mode, colors, typography, spacing, rounded…), `states`, `core`, optional `scan`, `compile` | An import of `assets.config.json`, `assets`, `globalIcons`, `icon.library`, component keys (`Button:`, `Badge:` …) |
| `assets.config.json` | `IUIAssetsConfig` | `binding`, `preload`, per-kind blocks (`icon`, `logo`, `colorLogo`, `emoji`, `illustration`…) with `library`, `global*` alias maps, `placeholder`, `fallback` | — |
| `component.config.ts` | `ComponentConfig` from `@inventive-ui/components/config` | Per-component `default` props, presets | `globalIcons`, `globalLogos`, `globalEmojis`, `library:` |

The generated bootstrap merges them at runtime; you never nest assets into the theme config.

Scaffolded `component.config.ts`:

```ts
import type { ComponentConfig } from "@inventive-ui/components/config";

export const componentConfig = {
  // Example:
  // Button: { default: { variant: "solid", appearance: "soft" } },
} satisfies ComponentConfig;
```

Generated bootstrap (shape; import paths depend on your layout):

```tsx
// @iui-managed
import theme from "../../theme.config";
import assets from "../../assets.config.json";
import { componentConfig as projectComponentConfig } from "../../component.config";
import { mergeProjectConfig, initFramework, registerBootstrapState } from "@inventive-ui/framework";
import { initConfig as initAssetsConfig } from "@inventive-ui/framework/assets";
// mergeProjectConfig → registerBootstrapState → initFramework → initAssetsConfig
```

The config paths come from `configs` in `.iui/project.json`; if you move a config file, update that entry and run `iui doctor --fix`.

## `.iui/` metadata

```json
// .iui/project.json
{
  "projectId": "…",
  "repoUrl": "https://github.com/acme/web",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "initScope": "package",
  "configs": {
    "theme": "./theme.config.ts",
    "assets": "./assets.config.json",
    "components": "./component.config.ts"
  }
}
```

| File | Content |
|---|---|
| `project.json` | Project id from registration, git remote URL (must not be a local path), `initScope` (`package` or `workspace`), config paths. Its presence marks the directory as initialized. |
| `components.json` | Installed component slugs → versions. |
| `packages.json` | Installed asset package ids → `{ version, installedAt }`. |
| `workspace.json` | `packages`: relative paths of packages using this `.iui/` (`["."]` for a single app). |

The framework version is read from `node_modules`, not from `.iui/`.

## Project `.npmrc`

```ini
@inventive-ui:registry=https://api.inventiveui.com/registry/npm
```

- The CLI upserts the scope line and **deletes any literal `_authToken` for the Inventive UI registry** from the project file. Other lines (your own registries, `save-exact`, …) stay.
- When `IUI_DEPLOY_TOKEN` is set, it also adds `//api.inventiveui.com/registry/npm/:_authToken=${IUI_DEPLOY_TOKEN}` (an environment reference). CI details: `iui-deploy` skill.
- Older CLI versions added `.npmrc` to `.gitignore`; current versions remove that managed entry. Commit the project `.npmrc`.
- Your personal registry token lives only in `~/.npmrc` (written by `iui login`).

## `.gitignore` entries the CLI appends

Only when `.gitignore` already exists (in a monorepo: the workspace root's `.gitignore`):

```gitignore
# IUI disposable cache (.iui/generated/ stays committed)
.iui/cache/
.iui/cache/slot-state.json
.iui/cache/slot.lock
.iui/slot-registration-state.json
.iui/slot-registration.lock
.iui/classes.cache.json
.iui/utilities.css
.iui/build-styles.generated.css
.iui/build-styles.generated.js
.iui/build-manifest.generated.js
.iui/build-css-inline.js
.iui/build-manifest.json
.iui/slot-warmup.generated.mjs
.iui-bootstrap-client.js
.iui-bootstrap-server.js
.iui-bootstrap.js
public/iui/
```

`iui doctor` warns `.gitignore missing IUI cache directory (.iui/cache/)` when the app's own `.gitignore` lacks the `.iui/cache/` line.

## What to commit

| Commit | Never commit |
|---|---|
| `package.json` and **one** lockfile; set `"packageManager"` | `.iui/cache/`, legacy `.iui/build-*`, `.iui/classes.cache.json` |
| `.iui/project.json`, `components.json`, `packages.json`, `workspace.json` | `.iui-bootstrap*.js`, `public/iui/` |
| `.iui/generated/` | Any literal `_authToken` |
| `src/iui/bootstrap.ts` | `~/.npmrc`, `.env*` |
| `theme.config.ts`, `component.config.ts`, `assets.config.json` | `IUI_DEPLOY_TOKEN` / `NODE_AUTH_TOKEN` values |
| Bundler config, tsconfig changes, project `.npmrc` | |

Teammates who clone run `iui setup`, never `iui init`.

## Files outside the project

| Path | Purpose |
|---|---|
| OS credential store (Keychain / Credential Manager / Secret Service) | Login session |
| `~/.iui/session.json` | Session fallback without a credential store (or `IUI_CREDENTIAL_STORE=file`), mode 0600 |
| `~/.npmrc` | `//api.inventiveui.com/registry/npm/:_authToken=<device token>` from `iui login`; removed by `iui logout` |
| `~/.iui/locks/` | Per-project locks held by modifying commands |
| `~/.iui/update-check.json` | Daily CLI update-check cache |

## Monorepo layouts

Installs always run at the **workspace root** (npm/pnpm/yarn/bun workspaces), and the project `.npmrc` and `.gitignore` edits go to the root as well. Configs and `.iui/` depend on the layout.

### Per-app (default, recommended)

```bash
cd apps/web && iui init -y -f vite
cd ../docs && iui init -y -f react
```

```
repo/
├── package.json            # workspaces
├── package-lock.json       # the only lockfile
├── .npmrc                  # scope line (root)
├── .gitignore              # cache entries (root)
└── apps/
    ├── web/
    │   ├── .iui/           # project.json (initScope: "package"), generated/, …
    │   ├── src/iui/bootstrap.ts
    │   ├── theme.config.ts
    │   ├── component.config.ts
    │   ├── assets.config.json
    │   └── vite.config.ts
    └── docs/
        ├── .iui/
        ├── src/iui/bootstrap.ts
        └── theme.config.ts …
```

Each app has its own theme, components and assets. Other workspace apps are untouched by `init`.

### Shared root (`--workspace`, opt-in)

```bash
iui init -y -f react --workspace     # from anywhere in the repo; runs at the workspace root
```

```
repo/
├── .iui/                   # one project (initScope: "workspace"); workspace.json lists every package
├── theme.config.ts         # shared configs at the root
├── component.config.ts
├── assets.config.json
└── apps/
    ├── web/src/iui/bootstrap.ts    # bridge → ../../../../.iui/generated/bootstrap.generated
    └── docs/src/iui/bootstrap.ts
```

- All workspace packages are linked and get a bridge. Running `iui init` later inside a new app under this root only links that app (adds it to `workspace.json`, writes its bridge).
- Requires a root `package.json`.

### Commands in a monorepo

| Task | Command |
|---|---|
| Clone-to-green | `iui setup` from the root (installs once, doctors every app with `.iui/`) |
| Check all apps | `iui doctor` from the root |
| Target one app | `iui -C apps/docs update -y`, `iui -C apps/docs install components` |
| Root has several initialized apps and you run `install`/`assets` there | Fails with "Multiple Inventive UI apps in this monorepo." → `cd` into one or use `-C` |
