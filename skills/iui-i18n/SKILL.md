---
name: iui-i18n
description: "Translates Inventive UI apps with @inventive-ui/i18n, the paid Localization add-on, by reading the usage docs that ship inside the installed package: setup, how text is collected from JSX, catalogs, the provider, locale switching, locale URLs and the iui i18n commands. Use when adding a language, translating a screen, running iui i18n, or when code imports from @inventive-ui/i18n. Right-to-left layout alone needs no add-on."
license: MIT
compatibility: "React projects that use @inventive-ui/framework with Vite or Webpack, with a license that includes the Localization add-on. Version-matched docs need an i18n version that ships dist/docs; older versions are read from their TypeScript types."
metadata:
  author: Inventive UI
  summary: "Translations with @inventive-ui/i18n (paid add-on): text, catalogs, locales, iui i18n commands"
  version: "0.4.4"
---

# Inventive UI localization

`@inventive-ui/i18n` is the Localization add-on. The add-on's id in the CLI is `localization`; the package is `@inventive-ui/i18n`; its commands are `iui i18n …`.

## Does the task need the add-on?

| Task | Needs the add-on |
|---|---|
| Right-to-left layout, mirrored spacing, reading the direction | **No.** This is part of the framework. Read the framework's docs (see the `iui-config` and `iui-styling` skills). |
| Replacing the built-in text of a component or chart | **No.** Read that component's page. |
| Translating the app's own text, catalogs per language, switching language at runtime, locale-aware formatting, locale in the URL | **Yes.** |

## Is the package installed?

Check `node_modules/@inventive-ui/i18n/package.json`.

| State | Do this |
|---|---|
| Installed | Continue below. |
| Not installed, license has the add-on | In the project: `iui install localization`, then `iui i18n init`. |
| License does not have the add-on | Tell the user. An Admin buys it with `iui license addon buy localization`; `iui license addon` shows what the license has. |

## Where the facts are

Every lookup reads the installed package, so the answer matches the project's version. Use the `iui mcp` tools when your client has them, otherwise the same lookups as commands (iui CLI 0.0.52 or later).

| Need | `iui mcp` tool | Command |
|---|---|---|
| The installed versions, and whether i18n is installed | `get_project_setup` | `iui docs` |
| The overview, the entry points and the pages of this version | `get_doc` with `package: "i18n"` | `iui docs show i18n` |
| One page: setup, messages, locales or commands | `get_doc` with its `file` | `iui docs show i18n <page>` |
| A word, in any page | `search_docs` | `iui docs search <words> -p i18n` |

A long page comes in parts: the answer ends with the names of the sections it left out. Ask for the sections the task needs (`sections`, or `--sections "<name>" "<name>"`); do not read pages or sections the task does not need.

With an older CLI and no tools, the same content is in files under `node_modules/@inventive-ui/i18n/` (in a monorepo the package can be hoisted: resolve it from the app's folder upward, as Node does): `package.json` for the version and the peer ranges it needs, `dist/docs/index.json` for the pages, `dist/docs/README.md` for the overview, and `dist/docs/<page>.md` for a page.

## How to work

1. **Check the installed version** of `@inventive-ui/i18n`. The framework version is independent: check it when the task touches the theme or the bundler config.
2. **Read the overview**, then the page for the task.
3. **Follow the page for how text is written.** Do not bring patterns from other translation libraries: how this package collects text is specific to it and to its version.
4. **Use the commands the docs list.** `iui i18n --help` and `iui i18n <command> --help` print the options of the installed version.

## Commands that cost money or delete data

- **Machine translation spends translation credits.** Before running a command that translates, tell the user it spends credits and wait for their yes. `iui license addon credits` shows the balance; an Admin buys more with `iui license addon credits buy`.
- **Never run a command that deletes data** unless the user asked for exactly that: `iui i18n data delete` deletes the translations stored for the license on the server (Admin only), and `--clean` removes text that is no longer in the code from the catalogs.
- A build never uses the network and never spends credits.
- In CI, translating needs a deploy token an Admin creates with `--addons localization --translate`. Creating it is theirs, and so is the decision to let a build spend credits (see the `iui-deploy` skill).

## When the docs are missing

| Situation | Do this |
|---|---|
| Installed, but no `dist/docs` | This version was published before the docs shipped in the package. Read the TypeScript types in the package's `dist` folder (`.d.ts` files) and `iui i18n --help`, and tell the user that version-matched docs are not available for this version. |
| A file named in the index is missing | Treat the install as incomplete: suggest `iui setup`, and use the types meanwhile. |

**Never apply docs of another version without saying so.** The website describes the newest release. An update is the user's decision: suggest `iui update`, never run it on your own.

## Rules that hold in every version

- Translations live in the catalog files, never in the source code. Do not build a language switch from conditions.
- Do not edit generated files by hand; the docs name them.
- Commit the catalog files, so every build and every teammate has the same translations.
- Next.js and other frameworks that render on the server are not supported yet.

## Before you finish

- Every import, hook, component and command you used is in the installed version's docs.
- No translated text was written into the source code.
- The user approved every command that spends credits.
- You told the user if any fact came from types or from docs of a different version.
