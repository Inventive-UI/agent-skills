---
name: iui-components
description: "Builds UI with @inventive-ui/components by reading the usage docs and the prop contract that ship inside the installed package, so component names, parts, props and values match the version the project has. Use when writing or reviewing JSX that imports from @inventive-ui/components, building forms, dialogs, navigation or any screen in an Inventive UI app, or replacing hand-built UI with Inventive UI components."
license: MIT
compatibility: "React projects that use @inventive-ui/components, installed with the iui CLI (npm package inventive-ui). Version-matched docs need a package version that ships dist/docs; older versions are read from their TypeScript types."
metadata:
  author: Inventive UI
  summary: "Building UI with @inventive-ui/components: component names, parts, props, accessibility"
  version: "0.4.4"
---

# Inventive UI components

`@inventive-ui/components` is the React component library of the Inventive UI design system. Its parts and props change between versions, and a project keeps working on the version it has installed. This skill therefore holds no component list and no props: **every fact about a component comes from the installed package.**

## Where the facts are

Every lookup reads the installed package, so the answer matches the project's version. Use the `iui mcp` tools when your client has them, otherwise the same lookups as commands (iui CLI 0.0.52 or later).

| Need | `iui mcp` tool | Command |
|---|---|---|
| The installed versions | `get_project_setup` | `iui docs` |
| The rules shared by all components: imports, composition, common props, assets, accessibility | `get_doc` with `package: "components"` | `iui docs show components` |
| Every component, with what it is for | `list_components` | `iui docs list components` |
| One component: its page, then its prop contract | `get_component` | `iui docs show components <Name>` |
| A prop, a pattern or a word, in any page | `search_docs` | `iui docs search <words>` |

A long page comes in parts: the answer ends with the names of the sections it left out. Ask for the sections the task needs (`sections`, or `--sections "<name>" "<name>"`); do not read pages or sections the task does not need.

With an older CLI and no tools, the same content is in files under `node_modules/@inventive-ui/components/` (in a monorepo the package can be hoisted: resolve it from the app's folder upward, as Node does): `package.json` for the version, `dist/docs/index.json` for the components and their files, `dist/docs/README.md` for the shared rules, `dist/docs/<Component>.md` for a component, and `dist/agent-contract/<Component>.json` for its exact exports, props, values, defaults and deprecations.

## How to work

1. **Check the installed version** of each Inventive UI package the task touches: their versions are independent.
2. **Read the shared rules** once per task. They hold the conventions of this version.
3. **Pick the component** from the list by its description and categories, or search for what the task needs. Prefer an Inventive UI component over hand-built markup whenever one fits.
4. **Read the component** before writing code: at least its composition, props and accessibility sections. Its further pages are named with it. When changing existing code, also read its section on changes in this version.
5. **Check exact names and values** in the component's prop contract, which follows its page, when the page leaves a doubt: a prop that is not in the contract does not exist in this version.
6. **Write the code**, then check it against the list at the end of this skill.

## When the docs are missing

| Situation | Do this |
|---|---|
| The package is not installed | Follow the `iui-setup` skill first. Do not write component code from memory. |
| The lookup says this version has no docs (the package has no `dist/docs`) | This version was published before the docs shipped in the package. Read the component's TypeScript types in the package's `dist` folder (`.d.ts` files) for its exports and props, and tell the user that version-matched docs are not available for this version. |
| A page or contract file named in the index is missing | Treat the install as incomplete: suggest reinstalling the package (`iui setup`), and use the types meanwhile. |

**Never apply docs of another version without saying so.** The website and other online sources describe the newest release. If you use them for an older install, tell the user which version they describe and that it may differ from the installed one. An update is the user's decision: suggest `iui update`, never run it on your own.

## Rules that hold in every version

- Use **named imports** from `@inventive-ui/components` or a component's subpath. Never `import * as`: the CSS build then includes every component.
- **Never guess** a component, part, prop or value. Names differ from other libraries and between versions.
- Colors, sizes and radius values come from the theme. Use the values the component's page lists; do not invent new ones.
- Icons and other assets need their asset package installed (`iui assets list`, `iui assets add <id>`). Read how this version writes an asset in the shared rules. Find an asset's exact name with `search_assets`, or `iui assets search <words>`; a hit under "Not installed" comes from a package the project does not have yet: ask the user, then run `iui assets add <id>`.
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
