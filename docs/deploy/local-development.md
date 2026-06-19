---
title: Local Development
summary: Set up AgentForge for local development
---

Run AgentForge locally with zero external dependencies.

## Prerequisites

- Node.js 20+
- pnpm 9+

## Start Dev Server

```sh
pnpm install
pnpm dev
```

This starts:

- **API server** at `http://localhost:3100`
- **UI** served by the API server in dev middleware mode (same origin)

No Docker or external database required. AgentForge uses embedded PostgreSQL automatically.

## One-Command Bootstrap

For a first-time install:

```sh
pnpm agentforge run
```

This does:

1. Auto-onboards if config is missing
2. Runs `agentforge doctor` with repair enabled
3. Starts the server when checks pass

## Bind Presets In Dev

Default `pnpm dev` stays in `local_trusted` with loopback-only binding.

To open AgentForge to a private network with login enabled:

```sh
pnpm dev --bind lan
```

For Tailscale-only binding on a detected tailnet address:

```sh
pnpm dev --bind tailnet
```

Legacy aliases still work and map to the older broad private-network behavior:

```sh
pnpm dev --tailscale-auth
pnpm dev --authenticated-private
```

Allow additional private hostnames:

```sh
pnpm agentforge allowed-hostname dotta-macbook-pro
```

For full setup and troubleshooting, see [Tailscale Private Access](/deploy/tailscale-private-access).

## Health Checks

```sh
curl http://localhost:3100/api/health
# -> {"status":"ok"}

curl http://localhost:3100/api/companies
# -> []
```

## Reset Dev Data

To wipe local data and start fresh:

```sh
rm -rf ~/.agentforge/instances/default/db
pnpm dev
```

## Data Locations

| Data | Path |
|------|------|
| Config | `~/.agentforge/instances/default/config.json` |
| Database | `~/.agentforge/instances/default/db` |
| Storage | `~/.agentforge/instances/default/data/storage` |
| Secrets key | `~/.agentforge/instances/default/secrets/master.key` |
| Logs | `~/.agentforge/instances/default/logs` |

Override with environment variables:

```sh
AGENTFORGE_HOME=/custom/path AGENTFORGE_INSTANCE_ID=dev pnpm agentforge run
```
