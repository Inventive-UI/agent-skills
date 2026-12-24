# Next.js setup (App Router)

> **Not supported yet.** Some Inventive UI components do not work in Next.js. Supported bundlers are Vite and Webpack. Tell the user this before following anything below; this page is for experiments only.

<!-- toc:start -->
**Contents**

- [Requirements and caveats](#requirements-and-caveats)
- [1. Initialize](#1-initialize)
- [2. package.json scripts (Next 16+)](#2-packagejson-scripts-next-16)
- [3. next.config.ts](#3-nextconfigts)
- [4. Root layout — app/layout.tsx](#4-root-layout--applayouttsx)
  - [What IUIRegistry injects during SSR](#what-iuiregistry-injects-during-ssr)
- [5. Client providers — app/providers.tsx](#5-client-providers--appproviderstsx)
- [6. Use components](#6-use-components)
- [7. theme.config.ts](#7-themeconfigts)
- [Import rules: where each entry may be used](#import-rules-where-each-entry-may-be-used)
- [Verify](#verify)
- [Files the integration writes (gitignore them)](#files-the-integration-writes-gitignore-them)
- [Common errors](#common-errors)
<!-- toc:end -->

Inventive UI generates its CSS in Node during `next dev` / `next build`. In Next.js that work is done by `withIUI()` (a **webpack** hook) plus `<IUIRegistry>` (SSR head injection). The CLI does **not** write `next.config.*` or the layout files; wire them by hand as shown here, then let `iui doctor` confirm.

## Requirements and caveats

| Item | Requirement |
|---|---|
| React | 19.x (`iui init` refuses React 18, so Next.js 15+ in practice) |
| Router | App Router. `IUIRegistry` uses `useServerInsertedHTML` from `next/navigation`, which only exists in the App Router. There is no Pages Router registry. |
| Bundler | **Webpack.** `withIUI()` only hooks `webpack()`; under Turbopack no CSS is generated. On Next 16+, where Turbopack is the default, run `next dev --webpack` and `next build --webpack`. On Next 15, do not pass `--turbopack`. |
| Init preset | `iui init -f webpack` (the `vite` preset is for Vite apps only). |

## 1. Initialize

```bash
iui login
iui init -y -f webpack
iui install assets            # optional
```

`iui init` writes `theme.config.ts`, `component.config.ts`, `assets.config.json`, `.iui/` and the bridge `src/iui/bootstrap.ts` (created even when your app has no `src/` folder; the Next integration looks for it there). See [project-files.md](project-files.md).

## 2. `package.json` scripts (Next 16+)

```json
{
  "scripts": {
    "dev": "next dev --webpack",
    "build": "next build --webpack",
    "start": "next start"
  }
}
```

## 3. `next.config.ts`

```ts
import type { NextConfig } from "next";
import { withIUI } from "@inventive-ui/framework/next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default withIUI(nextConfig);
```

`withIUI` is also the default export (`import withIUI from "@inventive-ui/framework/next"`). `.mjs`/`.js` configs work the same way.

What `withIUI(nextConfig)` does:

| Effect | Detail |
|---|---|
| `transpilePackages` | Adds `@inventive-ui/framework` (its registry/bootstrap entries ship as TypeScript). Your own entries are kept. |
| `iui-bootstrap` alias | Writes `.iui-bootstrap-server.js` / `.iui-bootstrap-client.js` in the app root and aliases `iui-bootstrap` to them. They import `src/iui/bootstrap.ts` and the build manifest. |
| Compile-first CSS | Scans `src`, `app`, `pages`, `components`, `.iui` (those that exist), writes `public/iui/{hash}.css` and `.iui/cache/*`. |
| Asset scan | Binds the icon/logo/flag glyphs your code uses. |
| Watch | Ignores `.iui/cache/` to avoid rebuild loops. |
| Your `webpack()` | Still called after the IUI changes. |

`withIUI` takes only the Next config; it has no IUI options. It finds `theme.config.ts` (or `.js`/`.mjs`) in the app root.

## 4. Root layout — `app/layout.tsx`

Server component. Import the bootstrap first, wrap the body content in `IUIRegistry`, and put the client providers inside it.

```tsx
import "@inventive-ui/framework/next/bootstrap";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IUIRegistry } from "@inventive-ui/framework/next/registry";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "My app",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <IUIRegistry>
          <Providers>{children}</Providers>
        </IUIRegistry>
      </body>
    </html>
  );
}
```

- `suppressHydrationWarning` on `<html>`: the blocking `#iui-theme-init` script sets the theme (e.g. dark mode) on `<html>` before React hydrates, so its attributes differ from the server HTML by design.
- `IUIRegistry` is a client component; rendering it from a server layout is fine.

### What `IUIRegistry` injects during SSR

| Tag | When |
|---|---|
| `<script id="iui-theme-init">` | First flush, when a theme config is available. Applies light/dark before paint. |
| `<link rel="stylesheet" data-iui-build href="/iui/{hash}.css">` | First flush, once the plugin has written `public/iui/{hash}.css`. Preferred delivery. |
| `<style data-iui-build>` | First flush, only when the linked file is not ready yet (early dev compiles). |
| `<style data-iui-ssr>` | Critical CSS for classes registered during render, only when no build stylesheet exists. |

Props (all optional):

| Prop | Purpose |
|---|---|
| `config` | Theme config for the init script; defaults to the config registered by the bootstrap. |
| `criticalClassNames` | Seed classes for the critical-CSS fallback. |

`IUIBox` (also from `@inventive-ui/framework/next/registry`) renders an element and registers its `className` for critical CSS; rarely needed when the build stylesheet is linked.

## 5. Client providers — `app/providers.tsx`

```tsx
"use client";

import "@inventive-ui/framework/next/bootstrap";
import type { ReactNode } from "react";
import { IUIProvider } from "@inventive-ui/framework";

export function Providers({ children }: { children: ReactNode }) {
  return <IUIProvider>{children}</IUIProvider>;
}
```

- The bootstrap import here runs the generated bootstrap in the **client** bundle graph (the layout import covers the server graph). It merges `theme.config.ts` + `assets.config.json`, registers `component.config.ts` and initializes the framework before render.
- `IUIProvider` with no props reads the config and component config the bootstrap registered. Passing `config` / `componentConfig` props overrides them (advanced; the standard path needs neither).
- Keep this file at `app/providers.tsx` or `src/app/providers.tsx`: those are the paths `iui doctor` reads (with `app/layout.tsx`, `src/app/layout.tsx`) when it checks for the bootstrap import, `IUIRegistry` and `IUIProvider`.

With a `src/app/` layout, use the same files under `src/app/`.

## 6. Use components

```tsx
// app/page.tsx
import { Dashboard } from "./dashboard";

export default function Page() {
  return <Dashboard />;
}
```

```tsx
// app/dashboard.tsx
"use client";

import { Button } from "@inventive-ui/components";

export function Dashboard() {
  return (
    <main className="p-6 flex gap-3">
      <Button>Save</Button>
    </main>
  );
}
```

Use components from client components, as shown. Use named imports; utility classes must be static strings (no `` `p-${n}` ``) so the scanner sees them.

## 7. `theme.config.ts`

Type-only import from the Next-safe `config` entry:

```ts
import type { IUIThemeConfig } from "@inventive-ui/framework/config";

const config: IUIThemeConfig = {
  theme: {
    mode: { default: "light", allowSystem: true },
    colors: {
      brand: { set: "#1659F5" },
      neutral: { set: "#64748b" },
    },
  },
};

export default config;
```

Do not import `assets.config.json` here and do not add component keys; `iui doctor` fails on that (three-config tiers, see [project-files.md](project-files.md)). If your code lives outside the default scan folders, add `scan: { dirs: ["app", "components", "lib"] }`; this replaces the Next defaults.

## Import rules: where each entry may be used

| Import | `next.config.*` | Server components | Client components |
|---|---|---|---|
| `@inventive-ui/framework/next` (`withIUI`) | Yes | No | No |
| `@inventive-ui/framework/next/bootstrap` (side effect) | No | Yes (root layout) | Yes (providers) |
| `@inventive-ui/framework/next/registry` (`IUIRegistry`, `IUIBox`) | No | Yes (render) | Yes |
| `@inventive-ui/framework` (`IUIProvider`, `cn`, hooks) | No | Prefer client | Yes |
| `@inventive-ui/framework/config` (types, `defineStates`, `defineTypography`) | — | Yes (`theme.config.ts`) | Yes |
| `@inventive-ui/components` | No | Not documented | Yes |
| Style-map `*.generated` files | Never import into the app | | |

`@inventive-ui/framework/next` deliberately does not re-export `IUIRegistry`: the registry ships as `.tsx`, and Node cannot load it while reading `next.config`. Always import the registry from `/next/registry`.

## Verify

1. `iui doctor` shows "Compile-first configuration looks ready" (no `next.config is missing withIUI()` / `IUIRegistry` / bootstrap / `IUIProvider` warnings).
2. `next dev --webpack` logs `[IUI Next] Plugin initialized`.
3. In the browser console: `globalThis.__IUI_BUILD__` → `{ mode: "compile", classCount, cssHash, … }`.
4. View source: `<script id="iui-theme-init">` and one `<link data-iui-build href="/iui/….css">` in `<head>`.

## Files the integration writes (gitignore them)

| Path | Source |
|---|---|
| `.iui-bootstrap-server.js`, `.iui-bootstrap-client.js` | `withIUI` on each compile |
| `public/iui/` | Compiled stylesheet `{hash}.css` |
| `.iui/cache/` | Scan cache, manifest, inline CSS fallback |

`iui init` / `iui setup` add these to an existing `.gitignore`.

## Common errors

| Symptom | Cause → fix |
|---|---|
| Page renders but has no utility styles; `__IUI_BUILD__` undefined | Turbopack is running (Next 16 default) → add `--webpack` to `dev` and `build`. Or `withIUI` is missing from `next.config`. |
| doctor: `next.config is missing withIUI() — compile-first CSS will not generate` | Wrap the export: `export default withIUI({ ... })`. |
| doctor: `Next.js detected but no next.config.* found` | Create `next.config.ts` (or `.mjs`/`.js`/`.cjs`) with `withIUI`. |
| doctor: `Next.js app should wrap the root layout with <IUIRegistry>` | Add `IUIRegistry` to `app/layout.tsx` (or `src/app/layout.tsx`). |
| doctor: `Next.js root layout should import bootstrap before render` | Add `import "@inventive-ui/framework/next/bootstrap"` to the layout and to `providers.tsx`. |
| doctor: `Next.js app should use <IUIProvider> for bootstrap-state runtime` | Wrap children in `<IUIProvider>` inside `IUIRegistry`, in `app/providers.tsx`. |
| doctor warns although wiring exists | Doctor only reads `app/layout.tsx`, `src/app/layout.tsx`, `app/providers.tsx`, `src/app/providers.tsx` (and `.jsx` layouts). Move the providers file there. |
| `Hydration failed` / attribute mismatch on `<html>` | Add `suppressHydrationWarning` to `<html>`. |
| Unstyled first paint (FOUC) on SSR | `IUIRegistry` missing from the root layout, so no theme script or build stylesheet is inserted. |
| `Cannot find module` for a `.tsx` file when loading `next.config` | Importing the registry from `@inventive-ui/framework/next`; use `/next/registry` in the layout only. |
| A class appears in DOM but has no CSS; dev log `[IUI Dev] Class "…" was scanned but produced no CSS` / class never scanned | Dynamic template string, or file outside the scan folders. Use a static string or map, or add the folder to `scan.dirs`. |
| `iui init`: `React 19.x and react-dom 19.x are required.` | Upgrade to Next 15+/React 19, or accept the CLI's offer to update React. |
| `Generated bootstrap missing` / `Bootstrap bridge missing` | `iui doctor --fix`. |
| Slow hard reload in dev (2–4 s) | Normal for Next webpack dev (SSR + two compilers); not a CSS problem. `next start` is much faster. |
| `iui doctor` passes but a teammate's build fails with `401`/`404` on `@inventive-ui/*` | Registry auth, not wiring: `iui login` then `iui setup` locally; CI → `iui-deploy` skill. |
