# Troubleshooting

<!-- toc:start -->
**Contents**

- [doctor: account and registry (skipped by --config-only)](#doctor-account-and-registry-skipped-by---config-only)
- [doctor: package checks (skipped by --config-only)](#doctor-package-checks-skipped-by---config-only)
- [doctor: config tiers (**C**)](#doctor-config-tiers-c)
- [doctor: portability warnings (**C**)](#doctor-portability-warnings-c)
- [doctor: compile-first wiring (**C**, warnings)](#doctor-compile-first-wiring-c-warnings)
- [doctor: asset pipeline (**C**, warnings)](#doctor-asset-pipeline-c-warnings)
- [Install and registry errors](#install-and-registry-errors)
- [Login, session and device errors (exit code 3)](#login-session-and-device-errors-exit-code-3)
- [License and seat errors](#license-and-seat-errors)
- [Other](#other)
<!-- toc:end -->

Start with `iui doctor` (or `iui -C <app> doctor`). It prints `✔`/`✖` checks plus warnings and hints, ends with `All N checks passed` or `N issues found`, and exits **1** only for failed (`✖`) checks. Warnings never change the exit code unless `IUI_DOCTOR_STRICT=1` (then compile-first warnings fail).

`iui doctor --fix` applies safe repairs; `iui doctor --config-only` runs only the config sections (marked **C** below) with no auth or network. CI-specific failures (deploy tokens, hosting secrets) are covered by the `iui-deploy` skill.

## doctor: account and registry (skipped by `--config-only`)

| Output | Meaning → fix |
|---|---|
| ✖ `Not authenticated` | No session and no deploy token → `iui login`. |
| ✖ `License validation failed` | Signed in but the license could not be validated → `iui license`; if no seat, the admin runs `iui team add <email>`, then `iui login`. |
| ✖ `Cannot reach the Inventive UI registry` | Network, VPN or proxy → retry; check `IUI_API_URL` is not set to something odd. |
| ✖ `Deploy token expired or revoked` / `Deploy token cannot read @inventive-ui/framework` / `Could not verify the deploy token (registry unreachable)` | Registry-only mode (`IUI_DEPLOY_TOKEN` set, nobody signed in) → see `iui-deploy`. On a dev machine, `iui login` takes precedence over the token. |

## doctor: package checks (skipped by `--config-only`)

| Output | Meaning → fix |
|---|---|
| ✖ `package.json missing` (**C**) | Run from the app directory or use `-C <app>`. |
| ✖ `Not initialized` | No `.iui/project.json`. New project → `iui init`. Cloned repo → the repo owner must commit `.iui/`. At a monorepo root where only apps are initialized, use `iui setup` or `iui doctor` from the root (it checks every app) or `-C apps/x`. |
| ✖ `Framework not installed` | `iui install framework`. |
| ✖ `Framework declared but not installed` | `node_modules` missing → `iui setup` (or your package manager's install at the workspace root). |
| ✖ `React <v> found — requires 19.x` / ✖ `react-dom <v> found — requires 19.x` / ✖ `react-dom missing (required with React 19.x)` | Upgrade `react` and `react-dom` to 19.x together. |
| ✖ `Vite <v> found — requires 6.x or newer` | Upgrade Vite (and `@vitejs/plugin-react` 4+). |
| ✖ `Neither React nor Vite installed (requires React 19.x or Vite 6.x+)` | Install React 19 in the app. |
| ⚠ `Core packages could not be verified` | Framework or components missing → `iui install framework`, `iui install components`. |
| ✔ `Synced package.json with installed versions (…)` | Informational: `@inventive-ui/*` ranges in `package.json` were raised to match `node_modules`. Commit the change. |
| ⚠ `Framework v<x> is behind the latest v<y>` / `Components v<x> is behind the latest v<y>` | `iui update`. |
| ✖ `<n> stale component-slot file(s) from an older iui version` (**C**) | Leftover output from older CLIs → `iui doctor --fix`. Replace any app imports of `SlotRenderer`/`slots` from `src/iui/slot` with direct component usage. |
| ✖ `Generated bootstrap missing` | `.iui/generated/bootstrap.generated.tsx` absent → `iui doctor --fix`. |
| ✖ `Bootstrap bridge missing` | `src/iui/bootstrap.ts` absent → `iui doctor --fix`. |
| ✖ `Bootstrap config paths from project.json are missing` | A config file listed under `configs` in `.iui/project.json` was moved/deleted → restore it or fix the path, then `iui doctor --fix`. |
| ✖ `Generated bootstrap is stale` | Import paths no longer match `project.json`, or it still imports removed slot output → `iui doctor --fix`. |

## doctor: config tiers (**C**)

| Output | Meaning → fix |
|---|---|
| ✖ `component.config.ts not found` | `iui doctor --fix` scaffolds an empty one. |
| ✖ `TypeScript is not installed in this project` | Needed to type-check `component.config.ts` → `iui doctor --fix` installs it as a dev dependency. |
| ✖ `component.config.ts contains invalid values for installed component types` | Hints list the `tsc` errors → fix the values (prop names/variants must exist in the installed components version). |
| ✖ `theme.config.ts not found` | `iui doctor --fix` (needs the framework installed to scaffold). |
| ✖ `theme.config.ts violates three-config tier boundaries` with `- imports assets.config.json`, `- nests assets via assetsConfig`, `- contains inline assets block`, `- contains globalIcons …`, `- contains icon.library …` | Asset settings belong in `assets.config.json` → `iui doctor --fix` strips the import and `assets: assetsConfig`; move remaining asset keys by hand. |
| same, with `- contains component config keys (belongs in component.config.ts)` | Move `Button: {…}` etc. to `component.config.ts` (not auto-fixed). |
| ✖ `assets.config.json not found` / `is not valid JSON` / `failed schema validation` | Restore or fix the JSON (`iui init` writes defaults; asset installs merge). |
| ✖ `assets.config.json is missing icon.globalIcons` (also `logo.globalLogos`, `emoji.globalEmojis`, `colorLogo.globalColorLogos`) | The block exists but its alias map is empty → restore the alias map (re-running the asset install merges CLI defaults). |
| ✖ `component.config.ts contains asset keys (use assets.config.json)` | Move `globalIcons`, `globalLogos`, `globalEmojis`, `library:` to `assets.config.json`. |

## doctor: portability warnings (**C**)

| Warning | Fix |
|---|---|
| `project.json repoUrl is a local filesystem path — use a git remote URL` | Edit `repoUrl` in `.iui/project.json` to the remote URL. |
| `workspace.json contains deprecated iuiRoot — remove it (root is implicit)` | Delete the `iuiRoot` field. |
| `workspace.json packages entry is absolute: …` | Use paths relative to the `.iui/` root. |
| `scan.cache.json has N machine-specific absolute path key(s)` | Delete `.iui/cache/scan.cache.json` and restart dev. |

## doctor: compile-first wiring (**C**, warnings)

| Warning | Fix |
|---|---|
| `Vite tooling detected but no vite.config.* found` | `iui doctor --fix` scaffolds `vite.config.ts` (only `.ts/.mjs/.js` are detected). |
| `vite.config is missing inventiveUiVite() — compile-first CSS will not generate` | `plugins: [...inventiveUiVite({ root: import.meta.dirname }), react()]`, or `iui doctor --fix`. See [vite-webpack.md](vite-webpack.md). |
| `Webpack tooling detected but no webpack.config.* found` / `webpack.config is missing inventiveUiWebpack() …` | Add `plugins: [...inventiveUiWebpack()]` and install `html-webpack-plugin`. |
| `Next.js detected but no next.config.* found` / `next.config is missing withIUI() …` | `export default withIUI({ ... })` from `@inventive-ui/framework/next`. See [nextjs.md](nextjs.md). |
| `Next.js app should wrap the root layout with <IUIRegistry>` | Import `IUIRegistry` from `@inventive-ui/framework/next/registry` in the root layout. |
| `Next.js root layout should import bootstrap before render` | `import "@inventive-ui/framework/next/bootstrap"` in the layout and in `providers.tsx`. |
| `Next.js app should use <IUIProvider> for bootstrap-state runtime` | Wrap children with `<IUIProvider>` inside `IUIRegistry`. |
| `Do not import .generated style-map files into the browser (<file>)` | Remove the import; scanned folders already cover them. |
| `Framework v<x> is below compile-first minimum v1.0.50` | `iui update`. |
| `.gitignore missing IUI cache directory (.iui/cache/)` | Add `.iui/cache/` (and the other entries listed in [project-files.md](project-files.md)) to the app's own `.gitignore`. `iui setup` appends them only to the root `.gitignore`. |
| `Deprecated theme.config build.packageSafelist …` / `Deprecated compiler flags in theme.config build.* …` / `Deprecated scanPackages in theme.config …` | Delete those keys; keep `theme` and optional `scan: { dirs, safelist, include, exclude }`. |

The hint about avoiding dynamic utility templates (`` `p-${n}` ``) is printed with these warnings: classes must be static strings, map lookups or `scan.safelist` entries.

## doctor: asset pipeline (**C**, warnings)

| Warning | Fix |
|---|---|
| `Installed @inventive-ui/framework has no asset pipeline` | `iui update`. |
| `Icon library "<lib>" is configured but @inventive-ui/<pkg> is not installed` | `iui assets add <id>` (e.g. `icons-lucide`, `material-symbols`). |
| `<n> icon name(s) not found in "<lib>"` | Fix names in `assets.config.json` (`icon.globalIcons`, `icon.placeholder`, `icon.fallback`). |

## Install and registry errors

| Message / symptom | Fix |
|---|---|
| npm `E401` / `401 Unauthorized` on `api.inventiveui.com/registry/npm` locally | `iui login`, then `iui setup`. In CI → `iui-deploy`. |
| `404` for `@inventive-ui/*` from `registry.npmjs.org` | Project `.npmrc` scope line missing → `iui setup` writes it. |
| `npm install -g inventive-ui` returns 404 inside a cloned repo | The CLI is public and unscoped; check for a project `.npmrc` that overrides the default registry, or install from another directory. |
| `Failed to install @inventive-ui/<pkg>@<v>.` / `Could not upgrade … to v<v>.` | The package manager's error follows → fix it (often auth or lockfile), then retry. |
| `Could not resolve the latest version of <pkg> from the registry.` | Access problem → `iui doctor`, `iui login`. |
| `Expected <pkg>@<v> after install, but found …` | Install did not land (workspace hoisting, PM conflict) → reinstall at the workspace root, then retry. |
| `Found @inventive-ui/framework in package.json, but it is not installed …` | Run the package manager install, or `iui setup`. |
| `Could not sync the monorepo lockfile before installing packages.` / `Could not install project dependencies.` | Run the printed install command at the workspace root and fix its error. |
| `Multiple lockfiles found (…). Using <pm>.` | Delete extra lockfiles; set `"packageManager"` in the root `package.json`. |
| `package.json "packageManager" is <pm>, but the lockfile suggests …` | Align the field and the lockfile. |
| `npm install` fails inside `apps/*` | Workspace installs must run at the root → `iui setup` from the root. |
| `Multiple Inventive UI apps in this monorepo.` | `cd` into one app or use `-C apps/<app>`. |
| `Not an Inventive UI project.` | `iui init` (new) or `cd`/`-C` into an initialized app. |
| `This project is already initialized.` | Do not re-init; use `iui doctor` / `iui setup`. |
| `Invalid framework. Use "react" or "vite".` | `-f` accepts only those two; Next.js and Webpack use `react`. |
| `React 19.x and react-dom 19.x are required.` / `Vite 6.x or newer is required …` | Accept the CLI's upgrade offer or upgrade manually. |
| `Cannot scaffold theme.config.ts: @inventive-ui/framework is not installed …` | Framework install failed earlier → fix auth, `iui install framework`, then `iui doctor --fix`. |
| `Unknown asset package(s): …` | Use ids from `iui assets list`. |
| `Another iui command is changing this project.` | Wait for the other run; update every `iui` install to the latest version. |
| `This version was released after your update window ended …` (`REGISTRY_UPDATE_WINDOW_EXPIRED`) | Installed versions keep working; the admin renews with `iui license renew`. |
| `REGISTRY_PACKAGE_FORBIDDEN` | Deploy token scoped to other packages → new token with the right `--packages`. |

## Login, session and device errors (exit code 3)

| Message | Fix |
|---|---|
| `You are not signed in.` (`AUTH_REQUIRED`) | `iui login`. |
| `This command needs a signed-in user; IUI_DEPLOY_TOKEN only grants registry access.` (`USER_SESSION_REQUIRED`) | Run it on a developer machine after `iui login`; unset `IUI_DEPLOY_TOKEN` locally if it is exported. |
| `Your session expired.` / `This device was signed out.` / `Your session was ended for security (a refresh token was presented twice).` | `iui login` (interactive terminals offer it directly). |
| `Login was denied in the browser.` / `The login code expired before it was approved.` | `iui login` and approve within the time limit. |
| `This seat is already signed in on the maximum number of devices.` (`DEVICE_LIMIT_REACHED`) | Sign one out: `iui devices revoke <id>` from a signed-in machine, or pick a device to sign out on the approval page. |
| `Login cancelled.` (exit 130) | Ctrl-C during login; run it again. |

## License and seat errors

| Code / message | Fix |
|---|---|
| Approval page says there is no seat for your email | The purchase email or seat email must be a **verified** email on your GitHub account (GitHub → Settings → Emails), or the admin runs `iui team add <that-email>`; then `iui login`. |
| `REGISTRY_LICENSE_REQUIRED` | No active seat → admin adds your email; `iui login`. |
| `LICENSE_NOT_FOUND` / `Your license is not active.` | `iui login --force` and choose the right license; check `iui license`. |
| `LICENSE_ADMIN_REQUIRED` / `Only the license admin can …` | Ask the admin. |
| `TEAM_PLAN_REQUIRED` / `This license is an Individual plan…` | Seat management needs a Team plan. |
| `SEAT_LIMIT_REACHED` | Admin: `iui team seats buy <count>` or `iui team remove <email>`. |
| `SEAT_EXISTS` / `SEAT_NOT_FOUND` | Check `iui team list`. |
| `SEAT_ADMIN_PROTECTED` | Hand over the role first: `iui license transfer <email>`. |
| `SEAT_CHANGE_LIMIT_REACHED` | Removals are rate-limited; free seats can still be filled. |
| `ADMIN_TRANSFER_PENDING` | `iui license transfer --cancel` first. |
| "Updates available but your update window has expired." | Installed versions keep working; admin: `iui license renew`. |
| Holding several licenses | This device uses the one chosen at login; switch with `iui login --force`. |

## Other

| Symptom | Fix |
|---|---|
| Exit code 4 / `This CLI version is no longer supported.` | `npm install -g inventive-ui@latest`. |
| `Too many requests …` / `RATE_LIMITED` | Wait and retry. |
| `fetch failed`-style network errors | "Check your internet connection, VPN or proxy, then run the command again." |
| `Cannot run interactive … in non-interactive mode.` | Pass arguments and `-y` where supported (no TTY, or `IUI_CI=1`). |
| `--json is not supported by "iui <cmd>"` (exit 2) | Only `whoami`, `license show|transfer`, `devices list`, `deploy-token list|create`, `team list` support `--json`. |
| `Project registry validation failed; run iui doctor for diagnostics.` | Printed before a command inside a project → `iui doctor`, then `iui doctor --fix`. |
| `No OS credential store available; session saved to ~/.iui/session.json` | Expected on headless machines/containers; or set `IUI_CREDENTIAL_STORE=file` deliberately. |
| Styles missing in the browser | Check `globalThis.__IUI_BUILD__` → missing means the bundler plugin is not active; see [vite-webpack.md](vite-webpack.md) / [nextjs.md](nextjs.md). |
| `[IUI Dev] Class "…" was scanned but produced no CSS.` | The class token is invalid or unsupported; use a valid utility. |
