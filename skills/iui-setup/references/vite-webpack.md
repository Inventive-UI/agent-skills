# Vite and Webpack setup

<!-- toc:start -->
**Contents**

- [Vite](#vite)
  - [1. Initialize](#1-initialize)
  - [2. vite.config.ts](#2-viteconfigts)
  - [inventiveUiVite(options) options](#inventiveuiviteoptions-options)
  - [3. index.html](#3-indexhtml)
  - [4. Entry — src/main.tsx](#4-entry--srcmaintsx)
  - [5. Verify](#5-verify)
- [Webpack 5](#webpack-5)
  - [1. Initialize and install build tooling](#1-initialize-and-install-build-tooling)
  - [2. webpack.config.cjs](#2-webpackconfigcjs)
  - [3. Entry — src/index.tsx](#3-entry--srcindextsx)
  - [inventiveUiWebpack(options) options](#inventiveuiwebpackoptions-options)
- [Storybook (webpack builder)](#storybook-webpack-builder)
- [Common errors](#common-errors)
<!-- toc:end -->

Inventive UI is **compile-first**: class names are scanned and CSS is generated in Node by the bundler plugin, then injected into `<head>` before your JS runs. Without the plugin no utility CSS exists. The runtime (`IUIProvider`, theme toggle, `useStates`, `cn`/`cva`) does not generate CSS.

| Bundler | `iui init` preset | Config written by the CLI |
|---|---|---|
| Vite 6+ | `-f vite` | `vite.config.ts` scaffolded or patched, `tsconfig.node.json` |
| Webpack 5 | `-f webpack` | `webpack.config.js` patched: the plugin is added to `plugins` |

## Vite

### 1. Initialize

```bash
iui login
iui init -y -f vite        # installs/upgrades vite and @vitejs/plugin-react if needed (with your confirmation)
iui install assets         # optional
```

### 2. `vite.config.ts`

What `iui init` scaffolds when the file is missing (marked `@iui-managed`):

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import {
  inventiveUiVite,
  IUI_ASSET_OPTIMIZE_DEPS_EXCLUDE,
} from "@inventive-ui/framework/vite";

// @iui-managed — safe to upgrade via iui init/repair
export default defineConfig({
  plugins: [...inventiveUiVite({ root: import.meta.dirname }), react()],
  resolve: {
    dedupe: ["@inventive-ui/framework", "react", "react-dom"],
  },
  optimizeDeps: {
    exclude: [...IUI_ASSET_OPTIMIZE_DEPS_EXCLUDE],
  },
});
```

An existing `vite.config.ts` is **patched** (import, plugin spread, `optimizeDeps.exclude`, `resolve.dedupe`), never replaced. Remove the `@iui-managed` line if you want the CLI to treat the file as yours.

Rules:

- Spread the plugin (`...inventiveUiVite()`); it returns an array of plugins. Put it before `react()`.
- `IUI_ASSET_OPTIMIZE_DEPS_EXCLUDE` lists the lazy-loaded asset packages only. The plugin already excludes `@inventive-ui/framework` from pre-bundling; never add the framework to `optimizeDeps.include` or `exclude` yourself (pre-bundling it breaks the singleton and can drop named exports such as `mergeProjectConfig`).
- `iui doctor` looks for `vite.config.ts`, `.mjs` or `.js` containing `inventiveUiVite(`.

### `inventiveUiVite(options)` options

| Option | Type | What it does |
|---|---|---|
| `root` | `string` | Project root: where `theme.config.ts`, `assets.config.json` and `src/` live. Default: Vite `root`, else `process.cwd()`. Pass `import.meta.dirname` so it is right in monorepos. |
| `configPath` | `string` | Theme config path **relative to `root`**. Default: first of `theme.config.ts/.js/.mjs` (legacy `iui.config.*`). |
| `scan.scanDirs` | `string[]` | Folders to scan for class names. Overrides `scan.dirs` in `theme.config.ts`. Default `["src", ".iui/generated"]`. |
| `scan.include` / `scan.exclude` | `string[]` | Extra globs for unusual layouts. `exclude` default `["**/*.test.*", "**/*.spec.*"]`. |
| `scan.safelist` | `string[]` | Classes to always generate (merged with `scan.safelist` from the theme config). For dynamic classes the scanner cannot see. |
| `scan.scanDiagnostics` | `"warn" \| "error" \| "silent"` | How scan problems (e.g. dynamic shade templates) are reported. Default `"warn"`. |
| `scan.useAst` | `boolean` | AST-based class scanning in addition to regex. Default on. |
| `scan.minify` | `boolean` | Minify the generated CSS. Default: on when `NODE_ENV=production`. |
| `scan.scanPackages` | `string[]` | Advanced: override which IUI packages are scanned. By default they are discovered from `package.json` dependencies. |
| `writeFiles` | `boolean` | Debug: also write `.iui/cache/utilities.css`. |
| `assetCatalog` | `boolean` | Opt-in: bundle every glyph of each used asset package. Not needed for runtime icon names; slow for large sets. |
| `assetRuntimeExternal` | `string` | Build only: public URL prefix (e.g. `/iui-assets`) to load glyphs at runtime instead of bundling. |

Also exported from `@inventive-ui/framework/vite` (normally not needed individually): `iuiPlugin`, `iuiBuildCSSPlugin`, `inventiveUiAssetSubpathResolver`, `inventiveUiSlotAssetsPlugin`, `IUI_ASSET_OPTIMIZE_DEPS_EXCLUDE`.

What the plugin stack does: dedupes framework/React, resolves the `iui-bootstrap` module to your bridge, stubs optional `@inventive-ui/*` asset packages you have not installed, generates CSS (dev: blocking `<style data-iui-build>` in the HTML; build: a linked stylesheet), injects `#iui-theme-init`, resolves glyph subpath imports and bundles only the glyphs the scan found. It watches `theme.config.ts` and `assets.config.json` and ignores `.iui/cache/`.

### 3. `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My app</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### 4. Entry — `src/main.tsx`

```tsx
import "./iui/bootstrap"; // CLI-managed bridge: src/iui/bootstrap.ts
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { IUIProvider } from "@inventive-ui/framework";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <IUIProvider>
      <App />
    </IUIProvider>
  </StrictMode>,
);
```

- The bridge imports `.iui/generated/bootstrap.generated.tsx`, which merges `theme.config.ts` + `assets.config.json`, registers `component.config.ts` and calls `initFramework` before render. `IUIProvider` with no props picks that up.
- Name the entry `src/main.*` or `src/index.*` (also recognised: `src/client.*`, `src/server.*`, `src/entry-client.*`, `src/entry-server.*`). The plugins auto-prepend the build manifest (`globalThis.__IUI_BUILD__`) and the bridge import to those files only. Keeping the explicit `import "./iui/bootstrap"` is harmless and makes the dependency obvious.
- Do not edit `src/iui/bootstrap.ts` or `.iui/generated/`. If you replace the bridge with your own file (no `@iui-managed` marker), the CLI leaves it alone.

```tsx
// src/App.tsx
import { Button } from "@inventive-ui/components";

export default function App() {
  return (
    <main className="p-6">
      <Button>Save</Button>
    </main>
  );
}
```

### 5. Verify

```bash
iui doctor
npm run dev
```

Browser console: `globalThis.__IUI_BUILD__` → `{ mode: "compile", … }`. DevTools `<head>`: `#iui-theme-init` and one `data-iui-build` stylesheet.

## Webpack 5

### 1. Initialize and install build tooling

```bash
iui login
iui init -y -f webpack
npm install -D webpack webpack-cli webpack-dev-server html-webpack-plugin \
  css-loader mini-css-extract-plugin esbuild-loader
```

`html-webpack-plugin` is required: the IUI plugin hooks into it to put the theme script and build CSS in `<head>`. Any TS/JSX loader works; `esbuild-loader` is used below.

### 2. `webpack.config.cjs`

```js
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const { inventiveUiWebpack } = require("@inventive-ui/framework/webpack");

module.exports = {
  entry: "./src/index.tsx",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].[contenthash].js",
    publicPath: "/",
    clean: true,
  },
  resolve: {
    extensions: [".tsx", ".ts", ".jsx", ".js", ".mjs", ".json"],
  },
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules/, // .iui/generated/*.tsx must still go through this rule
        loader: "esbuild-loader",
        options: { target: "es2020", jsx: "automatic" },
      },
      // A .css rule lets production ship the IUI build CSS as a real stylesheet.
      { test: /\.css$/, use: [MiniCssExtractPlugin.loader, "css-loader"] },
    ],
  },
  plugins: [
    ...inventiveUiWebpack({ root: __dirname }),
    new HtmlWebpackPlugin({ template: "./public/index.html" }),
    new MiniCssExtractPlugin(),
  ],
  devServer: { historyApiFallback: true, port: 3000 },
};
```

```json
{
  "scripts": {
    "dev": "webpack serve --mode development",
    "build": "webpack --mode production"
  }
}
```

`public/index.html` needs only `<div id="root"></div>` in the body; HtmlWebpackPlugin adds the script tag.

### 3. Entry — `src/index.tsx`

```tsx
import "./iui/bootstrap";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { IUIProvider } from "@inventive-ui/framework";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <IUIProvider>
      <App />
    </IUIProvider>
  </StrictMode>,
);
```

Same entry-name rule as Vite (`src/index.*`, `src/main.*`, `src/client.*`, …).

### `inventiveUiWebpack(options)` options

Returns three plugins (`IUIWebpackPlugin`, `IUIBuildCSSWebpackPlugin`, `InventiveUiSlotAssetsWebpackPlugin`), all exported individually.

| Option | Type | What it does |
|---|---|---|
| `root` | `string` | Project root (`theme.config.ts`, `src/`). Default: webpack `context`. Pass `__dirname`. |
| `configPath` | `string` | Path to `theme.config.ts`; auto-discovered from `root` when omitted. |
| `scan.scanDirs` | `string[]` | Folders to scan; overrides `scan.dirs` in `theme.config.ts`. |
| `scan.include` / `scan.exclude` | `string[]` | Extra globs. |
| `scan.rescanOnWatch` | `boolean \| "smart"` | Asset rescan in watch mode. Default `"smart"` (only when story/config files change). |
| `emitStaticAsset` | `boolean` | Next.js only (set by `withIUI`). Leave unset. |

What it does: writes `.iui-bootstrap.js` and aliases `iui-bootstrap` to it; prepends the bridge, build manifest and asset module imports to the entry; generates CSS to `.iui/cache/`; injects `#iui-theme-init` and `<style data-iui-build>` through HtmlWebpackPlugin; in production with a `.css` rule ships `styles.css` as a stylesheet; ignores `.iui/cache/` in watch mode.

Environment: `IUI_ENTRY_INJECT_STYLES=1` also imports the CSS from the entry in development (only for setups where HTML injection is unavailable). `IUI_COMPILE_DEBUG=1` (or `compile: { debug: true }` in `theme.config.ts`) prints compile diagnostics; works for Vite too.

## Storybook (webpack builder)

Pass the **app** root, not `.storybook/`. `.storybook/preview.*` is recognised as an entry, so the manifest and bridge are prepended automatically.

```js
// .storybook/main.cjs
const path = require("path");
const { inventiveUiWebpack } = require("@inventive-ui/framework/webpack");

module.exports = {
  framework: { name: "@storybook/react-webpack5", options: {} },
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  webpackFinal: async (config) => {
    config.plugins.push(...inventiveUiWebpack({ root: path.resolve(__dirname, "..") }));
    return config;
  },
};
```

```tsx
// .storybook/preview.tsx
import "../src/iui/bootstrap";
import type { Preview } from "@storybook/react";
import { IUIProvider } from "@inventive-ui/framework";

const preview: Preview = {
  decorators: [(Story) => <IUIProvider><Story /></IUIProvider>],
};

export default preview;
```

A Vite-builder Storybook has no documented consumer pattern; check `globalThis.__IUI_BUILD__` in the preview iframe if you wire `inventiveUiVite` there.

## Common errors

| Symptom | Fix |
|---|---|
| No utility styles at all | Plugin missing from the bundler config. Add it and restart the dev server. |
| Styles load but `__IUI_BUILD__` is undefined, or used icons do not render | Entry file is not named `src/main.*` / `src/index.*` (or another recognised name), so the manifest and asset imports are not prepended. Rename the entry. |
| doctor: `vite.config is missing inventiveUiVite() — compile-first CSS will not generate` | Add `...inventiveUiVite({ root: import.meta.dirname })`, or run `iui doctor --fix` (Vite projects). |
| doctor: `Vite tooling detected but no vite.config.* found` | Only `.ts`, `.mjs`, `.js` are recognised; `iui doctor --fix` scaffolds `vite.config.ts`. |
| doctor: `webpack.config is missing inventiveUiWebpack()` / `Webpack tooling detected but no webpack.config.* found` | Add the plugin to `webpack.config.js/.cjs/.mjs/.ts` in the app root. |
| Theme flashes light before dark; CSS arrives late (Webpack) | `html-webpack-plugin` not installed or not in `plugins`. |
| Build warns `[IUI] No webpack rule handles .css, so the build CSS is injected from JavaScript` | Add a `.css` rule (`css-loader` + `MiniCssExtractPlugin.loader`). |
| `Module not found … @inventive-ui/icons-lucide …` (fully specified ESM import) | Add `{ test: /icons-lucide.*\.js$/, resolve: { fullySpecified: false } }` to `module.rules`. |
| Named export missing from `@inventive-ui/framework` in Vite | Framework added to `optimizeDeps.include`; remove it. |
| Webpack rebuild loop | Something else watches `.iui/`; keep `.iui/cache/` in `watchOptions.ignored`. |
| doctor: `Do not import .generated style-map files into the browser` | Remove the import; files under `src/` and `.iui/generated/` are scanned already. |
| Class in DOM without CSS | Dynamic template (`` `p-${n}` ``): use static strings/maps or `scan.safelist`. |
