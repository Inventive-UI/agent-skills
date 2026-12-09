# Inventive UI — agent rules

This project uses the **Inventive UI** design system (`@inventive-ui/framework`, `@inventive-ui/components`, managed by the `iui` CLI). Follow these rules when writing or changing code here.

## Must follow

1. **Use Inventive UI components** from `@inventive-ui/components` before hand-building UI. Use named imports only (`import { Button } from "@inventive-ui/components"`), never `import * as`.
2. **Never guess component props.** Look them up in the component reference (index below). Sizes are `xs | sm | base | lg | xl` (`base`, not `md`); `Button` takes `label`; `variant` and `appearance` are separate props.
3. **Class names must be complete static strings.** CSS is generated at build time by scanning source files; `` `bg-${color}-500` `` produces no CSS. Use a lookup map of full class strings, or palette scopes (`bg-palette-500` + a `palette-danger` class on an ancestor). `` `palette-${name}` `` is the one dynamic class that is supported.
4. **Only configured palettes exist:** `brand`, `neutral`, `success`, `warning`, `danger`, `info`, and the keys of `theme.colors.accent` in `theme.config.ts`. `bg-red-500` does nothing unless `red` is an accent key. Prefer semantic colors.
5. **Icons use `@alias` names** (`{ type: "icon", name: "@save" }` or `"@save"`) resolved through `assets.config.json` `icon.globalIcons`. Don't hard-code an icon `library`.
6. **Icon-only controls need `aria-label`.** Don't re-implement focus traps, Escape handling or roles that overlays (`Modal`, `Drawer*`, `Popover`, `Menu`) already provide.
7. **Three config files, one job each:** `theme.config.ts` (theme, states, scan), `assets.config.json` (icons and asset libraries), `component.config.ts` (named prop presets applied with `cTag`). Never mix keys between them; never import `assets.config.json` into `theme.config.ts`.
8. **Theme colors are hex values or names of your own `accent` keys.** There are no built-in named palettes (`brand: { set: "indigo" }` produces nothing).
9. **Don't edit CLI-managed files:** `.iui/generated/*`, `src/iui/bootstrap.ts`. Use `iui` commands instead of hand-editing package setup.
10. **Never commit registry tokens.** CI and hosting use `IUI_DEPLOY_TOKEN`; the project `.npmrc` may only contain `//api.inventiveui.com/registry/npm/:_authToken=${IUI_DEPLOY_TOKEN}` (an environment reference).
11. **Dark mode:** use `dark:` variants; switch modes with `useTheme().updateTheme({ mode })`. Don't toggle `.dark` or write `localStorage` yourself.
12. After changing setup or config, run `iui doctor`.

## Detailed guides

Read the guide that matches the task before starting it.

<!-- skills-index:start -->
| Guide | Use it for |
|---|---|
| [iui-components](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-components/SKILL.md) · [references](https://github.com/Inventive-UI/agent-skills/tree/main/skills/iui-components/references) | Build UI with @inventive-ui/components — choosing the right component (Button, Input, Select, Modal, Menu, Tabs, Toast, Tree, Datepicker and 50+ more), its exact props, slots, icons, accessibility requirements and composition patterns. Use whenever writing or reviewing JSX that imports from @inventive-ui/components, building forms, dialogs, navigation, tables-of-data pickers or any screen in an Inventive UI app, or replacing hand-built UI with Inventive UI components. |
| [iui-config](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-config/SKILL.md) · [references](https://github.com/Inventive-UI/agent-skills/tree/main/skills/iui-config/references) | Edit Inventive UI project configuration — theme.config.ts (brand/semantic/neutral/accent colors, gradients, dark mode, radius, spacing, typography, states, scan), assets.config.json (icon libraries, @alias icons, loaders, emoji, logos) and component.config.ts (cTag presets, Badge presets). Use when theming an Inventive UI app, changing brand colors or icons, defining reusable component presets, or when iui doctor reports config-tier errors. |
| [iui-deploy](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-deploy/SKILL.md) | Configure CI and hosting builds (Vercel, Netlify, GitHub Actions, Docker, Cloudflare, Render) for apps that depend on private @inventive-ui packages, using IUI_DEPLOY_TOKEN. Use when deploying an Inventive UI app, or when a build fails with E401/401 Unauthorized or 404 from api.inventiveui.com/registry/npm. |
| [iui-setup](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-setup/SKILL.md) · [references](https://github.com/Inventive-UI/agent-skills/tree/main/skills/iui-setup/references) | Set up Inventive UI (@inventive-ui/framework, @inventive-ui/components, asset packages) in a React project with the `iui` CLI — new projects, cloned team repos, monorepos, and wiring Vite, Webpack or Next.js. Use when adding Inventive UI to an app, running iui login/init/setup/install/update/doctor, or when @inventive-ui packages fail to install locally. |
| [iui-styling](https://github.com/Inventive-UI/agent-skills/blob/main/skills/iui-styling/SKILL.md) | Write styles in an Inventive UI app — utility classes, semantic and brand colors, dark mode, cn/cva class merging, and the compile-first rule that class names must be static strings. Use when writing or reviewing JSX className code in a project using @inventive-ui/framework or @inventive-ui/components, or when a class "does nothing", styles are missing, or the console warns "was scanned but produced no CSS". |
<!-- skills-index:end -->
