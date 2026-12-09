---
name: iui-config
description: "Configures Inventive UI projects through theme.config.ts (brand, semantic, neutral and accent colors, gradients, dark mode, radius, spacing, typography, states, scan), assets.config.json (icon libraries, @alias icons, loaders, emoji, logos) and component.config.ts (cTag and Badge presets). Use when theming an Inventive UI app, changing brand colors or icons, defining reusable component presets, or when iui doctor reports config-tier errors."
compatibility: "Projects using Inventive UI (@inventive-ui/framework, @inventive-ui/components) with React 19 and Node.js 20+, managed with the iui CLI (npm package inventive-ui)."
metadata:
  author: Inventive UI
  version: "0.2.0"
---

# Inventive UI configuration

An Inventive UI app has **three sibling config files**, each with one job. `iui doctor` fails when a key is in the wrong file, so place every change in the right tier.

| File | Owns | Never put here |
|---|---|---|
| `theme.config.ts` | `theme` (mode, direction, colors, typography, spacing, rounded), `states`, `core`, `scan` | Icons, asset libraries, component presets |
| `assets.config.json` | `icon` (library, `globalIcons`, preload), `loader`, `illustration`, `flag`, `fileType`, `emoji`, `logo`, `colorLogo` | Theme tokens, component presets |
| `component.config.ts` | Named prop presets (cTags) per component, `Badge.presets` | `library`, `globalIcons`, theme colors |

Hard rules:
- **Never** import `assets.config.json` inside `theme.config.ts`.
- **Never** write `library: "…"` in `component.config.ts` — doctor rejects it; use `@alias` icon names instead.
- Do not edit `.iui/generated/*` or `src/iui/bootstrap.ts`; the CLI wires these three files together.

After editing, run `iui doctor` (or `iui doctor --config-only` without login). `iui doctor --fix` strips legacy asset imports and renames the old `IUIConfig` type.

## Detailed references

| File | Read it for |
|---|---|
| [references/theme-config.md](references/theme-config.md) | Every `theme.config.ts` option: colors, gradients, typography, spacing, rounded, states presets, `core`, `scan`, deprecated keys |
| [references/tokens.md](references/tokens.md) | The utility classes the config produces: palettes, shades and fill/fg roles, gray scale, palette scopes, gradients, radius, spacing, CSS variables |
| [references/assets-config.md](references/assets-config.md) | Every `assets.config.json` section, library → package id, `@alias` resolution, seeded alias keys |
| [references/component-config.md](references/component-config.md) | cTags, resolution order, Badge presets, which components read cTags |

## theme.config.ts

```ts
import type { IUIThemeConfig } from "@inventive-ui/framework/config";

const config: IUIThemeConfig = {
  theme: {
    mode: { default: "light", allowSystem: true },
    direction: "ltr",
    colors: {
      brand: { set: "#1659F5" },
      neutral: { set: "#64748b" },
      semantic: {
        danger: "#CF222E",
        warning: "#B45309",
        success: "#007F38",
        info: "#00769F",
      },
      accent: {
        teal: "#008476",
        violet: "#894cff",
      },
      gradients: {
        sunset: { from: "success", to: "info", direction: "to end" },
      },
    },
  },
};

export default config;
```

### Colors — the rule that matters most

**There are no built-in named palettes.** Each color value is either:
- a **hex** (`"#1659F5"`) — one base color; the framework generates shades 50–950 plus fill/fg roles, or
- the **name of a key you defined in `accent`** (e.g. `brand: { set: "teal" }` after `accent: { teal: "#008476" }`).

`brand: { set: "indigo" }` or `semantic: { success: "green" }` with no matching accent key produces **no colors**. Always give hex values or reference your own accent keys.

- Palettes available as utilities: `brand`, `neutral`, `success`, `warning`, `danger`, `info`, and **each accent key by its own name** (`bg-teal-500`, `text-violet-700`). `bg-red-500` only works if you defined an accent named `red`.
- `neutral.set` also generates the gray scale `gray-2` … `gray-98`.
- Use the type `IUIThemeConfig` (import from `@inventive-ui/framework/config`, which is safe in Next.js server code).

### Gradients

`from` / `via` / `to` accept a hex, a semantic name (`"success"` → its 500 shade), or a palette name **with a shade** (`"teal-400"`). A bare accent name (`"teal"`) and `"transparent"` do not work as stops. Use logical directions (`"to end"`, `"to start"`). Each gradient becomes a utility: `bg-sunset`.

### Mode

`mode.allowSystem` is required whenever `mode` is set. Resolution: saved choice in localStorage → system preference (if `allowSystem`) → `mode.default`. Set `mode.storageKey` when several IUI apps share an origin.

### Scanning (only if the app layout is unusual)

Defaults scan `src` and `.iui/generated`; IUI packages are discovered from `package.json`.

```ts
scan: {
  dirs: ["src", "app"],
  exclude: ["**/*.test.*", "**/*.spec.*"],
  safelist: [],          // rare: classes built at runtime that no file contains
},
```

Remove deprecated keys if present: `scanPackages`, `build.scanDirs`, `build.packageSafelist`, `build.includeShadeMatrix` and other `build.*` flags.

Typography, spacing, rounded, `states` (focus ring, disabled, loading) and `core`: see [references/theme-config.md](references/theme-config.md).

## assets.config.json

```json
{
  "icon": {
    "library": "material-symbols",
    "filled": false,
    "preload": "scanned",
    "globalIcons": {
      "left": "keyboard_arrow_left",
      "right": "keyboard_arrow_right",
      "down": "keyboard_arrow_down",
      "error": "error",
      "success": "check_circle",
      "warning": "warning",
      "info": "info"
    }
  },
  "loader": { "library": "ldrs", "name": "ring" },
  "emoji": { "family": "apple", "globalEmojis": {} },
  "logo": { "globalLogos": {} }
}
```

- `icon.library` must be an installed asset package: `iui install assets material-symbols` (or `icons-lucide`, `icons-phosphor`, `icons-material`).
- **`@alias` icons**: `"@left"` resolves through `icon.globalIcons.left` to a glyph in the default library. Prefer aliases in app code so switching libraries is a config change:

  ```tsx
  { type: "icon", name: "@down" }                                          // ✅
  { type: "icon", library: "material-icons", name: "keyboard_arrow_down" } // ❌ hard-coded
  ```

- **Switching icon library:** the CLI re-seeds Material Symbols alias values under your own entries whenever it writes this file. After switching to lucide or phosphor, **override every seeded key** with a glyph name from the new library — deleting a key does not stick. Then check icons in the running app.
- Install or remove asset packages with the CLI (`iui install assets <id>`, `iui assets remove <id>`) so this file stays in sync.
- `binding` is no longer read — remove it if present.

## component.config.ts — named presets (cTags)

```ts
import type { ComponentConfig } from "@inventive-ui/components/config";

export const componentConfig = {
  Button: {
    primary: { color: "brand", variant: "solid", appearance: "strong" },
    quiet: { variant: "ghost", appearance: "soft" },
  },
  Badge: {
    presets: {
      online: { color: "success", icon: "@check", label: "Online" },
      away: { color: "warning", icon: "@help", label: "Away" },
    },
  },
} satisfies ComponentConfig;
```

```tsx
<Button cTag="primary" label="Save" />            // gets the preset
<Button cTag="primary" label="Save" color="danger" /> // explicit props win
<Button label="Save" />                           // no cTag → no config applied
```

- **Entries apply only when a call site passes `cTag="<name>"`.** Nothing is applied globally. A key named `default` is **not** applied automatically either — it only applies with `cTag="default"`.
- Resolution: `componentConfig.<Component>[cTag]` → explicit props on the element (props win). `cTag` never reaches the DOM.
- Keep the **named export `componentConfig`** — the generated bootstrap imports it by that name.
- Values must be valid props for that component (e.g. Button `appearance` is `soft | strong | dualTone | onColor`).
- Use `@alias` icon names; they must exist in `assets.config.json` `globalIcons` or be built-in aliases.
- Which components read cTags, and Badge preset lookup order: [references/component-config.md](references/component-config.md).

## Runtime theme changes

```tsx
import { useTheme } from "@inventive-ui/framework";

const { isDark, updateTheme } = useTheme();
updateTheme({ mode: isDark ? "light" : "dark" }); // persists + syncs DOM automatically
```

Do not toggle `.dark` classes or write `localStorage` yourself — the framework owns persistence and DOM sync.

## Known doctor false positive

`iui doctor` may flag component-named keys inside `theme.config.ts` `states.components` (e.g. `Button:`, `Tag:`) as tier bleed. Those entries are valid there; if that is the only warning, the config is fine.
