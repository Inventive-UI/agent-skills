# `iui` CLI reference

<!-- toc:start -->
**Contents**

- [Auth levels used below](#auth-levels-used-below)
- [Global options](#global-options)
- [Command summary](#command-summary)
- [Account and license](#account-and-license)
  - [iui login](#iui-login)
  - [iui logout](#iui-logout)
  - [iui whoami](#iui-whoami)
  - [iui license](#iui-license)
  - [iui team (Team plan, license admin)](#iui-team-team-plan-license-admin)
  - [iui devices](#iui-devices)
  - [iui deploy-token](#iui-deploy-token)
- [Project setup](#project-setup)
  - [iui init](#iui-init)
  - [iui setup](#iui-setup)
- [Packages](#packages)
  - [iui install <framework|components|assets> [ids...]](#iui-install--ids)
  - [iui update](#iui-update)
  - [iui list](#iui-list)
  - [iui assets](#iui-assets)
- [Diagnostics](#diagnostics)
  - [iui doctor](#iui-doctor)
- [Project lock and preflight](#project-lock-and-preflight)
- [Environment variables](#environment-variables)
- [Exit codes](#exit-codes)
<!-- toc:end -->

Every command, subcommand and option of the `iui` CLI (npm package `inventive-ui`, installed with `npm install -g inventive-ui`). Run `iui --help` or `iui <command> --help` for the built-in text.

## Auth levels used below

| Level | Meaning |
|---|---|
| **None** | Runs without a session. |
| **User** | Needs a signed-in user (`iui login`). In an interactive terminal the CLI offers "Log in now?"; otherwise exits 3. With only `IUI_DEPLOY_TOKEN` set it exits 3 (`USER_SESSION_REQUIRED`). |
| **User or deploy token** | Signed-in user, or `IUI_DEPLOY_TOKEN` (registry-only mode). A signed-in user always takes precedence over the token. |
| **Admin** | Signed-in user who is the license admin. |

Registry-only mode applies when `IUI_DEPLOY_TOKEN` is set and nobody is signed in on the machine. Then `install`, `update`, `setup`, `assets`, `list` and `doctor` work; all other commands that need a user exit 3. See the `iui-deploy` skill for CI.

## Global options

These go **before** the command (`iui -C apps/docs doctor`).

| Option | Purpose |
|---|---|
| `-C, --cwd <dir>` | Run as if started in `<dir>` (target one monorepo app from anywhere). |
| `--json` | Machine-readable output (stdout carries only JSON). Supported only by `whoami`, `license show`, `license transfer`, `devices list`, `deploy-token list`, `deploy-token create`, `team list`. Any other command exits 2. |
| `--debug` | Print stack traces for errors (same as `IUI_DEBUG=1`). |
| `--no-color` | Disable ANSI colors. |
| `-q, --quiet` | Declared as "minimal output (also respects `IUI_QUIET=1`)". |
| `-V, --version` | Print the CLI version. |
| `-h, --help` | Help for the program or a command. |

## Command summary

| Command | Purpose | Auth |
|---|---|---|
| `iui login` | Sign in with GitHub (device code), link license, write registry token to `~/.npmrc` | None |
| `iui logout` | Revoke this device's session, remove local credentials | None |
| `iui whoami` | Show identity, role, plan, license and update window | User |
| `iui license [show]` | Plan, status, role, seats, update window | User |
| `iui license transfer [email]` | Offer the admin role to another email | Admin |
| `iui license renew` | Open a checkout for another year of updates | Admin |
| `iui team [list]` | List seat assignments | Admin (Team plan) |
| `iui team add [email]` | Give an email a seat | Admin (Team plan) |
| `iui team remove [email]` | Remove a seat | Admin (Team plan) |
| `iui team seats buy [count]` | Checkout for extra seats | Admin (Team plan) |
| `iui devices [list]` | List devices signed in on your seat | User |
| `iui devices revoke [device-id]` | Sign a device out | User |
| `iui deploy-token [list]` | List deploy tokens | User (license admin creates tokens) |
| `iui deploy-token create [name]` | Create a CI/hosting token | User (license admin) |
| `iui deploy-token revoke <token-id>` | Revoke a token | User (license admin) |
| `iui init` | Initialize Inventive UI in the current app | User |
| `iui setup` | Clone-to-green: `.npmrc`, install from lockfile, doctor | User or deploy token |
| `iui install framework` | Install/reinstall `@inventive-ui/framework` | User or deploy token |
| `iui install components` | Install/reinstall `@inventive-ui/components`, sync project registry | User or deploy token |
| `iui install assets [ids...]` | Install asset packages (same as `iui assets add`) | User or deploy token |
| `iui update` | Check and apply framework, component, asset and CLI updates | User or deploy token |
| `iui list` | Installed framework, components, assets for this project | None |
| `iui assets add [ids...]` | Install asset packages (picker when none given) | User or deploy token |
| `iui assets remove <id>` | Uninstall an asset package | User or deploy token |
| `iui assets list` | All asset packages with installed status | User or deploy token |
| `iui doctor` | Project health diagnostics | None (auth checks report, not gate) |

## Account and license

### `iui login`

Shows a code, opens the browser; you approve the device after signing in with GitHub. The session goes to the OS credential store (falls back to `~/.iui/session.json`, owner-only, on headless machines). Writes the device registry token line to `~/.npmrc`. Reuses a valid session unless `--force`.

| Option | Purpose |
|---|---|
| `-f, --force` | Sign this device out and sign in again (also how you switch license when you hold several). |
| `--bootstrap` | After login (interactive terminals only), offer to run `iui init` and the asset picker. |

```bash
iui login
iui login --force
iui login --bootstrap
```

### `iui logout`

Revokes the session on the server, then removes the OS credential store entry and the registry line from `~/.npmrc`. If the server is unreachable it signs out locally only.

```bash
iui logout
```

### `iui whoami`

```bash
iui whoami
iui --json whoami
```

### `iui license`

| Subcommand / option | Purpose |
|---|---|
| `iui license` / `iui license show` | Plan, status, your role, issued date, updates-until, seats. |
| `iui license transfer <email>` | Offer the admin role; the recipient accepts in the browser (their GitHub must have that verified email). Prompts to confirm. |
| `iui license transfer` (no email) | Show the pending offer, if any. |
| `transfer --cancel` | Withdraw the pending offer. |
| `transfer -y, --yes` | Skip the confirmation (required without a TTY). |
| `iui license renew` | Create a renewal checkout and open it. |
| `renew --no-open` | Print the checkout URL only. |

```bash
iui license
iui license transfer new-admin@example.com --yes
iui license renew --no-open
```

### `iui team` (Team plan, license admin)

| Subcommand / option | Purpose |
|---|---|
| `iui team` / `iui team list` | Active seats. |
| `list --all` | Include inactive/removed seat records. |
| `iui team add [email]` | Add a seat; prompts for the email if omitted. |
| `iui team remove [email]` | Remove a seat; prompts and confirms. |
| `remove -y, --yes` | Skip confirmation (required without a TTY). |
| `iui team seats buy [count]` | Checkout for extra seats (Team plans: 5 to 25 seats). |
| `seats buy --no-open` | Print the checkout URL only. |

```bash
iui team add teammate@example.com
iui team remove teammate@example.com --yes
iui team seats buy 3 --no-open
```

### `iui devices`

| Subcommand | Purpose |
|---|---|
| `iui devices` / `iui devices list` | Devices signed in on your seat and the device limit. |
| `iui devices revoke [device-id]` | Sign a device out; picker + confirmation when the id is omitted. |

```bash
iui devices
iui devices revoke abc123
```

### `iui deploy-token`

| Subcommand / option | Purpose | Default |
|---|---|---|
| `iui deploy-token` / `list` | All tokens (active, expired, revoked). | |
| `create [name]` | Create a token; printed once. | |
| `create --days <days>` | Validity, integer 1–365. | `90` |
| `create --packages <list>` | Comma-separated package ids, or `*`. | `*` |
| `revoke <token-id>` | Revoke immediately. | |

```bash
iui deploy-token create "github-actions" --days 90 --packages "*"
iui deploy-token revoke tok_abc123
```

CI usage of the token belongs to the `iui-deploy` skill.

## Project setup

### `iui init`

Initializes the current package (or the workspace root with `--workspace`). Steps: check React 19 (and Vite 6+ for the `vite` preset, installing them when you agree) → verify login and license → register the project → write `.iui/project.json` → configure project `.npmrc` and `~/.npmrc` → install `@inventive-ui/framework` and `@inventive-ui/components` → write `assets.config.json`, `theme.config.ts`, tsconfig patches, `vite.config.ts` (vite preset only), `component.config.ts` → write `.iui/generated/bootstrap.generated.tsx` and the `src/iui/bootstrap.ts` bridge.

Refuses when there is no `package.json`; prints "This project is already initialized." when `.iui/project.json` exists. Run inside a monorepo app whose ancestor already has `.iui/` (a `--workspace` setup), it only links that app (writes its bridge).

| Option | Purpose |
|---|---|
| `-f, --framework <preset>` | `react` or `vite` only. Use `react` for Next.js and Webpack apps (the CLI does not write `next.config` or `webpack.config`). |
| `-y, --yes` | Non-interactive; accept default confirmations. Without `-f`, the preset is auto-detected (Vite config or `vite` installed → `vite`, else React). |
| `--workspace` | Monorepo only: one shared `.iui/` at the workspace root, linked to every workspace package. |

```bash
iui init
iui init -y -f vite
iui init -y -f react            # Next.js / Webpack apps
iui init -y -f react --workspace
```

### `iui setup`

For a cloned repo that already has `.iui/`. Writes `~/.npmrc` auth (user mode) and the project `.npmrc` scope line (plus `${IUI_DEPLOY_TOKEN}` reference when that variable is set), removes an old `.npmrc` entry from `.gitignore`, appends cache entries to an existing `.gitignore`, runs the full install (`npm install` / `pnpm install` / `yarn install` / `bun install`) at the workspace root, then runs `iui doctor` for every initialized app. Never upgrades packages.

| Option | Purpose |
|---|---|
| `--fix` | Run doctor with safe fixes. |
| `-y, --yes` | Non-interactive with default confirmations. |

```bash
iui setup
iui setup --fix
```

Package manager detection: `"packageManager"` in the root `package.json` wins; else the single lockfile; with several lockfiles it warns and picks bun > pnpm > yarn > npm; default npm.

## Packages

### `iui install <framework|components|assets> [ids...]`

`<target>` is required and must be one of the three choices. Framework and components require an initialized project (`.iui/project.json`); from a monorepo root with several initialized apps it asks you to `cd` into one or use `-C`. Installs run at the workspace root; the package manager installs an **exact** version from the registry, then `package.json` is synced.

| Target | Purpose |
|---|---|
| `framework` | Install/reinstall `@inventive-ui/framework`. |
| `components` | Install/reinstall `@inventive-ui/components`, regenerate bootstrap, remove stale slot output. |
| `assets [ids...]` | Same as `iui assets add`. |

```bash
iui install framework
iui -C apps/docs install components
iui install assets icons-lucide material-symbols
```

### `iui update`

Reports a newer CLI, then (inside a project) lists component, components-package, framework and asset updates. Respects the license update window: versions released after it are shown but not installed. Only touches `.npmrc`, lockfile and `node_modules` once something is selected.

| Option | Purpose |
|---|---|
| `-y, --yes` | Apply all eligible updates without prompts. |
| `--check` | Report only; exit code **1** when any update (including a CLI update) exists. |

```bash
iui update
iui update -y
iui update --check
iui -C apps/docs update -y
```

### `iui list`

| Option | Purpose |
|---|---|
| (none) | Framework, components and asset packages of this project (needs `.iui/`). |
| `-a, --available` | Every component in the remote registry, marking installed ones. Works outside a project. |

```bash
iui list
iui list -a
```

### `iui assets`

| Subcommand / option | Purpose |
|---|---|
| `add [ids...]` | Install packages; interactive picker when no ids. Validates the license in user mode. Unknown ids fail with a pointer to `iui assets list`. |
| `remove <id>` | Uninstall and update `assets.config.json`; asks to confirm. |
| `remove -y, --yes` | Skip confirmation (required without a TTY). |
| `list` | All packages by category with installed status. |

Package ids: `icons-lucide`, `icons-material`, `icons-phosphor`, `material-symbols`, `illustrations`, `logos`, `color-logos`, `flags`, `emoji`, `loaders`, `file-types` (npm names are `@inventive-ui/<id>`).

```bash
iui assets add
iui assets add illustrations flags
iui assets remove icons-lucide --yes
```

## Diagnostics

### `iui doctor`

Read-only by default; exit code **1** when any check fails (warnings do not fail). From a monorepo root it checks every app with `.iui/`. Full check list: [troubleshooting.md](troubleshooting.md).

| Option | Purpose |
|---|---|
| `--fix` | Safe repairs: scaffold missing `theme.config.ts`/`component.config.ts`, strip asset keys from `theme.config.ts`, patch tsconfig and `vite.config.ts` (Vite projects), regenerate bootstrap, remove stale slot output, install TypeScript if missing. With `--config-only` it also appends `.gitignore` cache entries. |
| `--config-only` | Config tiers, stale slot output, compile-first wiring and asset checks only. No auth, no registry. For CI and pre-commit. |

```bash
iui doctor
iui doctor --fix
iui doctor --config-only
iui -C apps/docs doctor
```

## Project lock and preflight

- `init`, `setup`, `install`, `update` (not `--check`), `assets add|remove` and `doctor --fix` hold a per-project lock. A second run waits, then fails with "Another iui command is changing this project."
- Inside an initialized project every command first validates the project registry; `install`, `update`, `assets` and `doctor --fix` may repair it ("Project registry repaired").
- A daily notice reports a newer CLI (never in CI, with `--json`, or without a terminal).

## Environment variables

| Variable | Effect |
|---|---|
| `IUI_DEPLOY_TOKEN` | Registry credential for CI/hosting; enables registry-only mode when no user is signed in; makes `setup`/`init` write the `${IUI_DEPLOY_TOKEN}` auth reference into the project `.npmrc`. |
| `IUI_CI=1` | Trusted CI: never prompt. No "Log in now?" offer; interactive pickers fail with "Cannot run interactive … in non-interactive mode" (pass ids/emails and `-y` instead). |
| `CI` | Any value disables login prompts and the update notice; `true`/`1` hides the banner. |
| `IUI_YES=1` | Auto-confirm the `iui init` started by `iui login --bootstrap`. |
| `IUI_CREDENTIAL_STORE=file` | Skip the OS credential store; use `~/.iui/session.json`. |
| `IUI_NO_UPDATE_NOTICE=1` | Disable the daily CLI update notice (`NO_UPDATE_NOTIFIER` also works). |
| `IUI_NO_BANNER=1` | Hide the banner. |
| `IUI_DEBUG=1` | Print stack traces (same as `--debug`). |
| `IUI_DOCTOR_STRICT=1` | Treat doctor's compile-first warnings as failures. |
| `IUI_ICON_DEFAULT_CHOICE` | `keep` or `switch`: answer the "which icon library is default" prompt when installing a second icon set. |
| `IUI_ILLUSTRATION_STYLE_CHOICE` | Pre-select the illustration style (case-insensitive style name). |
| `IUI_EMOJI_FAMILY_CHOICE` | Pre-select the emoji family. |
| `NO_COLOR` / `FORCE_COLOR=0` | Disable colors. |
| `NPM_CONFIG_USERCONFIG` | Alternate path for the user `.npmrc` the CLI writes the registry token to. |
| `IUI_API_URL` | Override the API origin (default `https://api.inventiveui.com`). Non-default hosts must be HTTPS and need `IUI_ALLOW_CUSTOM_API=1`, except localhost. |

Never set `NODE_AUTH_TOKEN` in an app repo.

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Success (also `--help`, `--version`). |
| `1` | Error; `doctor` found failing checks; `update --check` found updates. |
| `2` | Usage error: unknown command/option, missing argument, invalid `install` target, `--json` on an unsupported command. |
| `3` | Sign-in required: not signed in, session expired/revoked, login denied/expired, device limit reached, or a user command run with only `IUI_DEPLOY_TOKEN` (`USER_SESSION_REQUIRED`). |
| `4` | CLI too old for the API (`CLI_UPGRADE_REQUIRED`): `npm install -g inventive-ui@latest`. |
| `130` | Cancelled (Ctrl-C during login, or a cancelled prompt). |
