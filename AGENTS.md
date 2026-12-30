# Inventive UI — agent rules

This project uses the **Inventive UI** design system (`@inventive-ui/framework`, `@inventive-ui/components`, managed by the `iui` CLI). Follow these rules when writing or changing code here.

## Must follow

These rules hold for every version of Inventive UI. Everything that depends on the version (component names, parts, props, config options, utilities, setup wiring) is in the docs that ship inside each installed package.

1. **Look it up in the installed package before writing code.** With the `iui mcp` tools: `get_project_setup` first, then `search_docs`, `get_doc`, `list_components`, `get_component` and `search_assets`. Without them, the same lookups are commands of the iui CLI (0.0.52 or later): `iui docs`, `iui docs search <words>`, `iui docs list <package>`, `iui docs show <package> [name]` and `iui assets search <words>`. Both answer for the installed version of each package, and each package has its own version. A long page comes in sections: read the sections the task needs, not whole files. With an older CLI, read `node_modules/@inventive-ui/<package>/dist/docs/` (start with `index.json`), and for components and charts the prop contract under `dist/agent-contract/`.
2. **Never apply docs of another version without saying so.** The website describes the newest release; the project may be on an older one that keeps working. When an installed package has no `dist/docs`, use its TypeScript types (`.d.ts`) and tell the user that version-matched docs are not available.
3. **Never guess** a component, part, prop, value, config option, utility class or CLI flag. Look it up in the installed docs, the contract, or `iui <command> --help`.
4. **Use Inventive UI components** before hand-building UI, with named imports only. Never `import * as`.
5. **Class names must be complete static strings.** CSS is generated at build time by scanning source files, so a class assembled at runtime produces no CSS. Use a lookup of full class strings, or `style` for values that only exist at runtime.
6. **Use only names the project has configured.** Colors come from `theme.config.ts`, icons and other assets from `assets.config.json` and the installed asset packages. Check before using a name.
7. **Three config files, one job each:** `theme.config.ts` (theme, states, scan), `assets.config.json` (icons and asset libraries), `component.config.ts` (named component presets). Never mix keys between them.
8. **Keep accessibility intact.** Every control has an accessible name; an icon-only control needs `aria-label`. Do not re-implement the focus, keyboard and role handling the components already have.
9. **Use the `iui` CLI for setup, installs and updates**, not hand edits. Do not edit files under `.iui/`. After changing setup or config, run `iui doctor`.
10. **Never update packages on your own.** Suggest `iui update` and let the user decide: a license covers the versions released in its update window.
11. **Never handle registry tokens.** CI and hosting use a deploy token the person stores as the `IUI_DEPLOY_TOKEN` secret; refer to it by name, and never create, ask for, read or write a token value. The committed project `.npmrc` holds only the registry scope line.
12. **Paid add-ons** (Charts, Localization) need the license to have them. When one is missing, say so and give the command (`iui license addon buy <addon>`, Admin only); never install it another way. **Commands that spend money or change the license, its seats, devices or deploy tokens are the person's:** give the command, never run it.
13. **Client-rendered apps only, built with Vite or Webpack.** Next.js and other frameworks that render on the server, like TanStack Start, are not supported yet.

## Detailed guides

Read the guide that matches the task before starting it. When your tool has these guides as skills, use the skill: the links are for tools without skills.

<!-- skills-index:start -->
| Guide | Use it for |
|---|---|
| [iui-charts](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-charts/SKILL.md) | Charts with `@inventive-ui/charts` (paid add-on): choosing a chart, data shape, series, parts |
| [iui-components](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-components/SKILL.md) | Building UI with `@inventive-ui/components`: component names, parts, props, accessibility |
| [iui-config](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-config/SKILL.md) | theme.config.ts, assets.config.json and component.config.ts: theme, icons, component presets |
| [iui-deploy](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-deploy/SKILL.md) | CI and hosting builds with a deploy token; 401 or 404 from the registry in a build |
| [iui-i18n](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-i18n/SKILL.md) | Translations with `@inventive-ui/i18n` (paid add-on): text, catalogs, locales, iui i18n commands |
| [iui-setup](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-setup/SKILL.md) · [references](https://github.com/Inventive-UI/agent-skills/tree/main/skills/iui-setup/references) | Installing with the iui CLI: new projects, cloned repos, monorepos, updates, health checks |
| [iui-styling](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-styling/SKILL.md) | Utility classes: static class names, theme colors, dark mode, direction-aware spacing |
<!-- skills-index:end -->
