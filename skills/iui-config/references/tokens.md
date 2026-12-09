# Config-driven utility tokens

<!-- toc:start -->
**Contents**

- [Color palettes](#color-palettes)
  - [Steps of every palette](#steps-of-every-palette)
  - [Theme gray scale](#theme-gray-scale)
  - [Utilities that take a color](#utilities-that-take-a-color)
  - [Opacity modifier](#opacity-modifier)
- [Palette scope (virtual palette)](#palette-scope-virtual-palette)
- [Dark mode](#dark-mode)
- [Gradients](#gradients)
- [Radius](#radius)
- [Spacing](#spacing)
- [Fonts](#fonts)
- [CSS variables you can read](#css-variables-you-can-read)
<!-- toc:end -->

What utility classes an app can use because of `theme.config.ts`. The compiler only emits CSS for classes written as **static strings** in scanned files. Never build class names at runtime (`` `bg-${color}-500` ``): use a palette scope class or a static map instead.

## Color palettes

A palette exists for each of these names:

| Palette name | Comes from |
|---|---|
| `brand` | `theme.colors.brand.set` |
| `neutral` | `theme.colors.neutral.set` |
| `success`, `warning`, `danger`, `info` | `theme.colors.semantic` |
| each key of `theme.colors.accent` | e.g. `accent.teal` → `teal`, `accent["accent-1"]` → `accent-1` |

There are no other named palettes. `bg-red-500` only works if `red` is an accent key. Keywords that always work: `white`, `black`, `transparent`, `current`, `inherit`.

### Steps of every palette

| Kind | Steps | Example |
|---|---|---|
| Shades | `50` `100` `200` `300` `400` `500` `600` `700` `800` `900` `950` | `bg-brand-600`, `text-danger-700` |
| Solid fill roles | `fill`, `on-fill`, `fill-hover`, `fill-pressed` | `bg-brand-fill text-brand-on-fill hover:bg-brand-fill-hover active:bg-brand-fill-pressed` |
| Foreground roles | `fg`, `fg-hover`, `fg-pressed` | `text-danger-fg`, `outline-brand-fg` |

`fill` is the base color, or the nearest shade that can carry readable text; `on-fill` is white or dark text chosen per palette. `fg` is the palette's color for text and outlines on the page.

### Theme gray scale

`theme.colors.neutral.set` also generates `gray-2`, `gray-4`, … `gray-98` (even steps), e.g. `bg-gray-4`, `text-gray-90`.

### Utilities that take a color

`bg-`, `text-`, `border-` (and directional borders such as `border-s-`), `outline-`, `ring-`, `fill-`, `stroke-`, `shadow-`, `decoration-`, `caret-`, `accent-`, and gradient stops `from-` / `via-` / `to-`.

```
bg-teal-500   text-neutral-900   border-s-brand-200   ring-brand-500
```

### Opacity modifier

Append `/<n>` (percent) or an arbitrary `/[…]`:

```
bg-black/30   ring-brand-500/40   bg-neutral-900/[0.07]   text-brand-600/[7%]
```

## Palette scope (virtual `palette`)

Write color classes once against the virtual palette `palette`, then pick the real palette with one scope class on an ancestor:

| Piece | Example |
|---|---|
| Virtual palette utilities | `bg-palette-600`, `hover:bg-palette-700`, `dark:text-palette-300`, `bg-palette-fill`, `text-palette-on-fill` |
| Scope class | `palette-brand`, `palette-danger`, `palette-teal` (any palette name) |
| Second channel for interaction | `interaction-palette-danger` with `hover:bg-interaction-palette-200` |
| Default with no scope | `brand` |

```tsx
const tone = "bg-palette-50 text-palette-700 border-palette-200 dark:bg-palette-950 dark:text-palette-300";
<span className={`${tone} palette-${status}`} />   // status = "success" | "danger" | "teal" …
```

`` `palette-${anything}` `` is detected by the scanner and expanded to every configured palette, so this is the supported way to choose a color at runtime. The nearest `palette-*` ancestor wins. `white`/`black` are not palettes: branch on them with static classes.

Truly data-driven colors (a user-picked hex) go through a CSS variable: `style={{ "--swatch": hex }}` with `bg-[var(--swatch)]`.

## Dark mode

| Fact | Detail |
|---|---|
| Variant | `dark:` matches when `.dark` is on an ancestor (`:where(.dark, .dark *)`). The framework puts `.dark` on `<html>` from `theme.mode`. |
| Shades | Do **not** change in dark mode. `bg-neutral-50` is the same color in both modes: pair it with `dark:bg-neutral-950`. |
| Roles | `fill-hover`, `fill-pressed`, `fg`, `fg-hover`, `fg-pressed` switch to dark-mode values automatically. `fill` and `on-fill` stay the same. |

```
bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50
```

## Gradients

| Utility | From config? | Notes |
|---|---|---|
| `bg-<name>` | Yes, each key of `theme.colors.gradients` | Background gradient, e.g. `bg-sunset` |
| `text-<name>` | Yes | Gradient text (clipped), e.g. `text-sunset`; combines with `bg-<name>` or a solid `bg-*` |
| `bg-gradient-to-{t,b,s,e,ts,te,bs,be,l,r,tl,tr,bl,br}` | No | Linear gradient direction, combined with stops |
| `bg-radial`, `bg-conic`, `bg-conic-<deg>` | No | Radial / conic gradients |
| `from-<color>`, `via-<color>`, `to-<color>` | Colors from config | Any palette color with optional opacity: `from-brand-500/30` |
| `from-<n>%`, `via-<n>%`, `to-<n>%` | No | Stop positions, e.g. `from-40%` |

```
bg-gradient-to-e from-brand-500 via-teal-400 to-success-500
```

## Radius

| Class | Value |
|---|---|
| `rounded` | `var(--iui-global-radius)`, set by `theme.rounded.set` (`none` 0, `sm` 0.25rem, `md` 0.375rem, `lg` 0.5rem, `full` 9999px) |
| `rounded-none` `rounded-xs` `rounded-sm` `rounded-md` `rounded-lg` `rounded-xl` `rounded-2xl` `rounded-3xl` `rounded-4xl` `rounded-full` | Fixed scale: 0, 0.125rem, 0.25rem, 0.375rem, 0.5rem, 0.75rem, 1rem, 1.5rem, 2rem, 9999px |
| `rounded-<n>` (number) | `<n>rem`, e.g. `rounded-1` = 1rem |

Only bare `rounded` (and the base radius of native controls and IUI surfaces) follows `theme.rounded.set`.

## Spacing

The spacing utilities (`p-*`, `m-*`, `gap-*`, `w-*`, `h-*`) use a fixed scale (`1` = 0.25rem, `2` = 0.5rem, `4` = 1rem…) and do not follow `theme.spacing.set`. The set only changes the CSS variable `--iui-global-spacing` (`compact` 0.25rem, `standard` 0.5rem, `spacious` 1rem), which your own CSS can read.

## Fonts

| Class | Source |
|---|---|
| `font-inter`, `font-arial`, `font-mono`, `font-sans`, `font-serif`, `font-system` | Built in |
| `font-<alias>` | Each key of `theme.typography.extend`, e.g. `font-brand` |

The global font (`theme.typography.set`) is applied to every element through `--iui-global-font`.

## CSS variables you can read

| Variable | Set by |
|---|---|
| `--iui-color-<palette>-<step>` | Every palette and step above, e.g. `var(--iui-color-brand-600)`, `var(--iui-color-danger-fill)` |
| `--iui-color-gray-<n>` | Neutral gray scale |
| `--iui-global-radius` | `theme.rounded.set` |
| `--iui-global-spacing` | `theme.spacing.set` |
| `--iui-global-font` | `theme.typography.set` |
| `--iui-panel-background` | `theme.panelBackground.set` |

Use them in arbitrary values (`bg-[var(--iui-color-brand-100)]`) or in your own CSS.
