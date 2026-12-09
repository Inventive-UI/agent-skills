# theme.config.ts reference

<!-- toc:start -->
**Contents**

- [Full example](#full-example)
- [Top-level keys](#top-level-keys)
- [theme.mode](#thememode)
- [theme.direction](#themedirection)
- [theme.colors](#themecolors)
  - [How color values resolve (read this first)](#how-color-values-resolve-read-this-first)
  - [colors.semantic](#colorssemantic)
  - [colors.brand](#colorsbrand)
  - [colors.neutral](#colorsneutral)
  - [colors.accent](#colorsaccent)
  - [colors.gradients](#colorsgradients)
- [theme.typography](#themetypography)
- [theme.spacing](#themespacing)
- [theme.rounded](#themerounded)
- [theme.panelBackground](#themepanelbackground)
- [theme.shellBoot](#themeshellboot)
- [states](#states)
  - [Color tokens in states](#color-tokens-in-states)
  - [states.focused](#statesfocused)
  - [states.disabled](#statesdisabled)
  - [states.loading](#statesloading)
  - [states.presets and states.components](#statespresets-and-statescomponents)
- [core](#core)
- [scan](#scan)
- [compile](#compile)
- [Deprecated](#deprecated)
<!-- toc:end -->

`theme.config.ts` owns **theme tokens, interactive states, core CSS flags and scan roots**. Icons, asset libraries and component defaults never go here (see `assets-config.md` and `component-config.md`).

Types come from the server-safe subpath:

```ts
import type { IUIThemeConfig } from "@inventive-ui/framework/config";
// or, no annotation needed:
import { defineConfig, defineTypography, defineStates } from "@inventive-ui/framework/config";
```

| Type | Use |
|---|---|
| `IUIThemeConfig` | The shape of `theme.config.ts`: `theme`, `states`, `core`, `scan`, `compile` (+ deprecated `build`). This is what `iui init` scaffolds. |
| `IUIConfig` | `IUIThemeConfig & { assets?: IUIAssetsConfig }`, the merged runtime config. It type-checks in `theme.config.ts`, but an `assets` block there fails `iui doctor`, and `iui doctor --fix` renames `IUIConfig` to `IUIThemeConfig`. Prefer `IUIThemeConfig`. |
| `defineConfig(cfg)` | Identity helper that type-checks without an annotation: `export default defineConfig({ theme: { … } })`. |

## Full example

```ts
import type { IUIThemeConfig } from "@inventive-ui/framework/config";

const config: IUIThemeConfig = {
  theme: {
    mode: { default: "light", allowSystem: true, storageKey: "acme-theme" },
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
        rose: "#e9004a",
        teal: "#008476",
        violet: "#894cff",
      },
      gradients: {
        sunset: { from: "success", to: "info", direction: "to end" },
        hero: { from: "#1659F5", via: "#894cff", to: "#e9004a", direction: "45deg" },
      },
    },
    typography: { provider: "system", set: "inter" },
    spacing: { set: "standard" },
    rounded: { set: "md" },
    panelBackground: { set: "solid" },
  },
  states: {
    focused: {
      mode: "adaptive",
      shades: { light: "600", dark: "400" },
      style: { width: 2, offset: 2, offsetColor: { light: "white", dark: "black" } },
    },
    disabled: { style: "fade", opacity: 0.5 },
    loading: { style: "fade", spinner: true, cursor: "wait", label: "Loading" },
  },
  core: { important: false },
  scan: {
    dirs: ["src", "app"],
    exclude: ["**/*.test.*", "**/*.spec.*"],
  },
};

export default config;
```

## Top-level keys

| Key | Type | Purpose |
|---|---|---|
| `theme` | `ThemeConfig` | Mode, direction, colors, typography, spacing, rounded, panel background, first-paint shell colors |
| `states` | `StatesConfig` | Focus ring, disabled and loading styling, state presets |
| `core` | `CoreConfig` | `!important` strategy, CSS cascade layers |
| `scan` | `IUIScanConfig` | Which app folders the compiler scans for utility classes |
| `compile` | `{ debug?: boolean }` | Compile diagnostics only |
| `build` | deprecated | See [Deprecated](#deprecated) |

---

## theme.mode

| Option | Type | Default | Notes |
|---|---|---|---|
| `default` | `"light" \| "dark"` | `"light"` | Used when nothing is stored and system mode is off |
| `allowSystem` | `boolean` (**required** when `mode` is set) | `false` | When `true`, a user with no stored choice follows `prefers-color-scheme`, live |
| `storageKey` | `string` | `"iui-theme"` | localStorage key and cookie name for the stored preference. Change it when several IUI apps share an origin. |

Initial mode resolution: **stored preference → `"system"` (if `allowSystem`) → `default` → `"light"`**. The preference is stored in localStorage and in a cookie under the same key, so server renders and the blocking init script paint the right mode. Dark mode is the `.dark` class on `<html>`.

## theme.direction

| Type | Default | Notes |
|---|---|---|
| `"ltr" \| "rtl"` | `"ltr"` | Sets `dir` on `<html>`. Utilities use logical sides (`start`/`end`), so they flip automatically. |

---

## theme.colors

Each palette is generated from **one base color** into 11 shades (`50`–`950`) plus fill/foreground roles (see `tokens.md`).

### How color values resolve (read this first)

| Value you write | Resolves? | Notes |
|---|---|---|
| Hex, e.g. `"#1659F5"` (3–8 hex digits) | Yes | Recommended for brand, neutral, semantic and accents |
| A key of `theme.colors.accent`, e.g. `"teal"` when `accent.teal` is a hex | Yes | Accent values may also reference another accent key (chains resolve) |
| A bare palette name such as `"indigo"` that is **not** an accent key | **No** | The framework has no built-in named palettes. The palette is skipped, so its utilities have no color. |

The TypeScript type `SafeColor` is `` `#${string}` `` or one of the 22 `BaseColor` names below. A name type-checks, but it only produces color when the same name is declared in `accent` with a hex:

`gray` `red` `orange` `amber` `yellow` `lime` `green` `emerald` `teal` `cyan` `sky` `blue` `indigo` `violet` `purple` `fuchsia` `pink` `rose` `slate` `zinc` `neutral` `stone`

```ts
colors: {
  accent: { indigo: "#4f46e5" },
  brand: { set: "indigo" },     // works: resolves through accent.indigo
  neutral: { set: "slate" },    // does NOT work unless accent.slate is defined
}
```

`white` and `black` are framework-owned palettes; you never declare them.

### colors.semantic

| Option | Type | Notes |
|---|---|---|
| `success`, `warning`, `danger`, `info` | `SafeColor` | All four keys are **required** by the type once `semantic` is present. Names are fixed. |

```ts
semantic: { success: "#15803d", warning: "#f59e0b", danger: "#dc2626", info: "#2563eb" }
```

`iui init` scaffolds the values shown above.

### colors.brand

| Option | Type | Notes |
|---|---|---|
| `set` | `SafeColor` | Base of the `brand` palette. `brand` is also the default of the virtual `palette` that components draw with. `iui init` scaffolds `"#4f46e5"`. |

### colors.neutral

| Option | Type | Notes |
|---|---|---|
| `set` | `SafeColor` | Base of the `neutral` palette and the `gray-2`…`gray-98` scale. It keeps only a trace of the base hue. `iui init` scaffolds `"#64748b"`. |

### colors.accent

| Option | Type | Notes |
|---|---|---|
| `[key: string]` | `SafeColor` (hex, or another accent key) | Each key becomes a palette with the same name: `accent.teal` → `bg-teal-500`, `palette-teal`. Keys are free-form (`teal`, `accent-1`, `brand-accent`). |

```ts
accent: {
  teal: "#008476",
  "accent-1": "#c800e1",   // → bg-accent-1-500
  highlight: "teal",       // alias of another accent key
}
```

`iui init` does not scaffold chromatic accents. Only palettes you declare exist.

### colors.gradients

Each key becomes the utilities `bg-<name>` (background) and `text-<name>` (gradient text). Names are lower-cased.

| Option | Type | Required | Notes |
|---|---|---|---|
| `from` | `GradientColor` | yes | Start color |
| `to` | `GradientColor` | yes | End color |
| `via` | `GradientColor` | no | Middle color |
| `direction` | `GradientDirection` | yes (type) | Keyword or `` `${number}deg` `` |

`GradientColor` = `SafeColor | "success" | "warning" | "danger" | "info"`.

| Stop value | Produces |
|---|---|
| Hex | That color |
| `"success"`, `"warning"`, `"danger"`, `"info"` | The palette's `500` shade |
| An accent name with no shade (e.g. `"teal"`) | **No color.** Use a hex instead. |

`direction` keywords: `"to top"`, `"to bottom"`, `"to start"`, `"to end"`, `"to top start"`, `"to top end"`, `"to bottom start"`, `"to bottom end"`, or an angle such as `"45deg"`. Logical `start`/`end` are emitted as left/right.

```ts
gradients: {
  sunset: { from: "success", to: "info", direction: "to end" },   // bg-sunset, text-sunset
  hero: { from: "#1659F5", via: "#894cff", to: "#e9004a", direction: "135deg" },
}
```

---

## theme.typography

Use `defineTypography()` to get key checking for `set` against `extend`.

| Provider | Shape | Notes |
|---|---|---|
| `"system"` | `{ provider: "system", set: "inter" \| "arial" \| "mono" }` | Built-in stacks. Nothing is downloaded. |
| `"google"` | `{ provider: "google", extend: Record<alias, family>, set: alias }` | Adds an `@import` from Google Fonts for each `extend` entry written as an **array** (the first item is the family name). |
| `"local"` | `{ provider: "local", url: FontURL \| FontURL[], extend, set }` | `@import`s each `url` (`https://…`, `http://…` or `/…`). Declare `@font-face` in that CSS. |

| Field | Type | Notes |
|---|---|---|
| `set` | built-in name or a key of `extend` | The global font applied to every element. Default when typography is omitted: `inter`. |
| `extend` | `Record<lowercase alias, string \| string[]>` | Alias keys must be lowercase. Each alias also becomes a `font-<alias>` utility. |

```ts
import { defineTypography } from "@inventive-ui/framework/config";

typography: defineTypography({
  provider: "google",
  extend: {
    brand: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
    code: ["JetBrains Mono", "ui-monospace", "monospace"],
  },
  set: "brand",
}),
```

```ts
typography: defineTypography({
  provider: "local",
  url: "/fonts/acme.css",
  extend: { acme: ["Acme Sans", "sans-serif"] },
  set: "acme",
}),
```

Built-in `font-*` families that always exist: `inter`, `arial`, `mono`, `sans`, `serif`, `system`.

## theme.spacing

| Option | Values | Default | Effect |
|---|---|---|---|
| `set` | `"compact" \| "standard" \| "spacious"` | `"standard"` | Sets `--iui-global-spacing` to `0.25rem` / `0.5rem` / `1rem`. The `p-*`, `m-*`, `gap-*` utilities keep their fixed scale. |

## theme.rounded

| Option | Values | Default | Effect |
|---|---|---|---|
| `set` | `"none" \| "sm" \| "md" \| "lg" \| "full"` | `"md"` | Sets `--iui-global-radius` to `0` / `0.25rem` / `0.375rem` / `0.5rem` / `9999px`. Used by bare `rounded` and as the base radius of `button`, `input`, `textarea`, `select`, `img`, `video`, `iframe`, `[role=button\|tab\|menuitem]` and IUI card/modal/dialog/popover/tooltip surfaces. `rounded-sm`, `rounded-lg`… keep fixed values. |

`iui init` scaffolds `rounded: { set: "none" }`.

## theme.panelBackground

| Option | Values | Default | Effect |
|---|---|---|---|
| `set` | `"solid" \| "translucent"` | `"solid"` | Sets `data-panel-background` on `<html>`. Cards and tables become translucent under `"translucent"`. |

## theme.shellBoot

First-paint colors for `html`, `body` and `#root`, applied by the blocking init script before the app bundle runs.

| Option | Type | Default |
|---|---|---|
| `light` | `{ background: string; foreground: string }` | Derived from `neutral.set` |
| `dark` | `{ background: string; foreground: string }` | Derived from `neutral.set` |

Set it only when your page canvas differs from the neutral scale.

---

## states

Global styling of focus rings, disabled and loading states. Every section is optional. `defineStates`, `defineFocused`, `defineDisabledState` and `defineLoadingState` (from `@inventive-ui/framework/config`) validate values in development.

### Color tokens in states

`color` fields take **token names, not hex**: a palette name (`"brand"`, `"neutral"`, `"success"`, an accent key) optionally followed by a shade (`"neutral-500"`, `"accent-9-500"`). If a number is present it must be the last segment.

### states.focused

| Option | Type | Default | Notes |
|---|---|---|---|
| `mode` | `"none" \| "native" \| "adaptive" \| "custom"` | `"custom"` | `none`: no ring. `native`: black in light mode, white in dark mode. `adaptive`: takes the component's color (e.g. the Button's palette) and falls back to `color`. `custom`: always `color`. |
| `target` | `"focus-visible" \| "focus-within" \| "data-focus-visible" \| "data-focused"` | `"focus-visible"` | Which state shows the ring. Usually set per component through presets. |
| `color` | `"black" \| "white" \| "brand" \| token` | `"brand"` | Ring color for `custom`, fallback for `adaptive` |
| `shades` | `{ light?: Shade; dark?: Shade }` | `{ light: "600", dark: "400" }` | `Shade` = `"50"` … `"950"` |
| `style.width` | `` `${n}px` \| `${n}rem` \| `${n}em` \| number `` | `"2px"` | |
| `style.offset` | same as `width` | `"2px"` | |
| `style.offsetColor` | `{ light?: token; dark?: token }` | `{ light: "white", dark: "neutral-900" }` | |
| `style.radius` | `"inherit" \| "none" \| size` | `"inherit"` | |
| `accessibility.highContrastSupport` | `boolean` | `true` | Heavier ring under `prefers-contrast: high`. The forced-colors outline is always emitted. |
| `accessibility.minContrast` | `3 \| 4.5 \| 7` | `3` | Accepted and validated, not used yet |

### states.disabled

| Option | Type | Default | Notes |
|---|---|---|---|
| `style` | `"fade" \| "mute"` | `"fade"` | `fade` lowers opacity. `mute` swaps to a muted palette at full opacity. |
| `opacity` | `number` 0–1 | `0.5` | Used by `fade` |
| `color` | token | `"neutral"` | Palette used by `mute` |
| `cursor` | `"not-allowed" \| "default" \| "wait"` | `"not-allowed"` | |

### states.loading

| Option | Type | Default | Notes |
|---|---|---|---|
| `style` | `"fade" \| "mute"` | `"fade"` | |
| `opacity` | `number` 0–1 | `1` | Used by `fade` |
| `color` | token | `"neutral"` | Palette used by `mute` |
| `spinner` | `boolean` | `true` | |
| `cursor` | `"wait" \| "progress" \| "default"` | `"wait"` | |
| `loader` | `{ name?, color?, size?, strokeWidth?, speed? }` | `{ name: "ring", color: "currentColor" }` | Global default loader for loading states. `name` is a loader id (see `assets-config.md`). Falls back to `assets.config.json` `loader`. |
| `label` | `string` | `"Loading"` | Accessible loading label |

### states.presets and states.components

| Option | Type | Notes |
|---|---|---|
| `presets` | `Record<name, { focused?, disabled?, loading? }>` | Named partial configs merged over the base config. Every preset is compiled at build time. A preset named like a built-in one replaces it. |
| `components` | `Record<ComponentName, presetName>` | Assigns a preset to a component, e.g. `{ Input: "field" }`. Wins over the component's own default preset. Names must be built-in presets or keys of `presets`. |

Built-in presets every theme has:

| Preset | What it does |
|---|---|
| `onFill` | Ring in the on-fill color with the offset matching the fill (controls on solid fills such as a strong Alert or a Banner) |
| `field` | Thin ring (width 1, offset 0) shown while the field wrapper's own control has focus |
| `item` | Ring follows `data-focus-visible` on rows (Listbox, Menu, Tree) |
| `raisedItem` | `item` with the offset matching a raised surface (white in light mode, `neutral-800` in dark mode) |

```ts
states: {
  focused: { mode: "custom", color: "brand" },
  presets: {
    subtle: { focused: { style: { width: 1, offset: 1 } } },
  },
  components: { Tag: "subtle" },
},
```

> [!WARNING]
> `iui doctor` scans `theme.config.ts` for component-name keys (`Button:`, `Badge:`, `Tag:`, `Menu:`, `Modal:`, `Avatar:`, `Checkbox:`, `Text:`, `Footer:`, `Listbox:`, `Tree:`, `Switch:`, `Popover:`, `Toast:`, `Alert:`) and reports them as tier bleed. A `states.components` entry using one of those names currently trips that check, even though it is valid here.

`hover`, `active` and `selected` are accepted for forward compatibility but have no effect yet.

---

## core

| Option | Type | Default | Notes |
|---|---|---|---|
| `important` | `boolean \| string` | `false` | `true` adds `!important` to every utility. A selector string (e.g. `"#app"`) raises specificity by scoping utilities under it instead. |
| `layers` | `boolean` | `false` | Emits the stylesheet in `@layer iui.theme, iui.base, iui.utilities`. Unlayered app CSS then beats IUI, including global resets like `a { color: inherit }`. |

## scan

The compiler only emits CSS for classes it finds as **static strings** in scanned files. IUI packages listed in `package.json` are discovered automatically.

| Option | Type | Default | Notes |
|---|---|---|---|
| `dirs` | `string[]` | `["src", ".iui/generated"]` | App folders to scan, relative to the project root. Keep `.iui/generated` if you override. |
| `exclude` | `string[]` (globs) | `["**/*.test.*", "**/*.spec.*"]` | Files to skip. Setting it replaces the default. |
| `include` | `string[]` (globs) | none | Restricts scanning to matching files inside `dirs` |
| `safelist` | `string[]` | `[]` | Classes always emitted. Only for classes built at runtime that no file contains. |
| `additionalPackages` | `string[]` | none | Deprecated. Third-party IUI packages discovery missed. Prefer adding the package to `package.json`. |

```ts
scan: {
  dirs: ["src", "app", ".iui/generated"],
  safelist: ["bg-teal-500", "text-teal-50"],
},
```

Prefer static class maps over `safelist`: `` `bg-${color}-500` `` is invisible to the scanner. Use a `palette-${color}` scope class instead (see `tokens.md`).

## compile

| Option | Type | Default | Notes |
|---|---|---|---|
| `debug` | `boolean` | `false` | Compile diagnostics. The env var `IUI_COMPILE_DEBUG=1` does the same. |

---

## Deprecated

These keys still type-check but should be removed. The framework normalizes them and warns.

| Key | Replace with |
|---|---|
| `build.scanDirs` | `scan.dirs` |
| `build.include` / `build.exclude` / `build.safelist` | `scan.include` / `scan.exclude` / `scan.safelist` |
| `build.scanPackages`, `scan.packages` | Remove. IUI packages are discovered from `package.json`. |
| `build.packageSafelist`, `build.writeFiles`, `build.minify`, `build.useAst`, `build.scanDiagnostics`, `build.includeThemePresets`, `build.includeThemeGrayScale`, `build.resolvePalettePatterns`, `build.includeArbitraryScan` | Remove. Compiler policy is internal. |
| `build.includeShadeMatrix` | Remove (`iui doctor` warns) |
| `scan.additionalPackages` | List the package in `package.json` dependencies |
| `NeutralColors` type | `NeutralColor` |

Never in `theme.config.ts`: `icon`, `assets`, `globalIcons`, an `import` of `assets.config.json`, or component defaults. `iui doctor --fix` strips asset imports.
