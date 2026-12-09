---
name: iui-styling
description: "Styles Inventive UI apps with compile-first utility classes: semantic and brand colors, palette scopes, dark mode, cn/cva class merging, and the rule that class names must be static strings. Use when writing or reviewing className code in a project using @inventive-ui/framework or @inventive-ui/components, or when a class has no effect, styles are missing, or the console warns \"was scanned but produced no CSS\"."
compatibility: "Projects using Inventive UI (@inventive-ui/framework, @inventive-ui/components) with React 19 and Node.js 20+, managed with the iui CLI (npm package inventive-ui)."
metadata:
  author: Inventive UI
  version: "0.2.0"
---

# Styling with Inventive UI (compile-first)

Inventive UI generates utility CSS **in Node at dev/build time** by scanning source files for class names. The browser only applies classes that already exist in the generated stylesheet. Everything below follows from that.

## Rule 1 — class names must be complete, static strings

The scanner can only see literal text. A class assembled at runtime produces **no CSS**.

```tsx
// ❌ Never — the scanner never sees "bg-success-500"
<div className={`bg-${tone}-500 p-${size}`} />

// ✅ Map lookup with full literals
const toneClass = {
  success: "bg-success-500 text-white",
  danger: "bg-danger-500 text-white",
  info: "bg-info-500 text-white",
} as const;
<div className={toneClass[tone]} />

// ✅ Conditional full strings
<div className={cn("p-4", compact && "p-2")} />
```

For arbitrary values, write the full token literally (`w-[320px]`, `bg-[#0f172a]`), never `w-[${w}px]`. For truly data-driven values (user-chosen colors, measured sizes), use a `style` prop or a CSS variable instead of a class.

Last resort for classes that really must be dynamic: list them in `theme.config.ts` → `scan.safelist`.

The ESLint rule `customPlugin/no-dynamic-utility-class` flags these templates when the project uses it — fix the code rather than disabling the rule.

## Rule 2 — prefer design tokens over raw palette colors

```tsx
// ✅ follows the theme; changes when theme.config.ts changes
className="bg-brand-500 text-danger-600 border-neutral-200"

// ❌ bypasses the theme
className="bg-indigo-500 text-red-600"
```

Available palettes: `brand`, `neutral`, `success`, `warning`, `danger`, `info`, and **each key of `theme.colors.accent`** by its own name (e.g. `bg-teal-500` if `accent.teal` is defined). There are no other named palettes — `bg-red-500` produces nothing unless the app defined an accent `red`. Check `theme.config.ts` before using a palette name.

Each palette has shades `50`–`950` plus roles that pick readable pairs for you:

```tsx
className="bg-brand-fill text-brand-on-fill hover:bg-brand-fill-hover active:bg-brand-fill-pressed"
className="text-danger-fg"            // palette color suited for text/outlines on the page
className="bg-gray-4 text-gray-90"    // theme gray scale (gray-2 … gray-98, from neutral.set)
className="bg-black/30 ring-brand-500/40"   // opacity modifier
```

Gradients from `theme.config.ts` are utilities: `bg-<gradientName>`. Full token list: the `iui-config` skill's `references/tokens.md`.

## Rule 2b — switch colors at runtime with palette scopes

Write classes once against the virtual palette `palette`, then choose the real palette with a scope class on an ancestor. This is the compile-safe answer to "the color depends on a prop":

```tsx
const tone = "bg-palette-50 text-palette-700 border-palette-200 dark:bg-palette-950 dark:text-palette-300";

const scope = { success: "palette-success", danger: "palette-danger", info: "palette-info" } as const;

<div className={cn(scope[status], "rounded-md border p-3")}>
  <span className={tone}>…</span>
</div>
```

With no scope class, `palette` falls back to `brand`. The nearest `palette-*` ancestor wins.

**The one supported dynamic class:** `` `palette-${status}` `` is recognised by the scanner and expanded to every configured palette, so it may be built at runtime (unlike `` `bg-${x}-500` ``). `white`/`black` are not palettes — branch on them with static classes.

## Rule 3 — use logical direction utilities

The theme supports RTL. Prefer `ps-*`/`pe-*`, `ms-*`/`me-*`, `start-*`/`end-*`, `text-start`/`text-end` over `pl`/`pr`, `left`/`right`, `text-left`/`text-right`.

## Class merging and variants

Import from `@inventive-ui/framework`:

```tsx
import { cn, cva, type VariantProps } from "@inventive-ui/framework";

// cn: conditional join + conflict resolution (last wins)
<button className={cn("px-4 py-2", isActive && "bg-brand-500", className)} />

// cva: keep variants in a constant, with every class as a literal
const card = cva("rounded-lg p-4", {
  variants: {
    tone: { neutral: "bg-neutral-50", brand: "bg-brand-50" },
    size: { sm: "p-2 text-sm", md: "p-4 text-base" },
  },
  defaultVariants: { tone: "neutral", size: "md" },
});
type CardProps = VariantProps<typeof card>;
```

`cn` only merges strings — it does not generate CSS. Avoid template literals for class lists.

## Dark mode

- Use `dark:` variants (`bg-white dark:bg-neutral-900`) rather than reading `isDark` to swap class strings; that keeps rendering static and avoids re-rendering every component on toggle.
- Switch modes with `useTheme().updateTheme({ mode })`. Never toggle `.dark` or write `localStorage` manually.

## Styling Inventive UI components

- Configure look and feel globally first: brand colors, radius, spacing and typography in `theme.config.ts`; reusable prop presets (cTags) in `component.config.ts` (see the `iui-config` skill).
- Then use component props (`variant`, `size`, `color`, …) before reaching for `className` overrides.
- Pass extra classes through the component's `className` for one-off adjustments; if an override does not apply, check whether the component exposes a prop for it first.
- Import components by name (`import { Button } from "@inventive-ui/components"`) so the compiler only emits CSS for components you use.

## Deprecated runtime APIs

With the compile pipeline active these are **no-ops** and should not be added to new code: `useColorPalette()`, `useArbitraryValues()`, `useRuntimeCSS()`, `useConditionalCSS()`, `processClasses()`. Older docs and examples may still show them.

## When a class has no effect

1. Check the dev console for `[IUI Dev] Class "…" was scanned but produced no CSS` — the token is misspelled or not a valid IUI utility.
2. Is the class a complete literal in a scanned file? Files outside `src` and `.iui/generated` need `scan.dirs` in `theme.config.ts`.
3. Is the bundler plugin wired (`inventiveUiVite`, `inventiveUiWebpack`, or `withIUI` for Next)? Check `globalThis.__IUI_BUILD__` in the browser console — it should report `mode: "compile"`.
4. Never import `*.generated` style-map files into browser code; keep them on the scan path.
5. Run `iui doctor`.
6. After wiping `.iui/` or changing `theme.config.ts`, restart the dev server.
