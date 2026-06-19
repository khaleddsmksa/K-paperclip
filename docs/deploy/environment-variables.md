---
title: Environment Variables
summary: Full environment variable reference
---

All environment variables that AgentForge uses for server configuration.

## Server Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3100` | Server port |
| `AGENTFORGE_BIND` | `loopback` | Reachability preset: `loopback`, `lan`, `tailnet`, or `custom` |
| `AGENTFORGE_BIND_HOST` | (unset) | Required when `AGENTFORGE_BIND=custom` |
| `HOST` | `127.0.0.1` | Legacy host override; prefer `AGENTFORGE_BIND` for new setups |
| `DATABASE_URL` | (embedded) | PostgreSQL connection string |
| `AGENTFORGE_HOME` | `~/.agentforge` | Base directory for all AgentForge data |
| `AGENTFORGE_INSTANCE_ID` | `default` | Instance identifier (for multiple local instances) |
| `AGENTFORGE_DEPLOYMENT_MODE` | `local_trusted` | Runtime mode override |
| `AGENTFORGE_DEPLOYMENT_EXPOSURE` | `private` | Exposure policy when deployment mode is `authenticated` |
| `AGENTFORGE_API_URL` | (auto-derived) | AgentForge API base URL. When set externally (e.g., via Kubernetes ConfigMap, load balancer, or reverse proxy), the server preserves the value instead of deriving it from the listen host and port. Useful for deployments where the public-facing URL differs from the local bind address. |

## Secrets

| Variable | Default | Description |
|----------|---------|-------------|
| `AGENTFORGE_SECRETS_MASTER_KEY` | (from file) | 32-byte encryption key (base64/hex/raw) |
| `AGENTFORGE_SECRETS_MASTER_KEY_FILE` | `~/.agentforge/.../secrets/master.key` | Path to key file |
| `AGENTFORGE_SECRETS_STRICT_MODE` | `false` | Require secret refs for sensitive env vars |

## Agent Runtime (Injected into agent processes)

These are set automatically by the server when invoking agents:

| Variable | Description |
|----------|-------------|
| `AGENTFORGE_AGENT_ID` | Agent's unique ID |
| `AGENTFORGE_COMPANY_ID` | Company ID |
| `AGENTFORGE_API_URL` | AgentForge API base URL (inherits the server-level value; see Server Configuration above) |
| `AGENTFORGE_API_KEY` | Short-lived JWT for API auth |
| `AGENTFORGE_RUN_ID` | Current heartbeat run ID |
| `AGENTFORGE_TASK_ID` | Issue that triggered this wake |
| `AGENTFORGE_WAKE_REASON` | Wake trigger reason |
| `AGENTFORGE_WAKE_COMMENT_ID` | Comment that triggered this wake |
| `AGENTFORGE_APPROVAL_ID` | Resolved approval ID |
| `AGENTFORGE_APPROVAL_STATUS` | Approval decision |
| `AGENTFORGE_LINKED_ISSUE_IDS` | Comma-separated linked issue IDs |

## LLM Provider Keys (for adapters)

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Anthropic API key (for Claude Local adapter) |
| `OPENAI_API_KEY` | OpenAI API key (for Codex Local adapter) |
