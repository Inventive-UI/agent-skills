---
name: iui-deploy
description: "Configures CI and hosting builds (Vercel, Netlify, GitHub Actions, Docker, Cloudflare, Render) for apps that depend on private @inventive-ui packages, using IUI_DEPLOY_TOKEN. Use when deploying an Inventive UI app, or when a build fails with E401/401 Unauthorized or 404 from api.inventiveui.com/registry/npm."
license: MIT
compatibility: "Projects that install @inventive-ui packages from the Inventive UI registry, managed with the iui CLI (npm package inventive-ui)."
metadata:
  author: Inventive UI
  version: "0.3.0"
---

# Deploying Inventive UI apps (CI and hosting)

`@inventive-ui/*` packages come from a private npm registry at `https://api.inventiveui.com/registry/npm`. On a developer machine, `iui login` puts a personal registry token in `~/.npmrc`. **Build machines have no such file**, so installs fail with:

```
npm error code E401
npm error 401 Unauthorized - GET https://api.inventiveui.com/registry/npm/@inventive-ui/...
```

The fix is always a **deploy token** supplied through the `IUI_DEPLOY_TOKEN` environment variable. Never use a personal login token in CI.

## Setup (any provider)

1. **Create a deploy token.** An Admin runs, signed in:

   ```bash
   iui deploy-token create "vercel" --days 90 --packages "*"
   ```

   `--days` is 1–365 (default 90). `--packages` takes ids like `framework,components` or `*`. Copy the printed token; it is shown once.

   **Paid add-ons are not included by default**, also with `--packages "*"`. A project that installs Charts or Localization needs them named: `--addons charts` or `--addons charts,localization`. Add `--translate` (with `--addons localization`) only when the build runs `iui i18n translate`, which spends translation credits.

2. **Store it as a secret** named exactly `IUI_DEPLOY_TOKEN` in the provider (see table below). It must be available **during install**, not only at runtime.

3. **Commit the project `.npmrc`** with the scope line and an **environment reference** — never the literal token:

   ```ini
   @inventive-ui:registry=https://api.inventiveui.com/registry/npm
   //api.inventiveui.com/registry/npm/:_authToken=${IUI_DEPLOY_TOKEN}
   ```

   `IUI_DEPLOY_TOKEN=<token> iui setup` writes this line for you. npm expands `${IUI_DEPLOY_TOKEN}` at install time.

4. **Redeploy.** If the old failure persists, redeploy without build cache.

## Where to put the secret

| Provider | Location | Notes |
|---|---|---|
| Vercel | Project → Settings → Environment Variables | Enable for Production **and** Preview (and Development if used). Variables are read at install time. |
| Netlify | Site configuration → Environment variables | Scope must include **Builds**. |
| GitHub Actions | Repo → Settings → Secrets and variables → Actions | Expose it: `env: IUI_DEPLOY_TOKEN: ${{ secrets.IUI_DEPLOY_TOKEN }}` on the install step. |
| Docker | Build secret | Use `RUN --mount=type=secret,id=iui ...` and export it for `npm ci`; do not bake it into an image layer with `ARG`/`ENV`. |
| Others | Build-time env var | Must be visible to the `npm install` / `npm ci` step. |

### GitHub Actions example

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: 20
    cache: npm
- run: npm ci
  env:
    IUI_DEPLOY_TOKEN: ${{ secrets.IUI_DEPLOY_TOKEN }}
- run: npx inventive-ui doctor --config-only   # optional: config check, no login needed
- run: npm run build
```

### Docker example

```dockerfile
COPY package.json package-lock.json .npmrc ./
RUN --mount=type=secret,id=iui_token \
    IUI_DEPLOY_TOKEN="$(cat /run/secrets/iui_token)" npm ci
```

Build with `docker build --secret id=iui_token,env=IUI_DEPLOY_TOKEN .`

## Alternative: inject auth at build time

If the team prefers a `.npmrc` with **only** the scope line, append auth in the build step instead:

```bash
printf '%s\n' "//api.inventiveui.com/registry/npm/:_authToken=${IUI_DEPLOY_TOKEN}" >> ~/.npmrc
npm ci
```

This works on GitHub Actions and Docker; on Vercel/Netlify the committed `${IUI_DEPLOY_TOKEN}` reference is simpler because install runs before custom build commands.

## Registry-only mode

With `IUI_DEPLOY_TOKEN` set and no signed-in user, the CLI runs in registry-only mode: `install`, `update`, `setup`, `assets`, `list` and `doctor` work; `init`, `whoami`, `team`, `devices` and `deploy-token` exit with code 3 (`USER_SESSION_REQUIRED`). Plain `npm ci` needs no CLI at all.

## Troubleshooting a failed deploy

| Symptom | Cause → fix |
|---|---|
| `E401` on a `.tgz` URL | No token reached npm: secret missing, wrong name, wrong environment scope (e.g. Preview), or `.npmrc` lacks the `_authToken=${IUI_DEPLOY_TOKEN}` line |
| `E401` although everything is set | Token expired or revoked — `iui deploy-token list`, create a new one, update the secret |
| Fails for only some packages | Token may have been created with a narrow `--packages` list — check `iui deploy-token list`, recreate with the needed ids or `*` |
| Fails for `@inventive-ui/charts` or `@inventive-ui/i18n` only | The token has no add-on access — create a new one with `--addons charts` or `--addons localization`. The license must have the add-on (`iui license addon`) |
| `404` for `@inventive-ui/*` | Scope line missing, so npm asked the public registry — add `@inventive-ui:registry=...` |
| Works locally, fails in CI | Local machine uses `~/.npmrc` from `iui login`; CI needs the deploy token |
| Literal token found in a committed `.npmrc` | Revoke it now (`iui deploy-token revoke <id>` or `iui logout` for a personal token), then switch to the `${IUI_DEPLOY_TOKEN}` reference |

## Rules

- Never write a real token into a committed file, a Dockerfile, or a log.
- Never use `NODE_AUTH_TOKEN` in app repos — it belongs to the Inventive UI API server only.
- Rotate: tokens expire (90 days by default). Note the expiry and revoke tokens when people leave (`iui deploy-token revoke <id>`).
