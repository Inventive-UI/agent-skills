---
name: iui-charts
description: "Builds charts with @inventive-ui/charts, the paid Charts add-on of Inventive UI, by reading the usage docs and the prop contract that ship inside the installed package: choosing a chart for the data, the data shape, series, chart parts, tooltip, legend and zoom. Use when adding or changing a line, area, bar, pie, scatter, distribution or financial chart or a metric card in an Inventive UI app, or when code imports from @inventive-ui/charts."
license: MIT
compatibility: "React projects that use @inventive-ui/framework and @inventive-ui/components, with a license that includes the Charts add-on. Version-matched docs need a charts version that ships dist/docs; older versions are read from their TypeScript types."
metadata:
  author: Inventive UI
  summary: "Charts with @inventive-ui/charts (paid add-on): choosing a chart, data shape, series, parts"
  version: "0.4.4"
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

Every lookup reads the installed package, so the answer matches the project's version. Use the `iui mcp` tools when your client has them, otherwise the same lookups as commands (iui CLI 0.0.52 or later).

| Need | `iui mcp` tool | Command |
|---|---|---|
| The installed versions, and whether charts is installed | `get_project_setup` | `iui docs` |
| Which chart fits which question, the data shape per chart, series, shared rules | `get_doc` with `package: "charts"` | `iui docs show charts` |
| Every chart of this version, and the guide pages | `list_components` with `package: "charts"` | `iui docs list charts` |
| One chart: its page, then its prop contract | `get_component` with `package: "charts"` | `iui docs show charts <Name>` |
| A guide page, like the chart parts | `get_doc` with its `file` | `iui docs show charts <page>.md` |
| A prop, a part or a word, in any page | `search_docs` | `iui docs search <words> -p charts` |

A long page comes in parts: the answer ends with the names of the sections it left out. Ask for the sections the task needs (`sections`, or `--sections "<name>" "<name>"`); do not read pages or sections the task does not need.

With an older CLI and no tools, the same content is in files under `node_modules/@inventive-ui/charts/` (in a monorepo the package can be hoisted: resolve it from the app's folder upward, as Node does): `package.json` for the version and the peer ranges it needs, `dist/docs/index.json` for the charts and guide pages, `dist/docs/README.md` for the overview, `dist/docs/<Chart>.md` for a chart, and `dist/agent-contract/<name>.json` for its exact exports, props, values, defaults and deprecations.

## How to work

1. **Check the installed version** of `@inventive-ui/charts`. The framework and components versions are independent: check theirs when the task touches them.
2. **Read the overview**. Choose the chart from the question the data answers, and note the row shape that chart reads.
3. **Read the chart**, and the guide page for the parts you place inside it (axes, grid, tooltip, legend, zoom).
4. **Pass the data as it is.** Name the fields with the chart's key props as the docs describe; do not reshape rows to fit a chart unless the docs say that chart needs it.
5. **Check exact names and values** in the chart's prop contract, which follows its page, when in doubt: a prop that is not in the contract does not exist in this version.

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
