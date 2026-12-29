---
name: iui-charts
description: "Builds charts with @inventive-ui/charts, the paid Charts add-on of Inventive UI, by reading the usage docs and the prop contract that ship inside the installed package: choosing a chart for the data, the data shape, series, chart parts, tooltip, legend and zoom. Use when adding or changing a line, area, bar, pie, scatter, distribution or financial chart or a metric card in an Inventive UI app, or when code imports from @inventive-ui/charts."
license: MIT
compatibility: "React projects that use @inventive-ui/framework and @inventive-ui/components, with a license that includes the Charts add-on. Version-matched docs need a charts version that ships dist/docs; older versions are read from their TypeScript types."
metadata:
  author: Inventive UI
  version: "0.4.3"
---

# Inventive UI charts

`@inventive-ui/charts` is a paid add-on, published separately from the components. Its charts, parts and props change between versions, so this skill holds no chart list and no props: **every fact about a chart comes from the installed package.**

## Is the package installed?

Check `node_modules/@inventive-ui/charts/package.json`.

| State | Do this |
|---|---|
| Installed | Continue below. |
| Not installed, license has the add-on | In the project: `iui install charts`. |
| License does not have the add-on | Tell the user. An Admin buys it with `iui license addon buy charts`; `iui license addon` shows what the license has. Never try to install the package another way. |

CI and hosting builds need a deploy token created with `--addons charts` (see the `iui-deploy` skill).

## Where the facts are

All paths are inside `node_modules/@inventive-ui/charts/`.

| File | Holds |
|---|---|
| `package.json` | `version`, and the peer ranges it needs for the framework, the components and React |
| `dist/docs/index.json` | Every chart of this version, and the guide pages |
| `dist/docs/README.md` | Which chart fits which question, the data shape per chart, series, shared rules |
| `dist/docs/<guide>.md` | The guide pages listed under `guides` in the index, like the chart parts |
| `dist/docs/<Chart>.md` | One chart: composition, props, accessibility, changes in this version |
| `dist/agent-contract/<name>.json` | Exact exports, props, types, allowed values, defaults and deprecations |

When the `iui mcp` tools are available, start with them: `list_components` and `get_component` with `package: "charts"` for a chart and its contract, `search_docs` and `get_doc` for the other pages. They read the same installed files as the table above, so the answers match this version. Without them, read the files.

## How to work

1. **Read the installed version** of `@inventive-ui/charts`. The framework and components versions are independent: read theirs separately when the task touches them.
2. **Read `dist/docs/README.md`**. Choose the chart from the question the data answers, and note the row shape that chart reads.
3. **Read the chart's page**, and the guide page for the parts you place inside it (axes, grid, tooltip, legend, zoom).
4. **Pass the data as it is.** Name the fields with the chart's key props as the docs describe; do not reshape rows to fit a chart unless the docs say that chart needs it.
5. **Check exact names and values** in the contract when in doubt: a prop that is not in the contract does not exist in this version.

## When the docs are missing

| Situation | Do this |
|---|---|
| Installed, but no `dist/docs` | This version was published before the docs shipped in the package. Read the TypeScript types in the package's `dist` folder (`.d.ts` files), and tell the user that version-matched docs are not available for this version. |
| A file named in the index is missing | Treat the install as incomplete: suggest `iui setup`, and use the types meanwhile. |

**Never apply docs of another version without saying so.** The website describes the newest release. An update is the user's decision: suggest `iui update`, never run it on your own.

## Rules that hold in every version

- Use named imports. Never `import * as`.
- Never guess a chart, part, prop or value.
- Colors come from the theme: use the color values the docs list, not raw hex values, unless the docs allow them for that prop.
- A chart needs a size from its container or from its own size props; read the chart's page for how this version sizes it.
- Keep the chart's built-in accessibility. Give each chart the accessible name its page asks for.
- Do not add another chart library next to this one for a chart type the package already has.

## Before you finish

- Every chart, part and prop you used is in the installed version's docs or contract.
- The data rows match the shape the chart's page describes.
- You told the user if any fact came from types or from docs of a different version.
