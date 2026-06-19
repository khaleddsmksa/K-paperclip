---
title: Quickstart
summary: Get AgentForge running in minutes
---

Get AgentForge running locally in under 5 minutes.

## Quick Start (Recommended)

```sh
npx agentforge onboard --yes
```

This walks you through setup, configures your environment, and gets AgentForge running.

If you already have a AgentForge install, rerunning `onboard` keeps your current config and data paths intact. Use `agentforge configure` if you want to edit settings.

To start AgentForge again later:

```sh
npx agentforge run
```

> **Note:** If you used `npx` for setup, always use `npx agentforge` to run commands. The `pnpm agentforge` form only works inside a cloned copy of the AgentForge repository (see Local Development below).

## Local Development

For contributors working on AgentForge itself. Prerequisites: Node.js 20+ and pnpm 9+.

Clone the repository, then:

```sh
pnpm install
pnpm dev
```

This starts the API server and UI at [http://localhost:3100](http://localhost:3100).

No external database required — AgentForge uses an embedded PostgreSQL instance by default.

When working from the cloned repo, you can also use:

```sh
pnpm agentforge run
```

This auto-onboards if config is missing, runs health checks with auto-repair, and starts the server.

## What's Next

Once AgentForge is running:

1. Create your first company in the web UI
2. Define a company goal
3. Create a CEO agent and configure its adapter
4. Build out the org chart with more agents
5. Set budgets and assign initial tasks
6. Hit go — agents start their heartbeats and the company runs

<Card title="Core Concepts" href="/start/core-concepts">
  Learn the key concepts behind AgentForge
</Card>
