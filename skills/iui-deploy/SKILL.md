---
name: iui-deploy
description: "Configures CI and hosting builds (GitHub Actions, Vercel, Netlify, Cloudflare Pages, Render, Docker) for apps that depend on private @inventive-ui packages, using a deploy token in the IUI_DEPLOY_TOKEN secret. Use when deploying an Inventive UI app, or when a build fails with E401/401 Unauthorized or 404 from api.inventiveui.com/registry/npm."
license: MIT
compatibility: "Projects that install @inventive-ui packages from the Inventive UI registry, managed with the iui CLI (npm package inventive-ui), on Node.js 20.19+ or 22.12+."
metadata:
  author: Inventive UI
  summary: "CI and hosting builds with a deploy token; 401 or 404 from the registry in a build"
  version: "0.4.4"
---

# Deploying Inventive UI apps (CI and hosting)

`@inventive-ui/*` packages come from a private npm registry at `https://api.inventiveui.com/registry/npm`. On a developer machine, `iui login` puts a personal registry token in `~/.npmrc`. **Build machines have no such file**, so installs fail with:

```
npm error code E401
npm error 401 Unauthorized - GET https://api.inventiveui.com/registry/npm/@inventive-ui/...
```

The fix is always a **deploy token** in a build secret named `IUI_DEPLOY_TOKEN`. Never use a personal login token in CI.

## The token is the person's, never yours

A deploy token is a credential. You never create it, ask for it, read it, or write its value anywhere: not in a command, a file, a log or this conversation. You write configuration that **refers** to the secret by name (`IUI_DEPLOY_TOKEN`, `${IUI_DEPLOY_TOKEN}`); the person creates the token and stores it.

Ask a license Admin to run, in their own terminal (it needs their sign-in):

```bash
iui deploy-token create "github-actions" --days 90
```

The token is printed once; they paste it into the provider's secret settings (table below). With the GitHub CLI they can send it straight into the secret without it being printed:

```bash
iui deploy-token create "github-actions" --days 90 --json \
  | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => process.stdout.write(JSON.parse(s).token.token))" \
  | gh secret set IUI_DEPLOY_TOKEN
```

What to tell them about the options:

- `--days` is 1–365 (default 90). `--packages` takes ids like `framework,components`, or `*` (the default) for all.
- **Paid add-ons are not included by default**, also with `--packages "*"`. A project that installs Charts or Localization needs them named: `--addons charts` or `--addons charts,localization`.
- `--translate` (with `--addons localization`) lets the build run `iui i18n translate`, which **spends translation credits**. Only the person decides that; suggest it only when they ask for translation in CI.

## Setup

1. **The project `.npmrc` holds only the scope line.** `iui init` and `iui setup` write it; commit it:

   ```ini
   @inventive-ui:registry=https://api.inventiveui.com/registry/npm
   ```

   **Never add an auth line to the project `.npmrc`, not even `${IUI_DEPLOY_TOKEN}`.** npm reads that file on every machine: where the variable is not set (a developer's laptop) the install fails with 401. `iui setup`, `iui install` and `iui init` stop on such a line and `iui doctor` warns about it.

2. **The secret** `IUI_DEPLOY_TOKEN` is stored by the person (above). It must be available **during install**, not only at runtime.

3. **Install with the CLI:** `npx inventive-ui@latest setup --yes` is the install step. It writes the `${IUI_DEPLOY_TOKEN}` reference to the build machine's user-level `.npmrc` (and `.yarnrc.yml` for Yarn 2+), then, on a build server (`CI` set), runs the lockfile install: `npm ci`, `pnpm install --frozen-lockfile`, `yarn install --immutable` (Yarn 2+), `yarn install --frozen-lockfile` (Yarn 1) or `bun install --frozen-lockfile`. With no lockfile committed it runs a plain install. Always `npx inventive-ui`: on npm, `iui` is a different package.

4. **Redeploy.** If the old failure persists, redeploy without the build cache.

## Per provider

| Provider | Secret | Install |
|---|---|---|
| GitHub Actions | Repo → Settings → Secrets and variables → Actions | Install step `npx inventive-ui@latest setup --yes`, with `env: IUI_DEPLOY_TOKEN: ${{ secrets.IUI_DEPLOY_TOKEN }}` (example below) |
| Vercel | Project → Settings → Environment Variables, for Production **and** Preview (and Development if used) | Project → Settings → Build and Deployment → **Install Command** `npx inventive-ui@latest setup --yes`, or `"installCommand"` in `vercel.json` |
| Netlify | Site configuration → Environment variables, scope **Builds** | Netlify installs before the build and has no install command setting, so give it the registry config through its `NPM_RC` variable (below) |
| Cloudflare Pages | Settings → Variables and Secrets, for Production and Preview; add `SKIP_DEPENDENCY_INSTALL` = `1` | Build command `npx inventive-ui@latest setup --yes && npm run build` |
| Render | Environment → environment variable | Build command `npx inventive-ui@latest setup --yes && npm run build` |
| Docker | A build secret (below); never `ARG` or `ENV`, which stay in the image | The package manager alone, with the secret mounted (below) |
| Other CI | A build-time secret visible to the install step | `npx inventive-ui@latest setup --yes` before the build |

### GitHub Actions example

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: 22
    cache: npm
- name: Install dependencies
  env:
    IUI_DEPLOY_TOKEN: ${{ secrets.IUI_DEPLOY_TOKEN }}
  run: npx inventive-ui@latest setup --yes
- run: npm run build
```

### Netlify

Set a second variable, `NPM_RC`, to these two lines. They name the registry and refer to the secret; they hold no credential themselves:

```ini
@inventive-ui:registry=https://api.inventiveui.com/registry/npm
//api.inventiveui.com/registry/npm/:_authToken=${IUI_DEPLOY_TOKEN}
```

### Docker example

An install layer copies only the package files, so it installs with the package manager (see [Without the CLI](#without-the-cli)). The image keeps the reference, never the token:

```dockerfile
COPY package.json package-lock.json .npmrc ./
RUN printf '%s\n' '//api.inventiveui.com/registry/npm/:_authToken=${IUI_DEPLOY_TOKEN}' >> ~/.npmrc
RUN --mount=type=secret,id=iui_token \
    IUI_DEPLOY_TOKEN="$(cat /run/secrets/iui_token)" npm ci
```

Build with `docker build --secret id=iui_token,env=IUI_DEPLOY_TOKEN .`

## Without the CLI

To install with the package manager alone, add the reference to the build machine's user-level `.npmrc`. Use single quotes, so the shell writes the reference and npm reads the token at install time:

```bash
printf '%s\n' '//api.inventiveui.com/registry/npm/:_authToken=${IUI_DEPLOY_TOKEN}' >> ~/.npmrc
npm ci
```

## Registry-only mode

With `IUI_DEPLOY_TOKEN` set and no signed-in user, the CLI runs in registry-only mode: `install`, `update`, `setup`, `assets`, `list` and `doctor` work; `init`, `whoami`, `team`, `devices` and `deploy-token` exit with code 3 (`USER_SESSION_REQUIRED`).

## Troubleshooting a failed deploy

| Symptom | Cause → fix |
|---|---|
| `E401` on a `.tgz` URL | No token reached the install: secret missing, wrong name, wrong environment scope (like Preview), or the install step is not `iui setup` (or the reference was not added) |
| `E401` on a developer machine after a CI change | An auth line was added to the project `.npmrc`; remove it, keep the scope line only |
| `E401` although everything is set | Token expired or revoked: an Admin runs `iui deploy-token list`, creates a new one, and the person updates the secret |
| Fails for only some packages | The token was created with a narrow `--packages` list: an Admin checks `iui deploy-token list` and creates one with the needed ids or `*` |
| Fails for `@inventive-ui/charts` or `@inventive-ui/i18n` only | The token has no add-on access: an Admin creates one with `--addons charts` or `--addons localization`. The license must have the add-on (`iui license addon`) |
| `404` for `@inventive-ui/*` | Scope line missing, so npm asked the public registry: add `@inventive-ui:registry=...` to the project `.npmrc` |
| `npm ci` fails: lockfile out of sync | Someone changed `package.json` without updating the lockfile: run `npm install` locally and commit the lockfile |
| Works locally, fails in CI | The local machine uses `~/.npmrc` from `iui login`; CI needs the deploy token |
| A real token in a committed file | Tell the person to revoke it now (`iui deploy-token revoke <id>`, or `iui logout` for a personal token), then remove it from the file |

## Rules

- Never create, request, read or write a token value. Refer to `IUI_DEPLOY_TOKEN` by name only.
- Never add an auth line to the project `.npmrc`.
- Never use `NODE_AUTH_TOKEN` in app repos; it belongs to the Inventive UI API server only.
- Creating, revoking and rotating tokens is the Admin's: suggest the command, never run it. Tokens expire (90 days by default); revoke them when people leave (`iui deploy-token revoke <id>`).
