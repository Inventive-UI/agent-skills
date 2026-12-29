---
name: iui-components
description: "Builds UI with @inventive-ui/components by reading the usage docs and the prop contract that ship inside the installed package, so component names, parts, props and values match the version the project has. Use when writing or reviewing JSX that imports from @inventive-ui/components, building forms, dialogs, navigation or any screen in an Inventive UI app, or replacing hand-built UI with Inventive UI components."
license: MIT
compatibility: "React projects that use @inventive-ui/components, installed with the iui CLI (npm package inventive-ui). Version-matched docs need a package version that ships dist/docs; older versions are read from their TypeScript types."
metadata:
  author: Inventive UI
  version: "0.4.3"
---

# Inventive UI components

`@inventive-ui/components` is the React component library of the Inventive UI design system. Its parts and props change between versions, and a project keeps working on the version it has installed. This skill therefore holds no component list and no props: **every fact about a component comes from the installed package.**

## Where the facts are

All paths are inside the project's `node_modules/@inventive-ui/components/`.

| File | Holds |
|---|---|
| `package.json` | `version`: the installed version |
| `dist/docs/index.json` | Every component of this version: name, description, categories, import path, doc file, variants, contract file |
| `dist/docs/README.md` | Rules shared by all components of this version: imports, composition, common props, assets, accessibility |
| `dist/docs/<Component>.md` | One component: parts, props, examples, accessibility, changes in this version |
| `dist/agent-contract.json` | Index of the machine-readable contract |
| `dist/agent-contract/<Component>.json` | Exact exports, props, types, allowed values, defaults and deprecations of one component |

In a monorepo the package can be hoisted: resolve it from the app's folder upward, as Node does.

When the `iui mcp` tools are available, start with them: `list_components` and `get_component` with `package: "components"` for a component and its contract, `search_docs` and `get_doc` for the other pages. They read the same installed files as the table above, so the answers match this version. Without them, read the files.

## How to work

1. **Read the installed version** from `node_modules/@inventive-ui/components/package.json`. Do this for each Inventive UI package the task touches: their versions are independent.
2. **Read `dist/docs/README.md`** once per task. It holds the conventions of this version.
3. **Pick the component** from `dist/docs/index.json` by its description and categories. Prefer an Inventive UI component over hand-built markup whenever one fits.
4. **Read the component's page** (`file` in the index; `variants` lists further pages) before writing code. Read at least its composition, props and accessibility sections. When changing existing code, also read its section on changes in this version.
5. **Check exact names and values** in the component's contract file when the page leaves a doubt: a prop that is not in the contract does not exist in this version.
6. **Write the code**, then check it against the list at the end of this skill.

## When the docs are missing

| Situation | Do this |
|---|---|
| The package is not installed | Follow the `iui-setup` skill first. Do not write component code from memory. |
| The package is installed but has no `dist/docs` | This version was published before the docs shipped in the package. Read the component's TypeScript types in the package's `dist` folder (`.d.ts` files) for its exports and props, and tell the user that version-matched docs are not available for this version. |
| A page or contract file named in the index is missing | Treat the install as incomplete: suggest reinstalling the package (`iui setup`), and use the types meanwhile. |

**Never apply docs of another version without saying so.** The website and other online sources describe the newest release. If you use them for an older install, tell the user which version they describe and that it may differ from the installed one. An update is the user's decision: suggest `iui update`, never run it on your own.

## Rules that hold in every version

- Use **named imports** from `@inventive-ui/components` or a component's subpath. Never `import * as`: the CSS build then includes every component.
- **Never guess** a component, part, prop or value. Names differ from other libraries and between versions.
- Colors, sizes and radius values come from the theme. Use the values the component's page lists; do not invent new ones.
- Icons and other assets need their asset package installed (`iui assets list`, `iui assets add <id>`). Read how this version writes an asset in `dist/docs/README.md`. Find an asset's exact name with `search_assets` of `iui mcp`; a hit in `notInstalledHits` comes from a package the project does not have yet: ask the user, then run `iui assets add <id>`.
- So do the assets a component draws itself: the spinner of `loading` comes from the theme's loader in `assets.config.json` (by default `@inventive-ui/loaders`). When you use such a prop and `iui assets list` does not show the package, tell the user to run `iui assets add <id>`; never draw a spinner of your own instead.
- Give every control an accessible name. An icon-only control needs `aria-label` or `aria-labelledby`.
- Keep the built-in roles, keyboard handling and focus management of the components. Do not re-implement focus traps or Escape handling around overlays.
- Class names passed through `className` must be complete static strings (see the `iui-styling` skill).

## Before you finish

- Every component, part and prop you used is in the installed version's docs or contract.
- Nothing marked deprecated in the contract was added to new code.
- Every asset name you used resolves in the project's `assets.config.json` or in an installed asset package.
- Icon-only controls have an accessible name.
- You told the user if any fact came from types or from docs of a different version.
