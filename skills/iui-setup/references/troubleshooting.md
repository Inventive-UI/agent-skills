# Troubleshooting

Start with `iui doctor` (or `iui -C <app> doctor`). It prints each check with its result, and a hint with the fix for every failed one. It exits with code 1 only when a check failed; warnings do not change the exit code. `iui doctor --fix` applies the safe repairs, and `iui doctor --config-only` checks the config files with no sign-in or network.

The tables below cover errors that come from outside doctor. The messages are those of the CLI; when the installed CLI words one differently, go by its code and its own hint. Failures in CI and on hosting providers are covered by the `iui-deploy` skill.

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Success |
| `1` | Error; `iui doctor` found a failed check; `iui update --check` found updates |
| `2` | Usage error: unknown command or option, missing argument, `--json` on a command that does not support it |
| `3` | Sign-in needed: not signed in, session ended, or a command that needs a user was run with only a deploy token |
| `4` | The CLI is too old for the service: `npm install -g inventive-ui@latest` |
| `130` | Cancelled |

## Install and registry

| Message or symptom | Fix |
|---|---|
| npm `E401` / `401 Unauthorized` from `api.inventiveui.com/registry/npm` on a developer machine | `iui login`, then `iui setup` |
| `404` for `@inventive-ui/*` from the public npm registry | The project `.npmrc` lacks the registry line for the scope: `iui setup` writes it |
| `npm install` fails inside one app of a monorepo | Installs run at the workspace root: `iui setup` from the root |
| Several lockfiles in the project | Keep one package manager; set `"packageManager"` in the root `package.json` |
| `Not an Inventive UI project` | New project: `iui init`. Otherwise `cd` or `-C` into an app that has `.iui/` |
| `This project is already initialized.` | Do not run `iui init` again; use `iui setup` and `iui doctor` |
| Another `iui` command is changing the same project | Wait for the other run to finish |
| A version was released after the update window ended (`REGISTRY_UPDATE_WINDOW_EXPIRED`) | The installed versions keep working. An Admin renews with `iui license renew` to get newer ones |
| `REGISTRY_PACKAGE_FORBIDDEN` | The deploy token does not cover that package or add-on: an Admin creates one that does (see `iui-deploy`) |
| An add-on package is refused (`REGISTRY_ADDON_REQUIRED`, `ADDON_REQUIRED`) | `iui license addon` shows what the license has; an Admin buys the add-on with `iui license addon buy <addon>` |
| An asset package id is unknown | Use an id from `iui assets list` |

Do not work around an install error with `--legacy-peer-deps` or `--force`: fix the version the error names.

## Sign-in, session and devices (exit code 3)

| Message or code | Fix |
|---|---|
| Not signed in (`AUTH_REQUIRED`) | `iui login` |
| The command needs a signed-in user, and only `IUI_DEPLOY_TOKEN` is set (`USER_SESSION_REQUIRED`) | Run it on a developer machine after `iui login` |
| The session expired, or the device was signed out | `iui login` |
| The login was denied, or its code expired | `iui login`, and approve it in the browser in time |
| The seat is signed in on the maximum number of devices (`DEVICE_LIMIT_REACHED`) | `iui devices` lists them; `iui devices revoke <device-id>` signs one out |

## License and seats

Access follows the email: the user's verified GitHub email must match the purchase email or a seat's email.

| Message or code | Fix |
|---|---|
| The approval page says there is no seat for the email | Verify that email on the GitHub account, or an Admin runs `iui team add <email>`; then `iui login` |
| `REGISTRY_LICENSE_REQUIRED` | No active seat: an Admin adds the email, then `iui login` |
| `LICENSE_NOT_FOUND`, or the license is not active | `iui login --force` and choose the right license; check `iui license` |
| `LICENSE_ADMIN_REQUIRED` | Only an Admin can run this command: ask the Admin |
| `TEAM_PLAN_REQUIRED` | Seats are managed on a Team license only |
| `SEAT_LIMIT_REACHED` | An Admin buys seats with `iui team seats buy <count>`, or frees one with `iui team remove <email>` |
| `SEAT_ADMIN_PROTECTED` | Hand the Admin role over first: `iui license transfer <email>` |
| `ADMIN_TRANSFER_PENDING` | `iui license transfer --cancel` first |
| The user holds several licenses | The device uses the one chosen at sign-in; switch with `iui login --force` |

## Other

| Symptom | Fix |
|---|---|
| `RATE_LIMITED`, or "Too many requests" | Wait, then run the command again |
| Network errors | Check the connection, VPN or proxy, then run the command again |
| The CLI cannot ask a question (no terminal, or CI) | Pass the arguments and `-y` |
| Styles are missing in the browser | The `iui-styling` skill, "When a class has no effect" |
