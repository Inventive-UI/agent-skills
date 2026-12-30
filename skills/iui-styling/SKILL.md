---
name: iui-styling
description: "Styles Inventive UI apps with the framework's utility classes, which are generated at build time from the class names found in the source: static class names, theme colors, dark mode, direction-aware spacing and class merging, by reading the utilities reference that ships inside the installed framework package. Use when writing or reviewing className code in a project using @inventive-ui/framework, or when a class has no effect, styles are missing, or the dev server warns about a class."
license: MIT
compatibility: "React projects that use @inventive-ui/framework with its Vite or Webpack plugin. Version-matched docs need a framework version that ships dist/docs; older versions are read from their TypeScript types."
metadata:
  author: Inventive UI
  summary: "Utility classes: static class names, theme colors, dark mode, direction-aware spacing"
  version: "0.4.4"
---

# Styling with Inventive UI

Inventive UI writes its utility CSS at dev and build time, by scanning the source files for class names. The browser only gets the classes the scan found. The rule below follows from that and holds in every version; which utilities exist is a fact of the installed version.

## The rule: class names are complete static strings

The scan reads text. A class put together at runtime is never seen, so it gets no CSS.

```tsx
// Wrong: the text "bg-success-500" is in no file
<div className={`bg-${tone}-500 p-${size}`} />

// Right: a lookup of complete class names
const toneClass = {
  success: "bg-success-500 text-white",
  danger: "bg-danger-500 text-white",
} as const;
<div className={toneClass[tone]} />

// Right: complete strings chosen by a condition
<div className={compact ? "p-2" : "p-4"} />
```

- Write a custom value as one complete literal too.
- For a value that only exists at runtime (a color the user picked, a measured size), use the `style` prop or a CSS variable, not a class.
- The framework's docs list the few dynamic forms the scan does understand in the installed version, and the safelist option for the rest. Use those only as the docs describe.

## Where the facts are

Every lookup reads the installed package, so the answer matches the project's version. Use the `iui mcp` tools when your client has them, otherwise the same lookups as commands (iui CLI 0.0.52 or later).

| Need | `iui mcp` tool | Command |
|---|---|---|
| The installed framework version | `get_project_setup` | `iui docs` |
| The pages of this version | `get_doc` with `package: "framework"` | `iui docs show framework` |
| One page: utilities (colors, palettes, variants, class merging), theme config, setup | `get_doc` with its `file` | `iui docs show framework <page>` |
| A utility, a variant or a word, in any page | `search_docs` | `iui docs search <words> -p framework` |

A long page comes in parts: the answer ends with the names of the sections it left out. Ask for the sections the task needs (`sections`, or `--sections "<name>" "<name>"`); do not read pages or sections the task does not need.

The colors a project can use come from its own `theme.config.ts`: read it before using a color name.

With an older CLI and no tools, the same content is in files under `node_modules/@inventive-ui/framework/` (in a monorepo the package can be hoisted: resolve it from the app's folder upward, as Node does): `package.json` for the version, `dist/docs/index.json` for the pages (under `guides`), and `dist/docs/<page>.md` for a page.

## How to work

1. **Check the installed framework version.**
2. **Read the utilities page**, or search it, before using a utility you have not seen in this project.
3. **Read `theme.config.ts`** for the color names that exist. A color that is not in the theme produces no CSS.
4. **Style in this order:** theme config for app-wide look, then component props, then `className` for one-off layout.
5. **Use the framework's own class helpers** for joining and merging classes, as the utilities page describes. Do not add another class-merging library.

## When the docs are missing

| Situation | Do this |
|---|---|
| Installed, but no `dist/docs` | This version was published before the docs shipped in the package. Follow the utility classes already used in the project's own source, check the framework's exported types (`.d.ts` files in its `dist` folder) for the helpers, and tell the user that version-matched docs are not available for this version. |

**Never apply docs of another version without saying so.** The website describes the newest release, and a utility added later produces no CSS in an older install.

## Rules that hold in every version

- Prefer the theme's color names over raw color values, so the theme stays in control.
- Use the direction-aware utilities (start and end, not left and right) so the layout mirrors in right-to-left languages.
- Use the dark-mode variant for dark styles. Do not read the mode in code to swap class strings.
- Import components by name, so the build writes CSS only for the ones the app uses.

## When a class has no effect

1. Check the name in the utilities reference of the installed version. A name that is not in it produces no CSS, usually without a warning. The terminal of the dev server names the color classes whose palette the theme does not define.
2. Is the class a complete literal in a scanned file? The theme config page says which folders are scanned and how to add one.
3. Is the framework's bundler plugin in the project's Vite or Webpack config? The setup page shows the wiring for the installed version.
4. Run `iui doctor`.
5. Restart the dev server after changing `theme.config.ts`.
