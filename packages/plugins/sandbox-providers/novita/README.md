# `@agentforge/plugin-novita-sandbox`

Published Novita Agent Sandbox provider plugin for AgentForge.

This package lives in the AgentForge monorepo, but it is intentionally excluded from the root `pnpm` workspace and shaped to publish and install like a standalone npm package. That means operators can install it from the Plugins page by package name, and the host will fetch its transitive dependencies at install time without adding lockfile churn to the AgentForge repo.

## Install

From a AgentForge instance, install:

```text
@agentforge/plugin-novita-sandbox
```

The host plugin installer runs `npm install` into the managed plugin directory, so package dependencies such as `novita-sandbox` are pulled in during installation.

## Configuration

Configure Novita from `Company Settings -> Environments`, not from the plugin's instance settings page.

- Put the Novita API key on the sandbox environment itself.
- When you save an environment, AgentForge stores pasted API keys as company secrets.
- `NOVITA_API_KEY` remains an optional host-level fallback when an environment omits the key.

## Local development

```bash
cd packages/plugins/sandbox-providers/novita
pnpm install --ignore-workspace --no-lockfile
pnpm build
pnpm test
pnpm typecheck
```

These commands assume the repo root has already been installed once so the local `@agentforge/plugin-sdk` workspace package is available to the compiler during development.

## Package layout

- `src/manifest.ts` declares the sandbox-provider driver metadata
- `src/plugin.ts` implements the environment lifecycle hooks
- `src/worker.ts` boots the plugin under the host worker runtime
- `agentforgePlugin.manifest` and `agentforgePlugin.worker` point the host at the built plugin entrypoints in `dist/`
