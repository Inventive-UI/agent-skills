# Inventive UI — agent rules

This project uses the **Inventive UI** design system (`@inventive-ui/framework`, `@inventive-ui/components`, managed by the `iui` CLI). Follow these rules when writing or changing code here.

## Must follow

These rules hold for every version of Inventive UI. Everything that depends on the version (component names, parts, props, config options, utilities, setup wiring) is in the docs that ship inside each installed package.

1. **Read the installed package's docs before writing code.** Each package has them under `node_modules/@inventive-ui/<package>/dist/docs/` (start with `index.json` and `README.md`); components and charts also have a prop contract under `dist/agent-contract/`. Read each package's own version from its `package.json`: the versions are independent.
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

Read the guide that matches the task before starting it.

<!-- skills-index:start -->
| Guide | Use it for |
|---|---|
| [iui-charts](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-charts/SKILL.md) | Builds charts with `@inventive-ui/charts`, the paid Charts add-on of Inventive UI, by reading the usage docs and the prop contract that ship inside the installed package: choosing a chart for the data, the data shape, series, chart parts, tooltip, legend and zoom. Use when adding or changing a line, area, bar, pie, scatter, distribution or financial chart or a metric card in an Inventive UI app, or when code imports from `@inventive-ui/charts`. |
| [iui-components](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-components/SKILL.md) | Builds UI with `@inventive-ui/components` by reading the usage docs and the prop contract that ship inside the installed package, so component names, parts, props and values match the version the project has. Use when writing or reviewing JSX that imports from `@inventive-ui/components`, building forms, dialogs, navigation or any screen in an Inventive UI app, or replacing hand-built UI with Inventive UI components. |
| [iui-config](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-config/SKILL.md) | Configures Inventive UI projects through theme.config.ts (colors, dark mode, direction, radius, spacing, typography, states, scan), assets.config.json (icon libraries, icon aliases, loaders, emoji, logos) and component.config.ts (named component presets), by reading the config reference that ships inside the installed framework package. Use when theming an Inventive UI app, changing brand colors or icons, defining reusable component presets, or when iui doctor reports a config error. |
| [iui-deploy](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-deploy/SKILL.md) | Configures CI and hosting builds (GitHub Actions, Vercel, Netlify, Cloudflare Pages, Render, Docker) for apps that depend on private `@inventive-ui` packages, using a deploy token in the IUI_DEPLOY_TOKEN secret. Use when deploying an Inventive UI app, or when a build fails with E401/401 Unauthorized or 404 from api.inventiveui.com/registry/npm. |
| [iui-i18n](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-i18n/SKILL.md) | Translates Inventive UI apps with `@inventive-ui/i18n`, the paid Localization add-on, by reading the usage docs that ship inside the installed package: setup, how text is collected from JSX, catalogs, the provider, locale switching, locale URLs and the iui i18n commands. Use when adding a language, translating a screen, running iui i18n, or when code imports from `@inventive-ui/i18n`. Right-to-left layout alone needs no add-on. |
| [iui-setup](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-setup/SKILL.md) · [references](https://github.com/Inventive-UI/agent-skills/tree/main/skills/iui-setup/references) | Sets up Inventive UI (`@inventive-ui/framework`, `@inventive-ui/components`, asset packages and paid add-ons) in React projects with the iui CLI: new projects, cloned team repos, monorepos, installs, updates and health checks. Use when adding Inventive UI to an app, running iui login, init, setup, install, update, assets or doctor, or when `@inventive-ui` packages fail to install on a developer machine. |
| [iui-styling](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-styling/SKILL.md) | Styles Inventive UI apps with the framework's utility classes, which are generated at build time from the class names found in the source: static class names, theme colors, dark mode, direction-aware spacing and class merging, by reading the utilities reference that ships inside the installed framework package. Use when writing or reviewing className code in a project using `@inventive-ui/framework`, or when a class has no effect, styles are missing, or the dev server warns about a class. |
<!-- skills-index:end -->
