---
title: Setup Commands
summary: Onboard, run, doctor, and configure
---

Instance setup and diagnostics commands.

## `agentforge run`

One-command bootstrap and start:

```sh
pnpm agentforge run
```

Does:

1. Auto-onboards if config is missing
2. Runs `agentforge doctor` with repair enabled
3. Starts the server when checks pass

Choose a specific instance:

```sh
pnpm agentforge run --instance dev
```

## `agentforge onboard`

Interactive first-time setup:

```sh
pnpm agentforge onboard
```

If AgentForge is already configured, rerunning `onboard` keeps the existing config in place. Use `agentforge configure` to change settings on an existing install.

First prompt:

1. `Quickstart` (recommended): local defaults (embedded database, no LLM provider, local disk storage, default secrets)
2. `Advanced setup`: full interactive configuration

Start immediately after onboarding:

```sh
pnpm agentforge onboard --run
```

Non-interactive defaults + immediate start (opens browser on server listen):

```sh
pnpm agentforge onboard --yes
```

On an existing install, `--yes` now preserves the current config and just starts AgentForge with that setup.

## `agentforge doctor`

Health checks with optional auto-repair:

```sh
pnpm agentforge doctor
pnpm agentforge doctor --repair
```

Validates:

- Server configuration
- Database connectivity
- Secrets adapter configuration, including AWS Secrets Manager non-secret env
  config when selected
- Storage configuration
- Missing key files

## `agentforge configure`

Update configuration sections:

```sh
pnpm agentforge configure --section server
pnpm agentforge configure --section secrets
pnpm agentforge configure --section storage
```

`--section secrets` updates the deployment-level provider used as the fallback
for secrets that do not target a specific company vault. Per-company provider
vaults (named instances, default vault selection, multiple vaults per provider,
coming-soon GCP/Vault) live in the board UI under
`Company Settings → Secrets → Provider vaults` and the
`/api/companies/{companyId}/secret-provider-configs` API.

## `agentforge env`

Show resolved environment configuration:

```sh
pnpm agentforge env
```

This now includes bind-oriented deployment settings such as `AGENTFORGE_BIND` and `AGENTFORGE_BIND_HOST` when configured.

## `agentforge allowed-hostname`

Allow a private hostname for authenticated/private mode:

```sh
pnpm agentforge allowed-hostname my-tailscale-host
```

## Local Storage Paths

| Data | Default Path |
|------|-------------|
| Config | `~/.agentforge/instances/default/config.json` |
| Database | `~/.agentforge/instances/default/db` |
| Logs | `~/.agentforge/instances/default/logs` |
| Storage | `~/.agentforge/instances/default/data/storage` |
| Secrets key | `~/.agentforge/instances/default/secrets/master.key` |

Override with:

```sh
AGENTFORGE_HOME=/custom/home AGENTFORGE_INSTANCE_ID=dev pnpm agentforge run
```

Or pass `--data-dir` directly on any command:

```sh
pnpm agentforge run --data-dir ./tmp/agentforge-dev
pnpm agentforge doctor --data-dir ./tmp/agentforge-dev
```
