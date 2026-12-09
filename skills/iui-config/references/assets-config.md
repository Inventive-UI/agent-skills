# assets.config.json reference

<!-- toc:start -->
**Contents**

- [Full example](#full-example)
- [Top-level keys](#top-level-keys)
  - [Keys every section shares](#keys-every-section-shares)
  - [preload tiers](#preload-tiers)
- [Packages and library values](#packages-and-library-values)
- [icon](#icon)
  - [@alias resolution](#alias-resolution)
  - [Built-in icon aliases](#built-in-icon-aliases)
  - [CLI-seeded aliases](#cli-seeded-aliases)
- [loader](#loader)
- [illustration](#illustration)
- [flag](#flag)
- [fileType](#filetype)
- [emoji](#emoji)
- [logo and colorLogo](#logo-and-colorlogo)
- [Removed and invalid keys](#removed-and-invalid-keys)
<!-- toc:end -->

`assets.config.json` owns **asset libraries and `@alias` maps**: icons, loaders, illustrations, flags, file-type icons, emoji, logos and color logos. Its type is `IUIAssetsConfig` from `@inventive-ui/framework/config`. It is plain JSON: never import it into `theme.config.ts`. The CLI merges it with the theme config at bootstrap.

## Full example

```json
{
  "preload": "scanned",
  "icon": {
    "library": "material-symbols",
    "filled": false,
    "preload": "scanned",
    "globalIcons": {
      "left": "keyboard_arrow_left",
      "right": "keyboard_arrow_right",
      "menu": "menu",
      "settings": "settings"
    },
    "placeholder": { "name": "rocket_launch" },
    "fallback": "help"
  },
  "loader": {
    "library": "ldrs",
    "name": "ring",
    "color": "currentColor",
    "speed": 1,
    "globalLoaders": { "default": "ring", "spinner": "line-spinner" },
    "fallback": "ring"
  },
  "illustration": {
    "library": "storyset",
    "style": "Amico",
    "globalIllustrations": { "empty": "amico-empty-hidden" },
    "fallback": "amico-empty-hidden"
  },
  "flag": { "library": "flagpack", "globalFlags": { "us": "US" }, "fallback": "US" },
  "fileType": { "library": "vscode", "globalFileTypes": { "document": "pdf" }, "fallback": "pdf" },
  "emoji": {
    "family": "apple",
    "skinTone": "mediumLight",
    "globalEmojis": { "envelope": "envelope" },
    "fallback": "waving_hand"
  },
  "logo": { "globalLogos": { "google": "google" }, "fallback": "apple" },
  "colorLogo": { "globalColorLogos": { "visa": "visa" }, "fallback": "google-gmail" }
}
```

## Top-level keys

| Key | Type | Purpose |
|---|---|---|
| `preload` | `"none" \| "configured" \| "scanned"` | Default preload tier for all asset kinds |
| `icon` | object | Icon library, options, `globalIcons` aliases |
| `loader` | object | Loader library (LDRS) defaults and `globalLoaders` |
| `illustration` | object | Storyset illustrations |
| `flag` | object | Flagpack flags |
| `fileType` | object | VS Code file-type icons |
| `emoji` | object | Emoji family, skin tone, `globalEmojis` |
| `logo` | object | Monochrome brand logos, `globalLogos` |
| `colorLogo` | object | Full-color brand logos, `globalColorLogos` |

Every section is optional, but `iui doctor` fails when a section is present and its alias map is missing or empty: `icon.globalIcons`, `logo.globalLogos`, `emoji.globalEmojis`, `colorLogo.globalColorLogos`. `theme` and `build` keys are rejected in this file.

### Keys every section shares

| Key | Type | Meaning |
|---|---|---|
| `global<Kind>s` | `Record<alias, id>` | `@alias` → real id in the library (see [@alias resolution](#alias-resolution)) |
| `placeholder` | `Record<string, string \| number \| boolean>` | Props used when a slot asks for `@placeholder` (e.g. `{ "name": "rocket_launch" }`, `{ "code": "IN" }` for flags, `{ "extension": "excel" }` for file types) |
| `fallback` | `string` | Id rendered when an `@alias` is unmapped or a lookup fails. Must exist in the library. |

### preload tiers

| Value | Behavior |
|---|---|
| `"none"` | Load each asset on first render (smallest bundles) |
| `"configured"` | Eagerly load the configured libraries at init |
| `"scanned"` | `configured` plus warm the glyphs the bundler found in your code |

Asset names written literally in your source are bound at build time either way. Preload tiers only affect names that are computed at runtime. `icon.preload` overrides the top-level `preload` for icons.

---

## Packages and `library` values

Install and remove packages with the CLI so `assets.config.json` stays in sync. `iui install assets <id>` and `iui assets add <id>` are equivalent. Remove with `iui assets remove <id>`. List with `iui assets list`.

| Section | `library` value | Package id (`iui assets add <id>`) | npm package |
|---|---|---|---|
| `icon` | `"material-symbols"` (default) | `material-symbols` | `@inventive-ui/material-symbols` |
| `icon` | `"material-icons"` | `icons-material` | `@inventive-ui/icons-material` |
| `icon` | `"lucide"` | `icons-lucide` | `@inventive-ui/icons-lucide` |
| `icon` | `"phosphor"` | `icons-phosphor` | `@inventive-ui/icons-phosphor` |
| `loader` | `"ldrs"` (only value) | `loaders` | `@inventive-ui/loaders` |
| `illustration` | `"storyset"` (only value) | `illustrations` | `@inventive-ui/illustrations` |
| `flag` | `"flagpack"` (only value) | `flags` | `@inventive-ui/flags` |
| `fileType` | `"vscode"` (only value) | `file-types` | `@inventive-ui/file-types` |
| `emoji` | no `library` key | `emoji` | `@inventive-ui/emoji` |
| `logo` | no `library` key | `logos` | `@inventive-ui/logos` |
| `colorLogo` | no `library` key | `color-logos` | `@inventive-ui/color-logos` |

Note the icon `library` value and the package id differ for three of the four icon sets (`lucide` → `icons-lucide`).

How the CLI maintains this file (on `iui init`, `iui assets add` and `iui assets remove`):

- `icon.library` is rewritten to an **installed** icon set: your choice is kept if that set is installed, otherwise the latest installed set wins. When you add a second icon set, the CLI asks which one is the default.
- Your other edits (aliases, `filled`, `style`, placeholders) are preserved.
- Default alias maps are merged in under your values (see [CLI-seeded aliases](#cli-seeded-aliases)).
- A section is only deleted by an explicit `iui assets remove`.

`iui doctor` fails when `icon.library` names a set that is not installed, or when any `globalIcons` value, `icon.placeholder.name` or `icon.fallback` is not a glyph in that set.

---

## icon

| Option | Type | Default | Notes |
|---|---|---|---|
| `library` | `"material-symbols" \| "material-icons" \| "lucide" \| "phosphor"` | `"material-symbols"` | Required when `icon` is present |
| `globalIcons` | `Record<string, string>` | built-in aliases (below) | `@alias` → glyph name in `library` |
| `fallback` | `string` | `help` (Material), `circle-help` (Lucide), `question` (Phosphor) | Glyph for unmapped aliases |
| `placeholder` | object | `{ "name": "help" }` | Props for `@placeholder` |
| `preload` | `"none" \| "configured" \| "scanned"` | top-level `preload` | |
| library options | see below | | Written directly on `icon`, not under a `defaults` key. Applied to every icon from the configured library. |

Library-specific options (from each package's `Icon` props):

| Library | Options |
|---|---|
| `material-symbols` | `style`: `"outlined" \| "rounded" \| "sharp"`; `filled`: `boolean`; `weight`, `grade`, `opticalSize`: `number` |
| `material-icons` | `style`: `"outlined" \| "filled" \| "rounded" \| "sharp" \| "twotone"` |
| `lucide` | `strokeWidth`: `1 \| 2 \| 3` |
| `phosphor` | `weight`: `"bold" \| "duotone" \| "fill" \| "regular" \| "thin"` |

When `icon` is omitted entirely the framework uses `{ style: "outlined", filled: true }` for Material Symbols. The CLI scaffolds `"filled": false`.

```json
"icon": { "library": "phosphor", "weight": "bold", "globalIcons": { "menu": "list" } }
```

### @alias resolution

1. A slot name starting with `@` (e.g. `"@left"`, or `{ type: "icon", name: "@left" }`) is looked up in the merged alias map. Hyphens also match underscores: `@check-circle` finds a `check_circle` key.
2. The merged map is **framework built-in aliases for the active library, overlaid by your `globalIcons`**. Your entries override and extend the built-ins.
3. Aliases always resolve in `icon.library`. A `library` set on the slot is ignored for `@alias` names (with a dev warning).
4. An unmapped alias renders `icon.fallback` and warns in development.
5. `@placeholder` renders `icon.placeholder`.
6. A name without `@` is a literal glyph in the slot's `library` (or the configured one).

The other kinds resolve the same way through their own map: `globalLoaders`, `globalIllustrations`, `globalFlags`, `globalFileTypes`, `globalEmojis`, `globalLogos`, `globalColorLogos`.

Prefer aliases in app code. Switching icon sets is then a config change:

```tsx
"@down"                                                    // alias string, where a prop accepts an asset
{ type: "icon", name: "@down" }                            // alias in a descriptor
{ type: "icon", library: "lucide", name: "chevron-down" }  // hard-coded: avoid
```

### Built-in icon aliases

Components use these themselves. They exist for all four libraries with no configuration, so you only need `globalIcons` entries to override them or add your own:

`arrowLeft` `arrowRight` `check` `close` `collapse` `copy` `down` `error` `euro` `expand` `eye` `eyeOff` `file` `flag` `folder` `folderOpen` `history` `home` `info` `localMall` `lunchDining` `minus` `openInNew` `pets` `plus` `right` `search` `sentimentSatisfied` `sportsVolleyball` `star` `success` `syncAlt` `travel` `up` `user` `warning`

### CLI-seeded aliases

`iui init` and every CLI write merge a default map into `icon.globalIcons`, under your own values. The seeded **keys** are:

`arrowBackIos` `arrowForwardIos` `arrow_drop_down` `arrow_drop_up` `arrow_left` `arrow_right` `creditCard` `custom` `doubleDown` `doubleLeft` `doubleRight` `doubleUp` `globe` `help` `imageSearch` `launch` `arrow_forward` `barChart` `bar_chart` `dollar-sign` `dollar_sign` `message` `public` `rocketLaunch` `tag` `left` `link` `local_mall` `lock` `lunch_dining` `mail` `menu` `messageSquare` `mic` `more_horiz` `open_in_new` `phone` `sentiment_dissatisfied` `sentiment_satisfied` `share` `sports_volleyball` `sync_alt` `chat_bubble` `settings` `left_panel_close` `left_panel_open` `alert_triangle` `trash` `bell` `play` `grip` `log_out` `logout` `grid` `external_link` `chevron_down` `chevron_right` `chevron_left` `person` `save` `upload` `more_vert` `today` `keyboard_arrow_down` `keyboard_arrow_up` `bolt` `dashboard` `check_circle` `report` `credit_card` `image_search` `percent` `folder_open` `files` `more` `list` `table` `send` `palette` `language` `notifications` `wrapText`

The seeded **values are Material Symbols glyph names** (e.g. `left` → `keyboard_arrow_left`, `trash` → `delete`), plus `placeholder.name: "rocket_launch"` and `fallback: "help"`.

> [!IMPORTANT]
> When you switch `icon.library` to `lucide` or `phosphor`, every seeded alias still points at a Material name, and they override the built-in aliases for the new library. Re-map every key in `globalIcons`, plus `placeholder.name` and `fallback`, to glyphs of the new set. Deleting a seeded key does not stick: the CLI merges it back on its next write. Then run `iui doctor`, which lists any glyph that is missing.

Other seeded maps: `globalEmojis` (`bust_in_silhouette`, `credit_card`, `envelope`, `link`, `magnifying_glass_tilted_left`, `placeholder`), `globalLogos` (`apple`, `gmail`, `google`, `placeholder`, `youtube`), `globalColorLogos` (`amex`, `chrome`, `discover`, `google`, `mastercard`, `placeholder`, `visa`, `youtube`), `globalLoaders` (`default` → `ring`, `spinner` → `line-spinner`), `globalIllustrations` (`empty` → `amico-empty-hidden`), `globalFlags` (`default` → `IN`, `us` → `US`), `globalFileTypes` (`document` → `pdf`, `spreadsheet` → `excel`).

---

## loader

| Option | Type | Default | Notes |
|---|---|---|---|
| `library` | `"ldrs"` | `"ldrs"` | Required when `loader` is present |
| `name` | loader id | `"ring"` | Default loader when a slot omits `name` |
| `color` | `string` | `"currentColor"` | |
| `size` | `number \| string` | | |
| `strokeWidth` | `number` | | |
| `speed` | `number` | | |
| `globalLoaders` | `Record<alias, loaderId>` | `{}` | |
| `placeholder`, `fallback` | | fallback `"ring"` | |

Loader ids: `ring` `ring-2` `tailspin` `line-spinner` `squircle` `square` `reuleaux` `tail-chase` `dot-spinner` `spiral` `bouncy` `treadmill` `bouncy-arc` `waveform` `hatch` `hourglass` `zoomies` `line-wobble` `infinity` `trefoil` `cardio` `helix` `grid` `quantum` `wobble` `orbit` `chaotic-orbit` `superballs` `trio` `momentum` `dot-wave` `leapfrog` `newtons-cradle` `dot-stream` `dot-pulse` `metronome` `jelly` `jelly-triangle` `mirage` `ping` `pulsar` `ripples` `miyagi` `pinwheel`

`theme.config.ts` `states.loading.loader` sets the loader used by loading states and falls back to this section.

## illustration

| Option | Type | Default |
|---|---|---|
| `library` | `"storyset"` | `"storyset"` |
| `style` | `"Amico" \| "Bro" \| "Cuate" \| "Pana" \| "Rafiki"` | `"Amico"` |
| `globalIllustrations` | `Record<alias, id>` | `{}` |
| `placeholder` | object | `{ "name": "amico-empty-hidden" }` |
| `fallback` | `string` | `"amico-empty-hidden"` |

## flag

| Option | Type | Default |
|---|---|---|
| `library` | `"flagpack"` | `"flagpack"` |
| `defaults.size` | `"sm" \| "md" \| "lg"` | |
| `globalFlags` | `Record<alias, ISO code>` | `{}` |
| `placeholder` | `{ "code": "IN" }` (a bare code string also works) | code `"US"` |
| `fallback` | ISO code | `"US"` |

## fileType

| Option | Type | Default |
|---|---|---|
| `library` | `"vscode"` | `"vscode"` |
| `globalFileTypes` | `Record<alias, extension>` | `{}` |
| `placeholder` | `{ "extension": "excel" }` | `{ "extension": "pdf" }` |
| `fallback` | `string` | `"pdf"` |

## emoji

| Option | Type | Default | Notes |
|---|---|---|---|
| `family` | `"apple" \| "google" \| "facebook" \| "twitter" \| "native"` | `"apple"` | Image style of the emoji package |
| `skinTone` | `"" \| "light" \| "mediumLight" \| "medium" \| "mediumDark" \| "dark"` | | camelCase values only |
| `globalEmojis` | `Record<alias, emojiName>` | `{}` | Emoji names use underscores, e.g. `waving_hand` |
| `placeholder` | object | `{ "name": "waving_hand" }` | |
| `fallback` | `string` | `"waving_hand"` | |

A single emoji can override `family` and `skinTone` on its descriptor.

## logo and colorLogo

| Section | Options | Fallback default |
|---|---|---|
| `logo` | `globalLogos`, `placeholder`, `fallback` | `"apple"` |
| `colorLogo` | `globalColorLogos`, `placeholder`, `fallback` | `"google-gmail"` |

```json
"logo": { "globalLogos": { "company": "google" }, "fallback": "apple" }
```

The CLI may also write `"variant": "mono"` / `"variant": "color"` into these sections. It is not part of the type and the framework ignores it.

---

## Removed and invalid keys

| Key | Status |
|---|---|
| `binding` | Removed. Not part of `IUIAssetsConfig` and no longer read: literal asset names are always bound at build time. Delete it. |
| `icon.defaults` | Not read. Put library options (`style`, `filled`, `weight`, `strokeWidth`…) directly on `icon`. |
| `color-logo`, `file-type` (kebab-case) | Legacy keys. The CLI rewrites them to `colorLogo`, `fileType`. |
| `theme`, `build` | Rejected by `iui doctor` in this file |
