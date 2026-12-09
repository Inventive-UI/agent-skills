# Inventive UI — Claude Code plugin

Skills that teach Claude Code how to build apps with the [Inventive UI](https://inventiveui.com) design system.

## Install

In Claude Code:

```
/plugin marketplace add Inventive-UI/claude-plugins
/plugin install inventive-ui@inventive-ui
```

Update later with `/plugin marketplace update inventive-ui`.

## Skills

| Skill | Claude uses it when you… |
|---|---|
| `iui-components` | build UI — picks the right component and reads its full props reference (55 components, 11 input types) |
| `iui-setup` | add Inventive UI to a project, join a team repo, wire Vite/Webpack/Next, run `iui` commands |
| `iui-deploy` | deploy to Vercel/Netlify/GitHub Actions/Docker, or hit `401 Unauthorized` from the registry |
| `iui-config` | change theme colors, dark mode, icons, or default component props |
| `iui-styling` | write `className` code, or a utility class has no effect |

Skills load automatically when relevant — no commands to remember.

## Repo layout

```
.claude-plugin/marketplace.json     # marketplace catalog
plugins/inventive-ui/
  .claude-plugin/plugin.json        # plugin manifest (bump "version" on release)
  skills/<name>/SKILL.md            # one folder per skill
  skills/<name>/references/*.md     # detail loaded only when needed
scripts/sync-component-docs.mjs     # regenerates iui-components/references
```

## Keeping component docs in sync

`skills/iui-components/references/` is generated from each component's `component-usage.md` in the components repo. After component docs change:

```bash
node scripts/sync-component-docs.mjs ../components/src/components
```

Commit the regenerated files with a plugin version bump. Don't edit files in `references/` by hand — fix the source doc instead.

## Contributing

- Keep each `SKILL.md` focused and under ~500 lines; move long reference material into files next to it and link them.
- The `description` field decides when a skill triggers — name concrete situations and error messages.
- Bump `version` in both `plugin.json` and `marketplace.json` when releasing.
- Validate before pushing: `claude plugin validate .`
- Test locally: `/plugin marketplace add ./path/to/this/repo`, then `/plugin install inventive-ui@inventive-ui`.
