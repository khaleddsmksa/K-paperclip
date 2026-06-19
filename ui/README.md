# @agentforge/ui

Published static assets for the AgentForge board UI.

## What gets published

The npm package contains the production build under `dist/`. It does not ship the UI source tree or workspace-only dependencies.

## Storybook

Storybook config, stories, and fixtures live under `ui/storybook/`.

```sh
pnpm --filter @agentforge/ui storybook
pnpm --filter @agentforge/ui build-storybook
```

## Typical use

Install the package, then serve or copy the built files from `node_modules/@agentforge/ui/dist`.
