# @agentforge/create-agentforge-plugin

Scaffolding tool for creating new AgentForge plugins.

```bash
npx @agentforge/create-agentforge-plugin my-plugin
```

Or with options:

```bash
npx @agentforge/create-agentforge-plugin @acme/my-plugin \
  --template connector \
  --category connector \
  --display-name "Acme Connector" \
  --description "Syncs Acme data into AgentForge" \
  --author "Acme Inc"
```

Supported templates: `default`, `connector`, `workspace`  
Supported categories: `connector`, `workspace`, `automation`, `ui`

Generates:
- typed manifest + worker entrypoint
- example UI widget using the supported `@agentforge/plugin-sdk/ui` hooks
- test file using `@agentforge/plugin-sdk/testing`
- `esbuild` and `rollup` config files using SDK bundler presets
- dev server script for hot-reload (`agentforge-plugin-dev-server`)

The scaffold starts with plain React elements so the generated plugin stays minimal. For AgentForge-native controls, import shared host components such as `MarkdownEditor`, `FileTree`, `AssigneePicker`, and `ProjectPicker` from `@agentforge/plugin-sdk/ui`.

Inside this repo, the generated package uses `@agentforge/plugin-sdk` via `workspace:*`.

Outside this repo, the scaffold snapshots `@agentforge/plugin-sdk` from your local AgentForge checkout into a `.agentforge-sdk/` tarball and points the generated package at that local file by default. You can override the SDK source explicitly:

```bash
node packages/plugins/create-agentforge-plugin/dist/bin.js @acme/my-plugin \
  --output /absolute/path/to/plugins \
  --sdk-path /absolute/path/to/agentforge/packages/plugins/sdk
```

That gives you an outside-repo local development path before the SDK is published to npm.

## Workflow after scaffolding

```bash
cd my-plugin
pnpm install
pnpm dev       # watch worker + manifest + ui bundles
pnpm dev:ui    # local UI preview server with hot-reload events
pnpm test
```
