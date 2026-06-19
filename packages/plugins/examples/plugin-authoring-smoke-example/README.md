# Plugin Authoring Smoke Example

A AgentForge plugin

## Development

```bash
pnpm install
pnpm dev            # watch builds
pnpm dev:ui         # local dev server with hot-reload events
pnpm test
```

## Install Into AgentForge

```bash
pnpm agentforge plugin install ./
```

## Build Options

- `pnpm build` uses esbuild presets from `@agentforge/plugin-sdk/bundlers`.
- `pnpm build:rollup` uses rollup presets from the same SDK.
