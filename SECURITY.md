# Security

## Reporting a problem

Report a security problem privately, through this repository's **Security** tab → **Report a vulnerability**. Do not open a public issue for it.

Please include what you found, where (file and line, or the command), and how to reproduce it.

## What this repository holds

Only instructions for AI coding agents: Markdown files and the scripts that check them. It holds no product code, no credentials and no customer data. The Inventive UI packages are published separately, on a private registry.

## Tokens

A registry or deploy token never belongs in this repository, in an issue or in a pull request. If you posted one by mistake, revoke it right away:

- a deploy token: `iui deploy-token revoke <token-id>`
- a personal sign-in: `iui logout` on that device, or `iui devices revoke <device-id>`
