# CLI Reference

AgentForge CLI now supports both:

- instance setup/diagnostics (`onboard`, `doctor`, `configure`, `env`, `allowed-hostname`, `env-lab`)
- control-plane client operations (issues, approvals, agents, activity, dashboard)

## Base Usage

Use repo script in development:

```sh
pnpm agentforge --help
```

First-time local bootstrap + run:

```sh
pnpm agentforge run
```

Choose local instance:

```sh
pnpm agentforge run --instance dev
```

## Deployment Modes

Mode taxonomy and design intent are documented in `doc/DEPLOYMENT-MODES.md`.

Current CLI behavior:

- `agentforge onboard` and `agentforge configure --section server` set deployment mode in config
- server onboarding/configure ask for reachability intent and write `server.bind`
- `agentforge run --bind <loopback|lan|tailnet>` passes a quickstart bind preset into first-run onboarding when config is missing
- runtime can override mode with `AGENTFORGE_DEPLOYMENT_MODE`
- `agentforge run` and `agentforge doctor` still do not expose a direct low-level `--mode` flag

Canonical behavior is documented in `doc/DEPLOYMENT-MODES.md`.

Allow an authenticated/private hostname (for example custom Tailscale DNS):

```sh
pnpm agentforge allowed-hostname dotta-macbook-pro
```

Bring up the default local SSH fixture for environment testing:

```sh
pnpm agentforge env-lab up
pnpm agentforge env-lab doctor
pnpm agentforge env-lab status --json
pnpm agentforge env-lab down
```

All client commands support:

- `--data-dir <path>`
- `--api-base <url>`
- `--api-key <token>`
- `--context <path>`
- `--profile <name>`
- `--json`

Company-scoped commands also support `--company-id <id>`.

API base resolution order:

1. `--api-base <url>`
2. `AGENTFORGE_API_URL`
3. selected context profile `apiBase`
4. local AgentForge config server port
5. `http://localhost:3100`

Connection failures include the attempted URL and a `GET /api/health` check hint.

## Connect Wizard

```sh
pnpm agentforge connect
```

`connect` confirms the resolved API base, verifies `GET /api/health`, authenticates board access when needed, and saves a persona-aware profile:

- `persona=board` for board operator profiles
- `persona=agent` with `agentId` and `agentName` for agent profiles

Profiles store token env-var names, not plaintext tokens. The wizard prints shell exports for the newly created token.

Use `--data-dir` on any CLI command to isolate all default local state (config/context/db/logs/storage/secrets) away from `~/.agentforge`:

```sh
pnpm agentforge run --data-dir ./tmp/agentforge-dev
pnpm agentforge issue list --data-dir ./tmp/agentforge-dev
```

## Context Profiles

Store local defaults in `~/.agentforge/context.json`:

```sh
pnpm agentforge context set --api-base http://localhost:3100 --company-id <company-id>
pnpm agentforge context set --persona agent --agent-id <agent-id> --api-key-env-var-name AGENTFORGE_API_KEY
pnpm agentforge context show
pnpm agentforge context list
pnpm agentforge context use default
```

To avoid storing secrets in context, set `apiKeyEnvVarName` and keep the key in env:

```sh
pnpm agentforge context set --api-key-env-var-name AGENTFORGE_API_KEY
export AGENTFORGE_API_KEY=...
```

## Company Commands

```sh
pnpm agentforge company list
pnpm agentforge company get <company-id>
pnpm agentforge company current [--company-id <company-id>]
pnpm agentforge company stats
pnpm agentforge company create --payload-json '{...}'
pnpm agentforge company update <company-id> --payload-json '{...}'
pnpm agentforge company branding:update <company-id> --payload-json '{...}'
pnpm agentforge company archive <company-id>
pnpm agentforge company export <company-id> --out ./company --include company,agents,projects,issues,skills
pnpm agentforge company export:preview <company-id> --payload-json '{...}'
pnpm agentforge company export:api <company-id> --payload-json '{...}'
pnpm agentforge company import ./company --target new --new-company-name "Imported Company"
pnpm agentforge company import:preview <company-id> --payload-json '{...}'
pnpm agentforge company import:apply <company-id> --payload-json '{...}'
pnpm agentforge company delete <company-id-or-prefix> --yes --confirm <same-id-or-prefix>
```

Examples:

```sh
pnpm agentforge company delete PAP --yes --confirm PAP
pnpm agentforge company delete 5cbe79ee-acb3-4597-896e-7662742593cd --yes --confirm 5cbe79ee-acb3-4597-896e-7662742593cd
```

Notes:

- With agent authentication, `company list` and `company current` are
  agent-safe company selectors. `company list` first tries the board-wide list;
  if that is forbidden, it uses `--company-id`, `AGENTFORGE_COMPANY_ID`, context,
  or `/api/agents/me` and then reads only that scoped company.
- `company create` requires board/instance-admin authentication because it is
  an instance-wide setup command.
- Deletion is server-gated by `AGENTFORGE_ENABLE_COMPANY_DELETION`.
- With agent authentication, company deletion is company-scoped. Use the current company ID/prefix (for example via `--company-id` or `AGENTFORGE_COMPANY_ID`), not another company.

## Issue Commands

```sh
pnpm agentforge issue list --company-id <company-id> [--status todo,in_progress] [--assignee-agent-id <agent-id>] [--match text]
pnpm agentforge issue get <issue-id-or-identifier>
pnpm agentforge issue create --company-id <company-id> --title "..." [--description "..."] [--status todo] [--priority high]
pnpm agentforge issue update <issue-id> [--status in_progress] [--comment "..."]
pnpm agentforge issue delete <issue-id> --yes
pnpm agentforge issue comment <issue-id> --body "..." [--reopen]
pnpm agentforge issue comments <issue-id> [--limit 50]
pnpm agentforge issue comment:get <issue-id> <comment-id>
pnpm agentforge issue comment:delete <issue-id> <comment-id>
pnpm agentforge issue runs <issue-id-or-identifier>
pnpm agentforge issue live-runs <issue-id-or-identifier>
pnpm agentforge issue active-run <issue-id-or-identifier>
pnpm agentforge issue heartbeat-context <issue-id>
pnpm agentforge issue checkout <issue-id> --agent-id <agent-id> [--expected-statuses todo,backlog,blocked]
pnpm agentforge issue release <issue-id>
pnpm agentforge issue force-release <issue-id>
```

Issue subresources are exposed as AgentForge API wrappers. Commands that map to broad server schemas accept JSON payloads and validate them with shared schemas before sending.

```sh
pnpm agentforge issue child:create <issue-id> --payload-json '{"title":"Child task"}'
pnpm agentforge issue approvals <issue-id>
pnpm agentforge issue approval:link <issue-id> <approval-id>
pnpm agentforge issue approval:unlink <issue-id> <approval-id>
pnpm agentforge issue read <issue-id>
pnpm agentforge issue unread <issue-id>
pnpm agentforge issue archive <issue-id>
pnpm agentforge issue unarchive <issue-id>
pnpm agentforge issue recovery-actions <issue-id>
pnpm agentforge issue recovery:resolve <issue-id> --outcome restored --source-issue-status todo
```

```sh
pnpm agentforge issue documents <issue-id> [--include-system]
pnpm agentforge issue document:get <issue-id> <key>
pnpm agentforge issue document:put <issue-id> <key> --body-file ./plan.md [--title Plan]
pnpm agentforge issue document:lock <issue-id> <key>
pnpm agentforge issue document:unlock <issue-id> <key>
pnpm agentforge issue document:revisions <issue-id> <key>
pnpm agentforge issue document:restore <issue-id> <key> <revision-id>
pnpm agentforge issue document:delete <issue-id> <key>
```

```sh
pnpm agentforge issue work-products <issue-id>
pnpm agentforge issue work-product:create <issue-id> --payload-json '{"type":"pull_request","provider":"github","title":"PR"}'
pnpm agentforge issue work-product:update <work-product-id> --payload-json '{"status":"archived"}'
pnpm agentforge issue work-product:delete <work-product-id>
pnpm agentforge issue interactions <issue-id>
pnpm agentforge issue interaction:create <issue-id> --payload-json '{"kind":"request_confirmation","payload":{"version":1,"prompt":"Continue?"}}'
pnpm agentforge issue interaction:accept <issue-id> <interaction-id> [--selected-client-keys key1,key2]
pnpm agentforge issue interaction:reject <issue-id> <interaction-id> [--reason "..."]
pnpm agentforge issue interaction:respond <issue-id> <interaction-id> --answers-json '[{"questionId":"q1","optionIds":["yes"]}]'
pnpm agentforge issue interaction:cancel <issue-id> <interaction-id> [--reason "..."]
```

```sh
pnpm agentforge issue tree-state <issue-id>
pnpm agentforge issue tree-preview <issue-id> --payload-json '{"mode":"pause"}'
pnpm agentforge issue tree-holds <issue-id> [--status active] [--include-members]
pnpm agentforge issue tree-hold:create <issue-id> --payload-json '{"mode":"pause","reason":"review"}'
pnpm agentforge issue tree-hold:get <issue-id> <hold-id>
pnpm agentforge issue tree-hold:release <issue-id> <hold-id> [--payload-json '{"reason":"done"}']
pnpm agentforge issue attachments <issue-id>
pnpm agentforge issue attachment:upload <issue-id> --company-id <company-id> --file ./artifact.txt
pnpm agentforge issue attachment:download <attachment-id> [--out ./artifact.txt]
pnpm agentforge issue attachment:delete <attachment-id>
pnpm agentforge issue label:list --company-id <company-id>
pnpm agentforge issue label:create --company-id <company-id> --name bug --color '#ff0000'
pnpm agentforge issue label:delete <label-id>
pnpm agentforge issue feedback:votes <issue-id>
pnpm agentforge issue feedback:vote <issue-id> --payload-json '{"targetType":"issue_comment","targetId":"...","vote":"up"}'
```

## Project Commands

```sh
pnpm agentforge project list --company-id <company-id>
pnpm agentforge project get <project-id-or-shortname> [--company-id <company-id>]
pnpm agentforge project create --company-id <company-id> --name "Launch Site" [--goal-ids <id1,id2>] [--lead-agent-id <id>]
pnpm agentforge project update <project-id-or-shortname> [--status in_progress] [--company-id <company-id>]
pnpm agentforge project delete <project-id-or-shortname> --yes [--company-id <company-id>]
```

Advanced project fields accept JSON:

```sh
pnpm agentforge project create --company-id <company-id> --name "Ops" --env-json '{"OPENAI_API_KEY":{"kind":"secret","secretName":"openai-api-key"}}'
pnpm agentforge project update <project-id> --execution-workspace-policy-json '{"enabled":true,"defaultMode":"shared_workspace"}'
```

## Goal Commands

```sh
pnpm agentforge goal list --company-id <company-id>
pnpm agentforge goal get <goal-id>
pnpm agentforge goal create --company-id <company-id> --title "Grow revenue" [--level company] [--status active]
pnpm agentforge goal update <goal-id> [--title "..."] [--status achieved]
pnpm agentforge goal delete <goal-id> --yes
```

## Agent Commands

```sh
pnpm agentforge agent list --company-id <company-id>
pnpm agentforge agent get <agent-id>
pnpm agentforge agent create --company-id <company-id> --payload-json '{"name":"Builder","adapterType":"codex_local"}'
pnpm agentforge agent hire --company-id <company-id> --payload-json '{...}'
pnpm agentforge agent update <agent-id> --payload-json '{"title":"Senior Builder"}'
pnpm agentforge agent delete <agent-id> --yes
pnpm agentforge agent me
pnpm agentforge agent inbox
pnpm agentforge agent inbox-mine --user-id <board-user-id>
pnpm agentforge agent wake <agent-id-or-shortname> [--company-id <company-id>] [--reason "..."] [--payload '{"issueId":"..."}']
pnpm agentforge agent pause <agent-id>
pnpm agentforge agent resume <agent-id>
pnpm agentforge agent approve <agent-id>
pnpm agentforge agent terminate <agent-id>
pnpm agentforge agent heartbeat:invoke <agent-id>
pnpm agentforge agent claude-login <agent-id>
pnpm agentforge agent local-cli <agent-id-or-shortname> --company-id <company-id>
```

Agent configuration and runtime endpoints:

```sh
pnpm agentforge agent permissions:update <agent-id> --payload-json '{"canCreateAgents":true,"canAssignTasks":true}'
pnpm agentforge agent configuration <agent-id>
pnpm agentforge agent config-revisions <agent-id>
pnpm agentforge agent config-revision:get <agent-id> <revision-id>
pnpm agentforge agent config-revision:rollback <agent-id> <revision-id>
pnpm agentforge agent runtime-state <agent-id>
pnpm agentforge agent runtime-state:reset-session <agent-id> [--task-key <key>]
pnpm agentforge agent task-sessions <agent-id>
pnpm agentforge agent skills <agent-id>
pnpm agentforge agent skills:sync <agent-id> --desired-skills agentforge,github
pnpm agentforge agent instructions-path:update <agent-id> --payload-json '{"path":"/path/to/AGENTS.md"}'
pnpm agentforge agent instructions-bundle <agent-id>
pnpm agentforge agent instructions-bundle:update <agent-id> --payload-json '{"mode":"managed"}'
pnpm agentforge agent instructions-file:get <agent-id> --path AGENTS.md
pnpm agentforge agent instructions-file:put <agent-id> --path AGENTS.md --content-file ./AGENTS.md
pnpm agentforge agent instructions-file:delete <agent-id> --path AGENTS.md
```

`agent local-cli` is the quickest way to run local Claude/Codex manually as a AgentForge agent:

- creates a new long-lived agent API key
- installs missing AgentForge skills into `~/.codex/skills` and `~/.claude/skills`
- prints `export ...` lines for `AGENTFORGE_API_URL`, `AGENTFORGE_COMPANY_ID`, `AGENTFORGE_AGENT_ID`, and `AGENTFORGE_API_KEY`

Example for shortname-based local setup:

```sh
pnpm agentforge agent local-cli codexcoder --company-id <company-id>
pnpm agentforge agent local-cli claudecoder --company-id <company-id>
```

## Token Commands

Agent API keys are scoped to one company and one agent. Plaintext tokens are printed once at creation.

```sh
pnpm agentforge token agent create --company-id <company-id> --agent <agent-id-or-name> --name external-worker
pnpm agentforge token agent list --company-id <company-id> --agent <agent-id-or-name>
pnpm agentforge token agent revoke --company-id <company-id> --agent <agent-id-or-name> <key-id>
```

Named board API keys use the board authorization model, support revocation and expiration metadata, and are audited server-side.

```sh
pnpm agentforge token board create --company-id <company-id> --name external-admin
pnpm agentforge token board create --name short-lived --ttl-days 7
pnpm agentforge token board list
pnpm agentforge token board revoke <key-id>
```

## Run Commands

`agentforge run` without a subcommand still bootstraps and starts a local AgentForge instance. The subcommands below inspect and control API heartbeat runs.

```sh
pnpm agentforge run list --company-id <company-id> [--agent-id <agent-id>] [--limit 50]
pnpm agentforge run live --company-id <company-id> [--limit 50] [--min-count 0]
pnpm agentforge run get <run-id>
pnpm agentforge run events <run-id> [--after-seq 0] [--limit 200]
pnpm agentforge run log <run-id> [--offset 0] [--limit-bytes 16384] [--text]
pnpm agentforge run cancel <run-id>
pnpm agentforge run issues <run-id>
pnpm agentforge run workspace-operations <run-id>
pnpm agentforge run workspace-log <operation-id> [--offset 0] [--limit-bytes 16384] [--text]
pnpm agentforge run watchdog-decision <run-id> --decision continue [--reason "..."]
```

## Routine Commands

`agentforge routines disable-all` remains the local maintenance command. The singular `routine` group maps to the REST API.

```sh
pnpm agentforge routine list --company-id <company-id> [--project-id <project-id>]
pnpm agentforge routine create --company-id <company-id> --payload-json '{...}'
pnpm agentforge routine get <routine-id>
pnpm agentforge routine update <routine-id> --payload-json '{...}'
pnpm agentforge routine revisions <routine-id>
pnpm agentforge routine revision:restore <routine-id> <revision-id>
pnpm agentforge routine runs <routine-id> [--limit 50]
pnpm agentforge routine run <routine-id> [--payload-json '{...}']
pnpm agentforge routine trigger:create <routine-id> --payload-json '{...}'
pnpm agentforge routine trigger:update <trigger-id> --payload-json '{...}'
pnpm agentforge routine trigger:delete <trigger-id>
pnpm agentforge routine trigger:rotate-secret <trigger-id>
pnpm agentforge routine trigger:fire <public-id> [--payload-json '{...}']
```

## Prompt Handoff

Prompt handoff creates AgentForge work. It does not create a chat session.

```sh
pnpm agentforge agent-prompt <agent-name-or-id> <agent-api-key> "Prompt here"
pnpm agentforge agent prompt --agent <agent-name-or-id> --api-key-env AGENTFORGE_API_KEY "Prompt here"
pnpm agentforge agent prompt --profile my-agent "Prompt here"
pnpm agentforge board prompt --company-id <company-id> --agent <agent-name-or-id> "Prompt here"
```

By default the command creates a `todo` issue assigned to the target agent and wakes the agent. Use `--issue <issue-id>` to add a comment to existing work, and `--no-wake` to skip the wakeup.

## Skills Commands

`agentforge skills` covers three distinct operations:

1. **Company install** — adds or updates a row in `company_skills` for the
   whole company. This is what `skills install`, `skills import`, `skills create`,
   and `skills scan-projects` do.
2. **Agent attach** — replaces an agent's *desired* company skill set
   (`skills agent sync`/`clear`). This is a desired-state operation on the
   agent's adapter config; it does not change the company library.
3. **Adapter runtime sync** — the adapter reconciles the desired skill set
   with files on disk and reports an `AgentSkillSnapshot` (`skills agent list`).
   `skills agent sync` triggers this automatically after updating desired state.

Required AgentForge runtime skills (heartbeat, etc.) remain server-enforced and
are added on top of whatever the desired set names.

### Catalog (app-shipped skills)

The AgentForge app ships a curated catalog under `@agentforge/skills-catalog`.
Browse and inspect commands never mutate company state; `install` adds a catalog
skill to the company library.

```sh
pnpm agentforge skills browse [--kind bundled|optional] [--category <slug>] [--query <text>]
pnpm agentforge skills search "<text>" [--kind bundled|optional] [--category <slug>]
pnpm agentforge skills inspect <catalog-id-or-key-or-slug>
pnpm agentforge skills install <catalog-id-or-key-or-slug> [--as <slug>] [--force] --company-id <company-id>
```

Catalog semantics:

- **Bundled** skills live in `packages/skills-catalog/catalog/bundled/<category>/<slug>`
  and are recommended defaults for most companies. They use canonical key
  `agentforge/bundled/<category>/<slug>`.
- **Optional** skills live in `packages/skills-catalog/catalog/optional/<category>/<slug>`
  and are role-specific or domain-specific (browser, AWS ops, etc.). Same key
  shape with `optional` in place of `bundled`.
- `skills install` materializes the catalog files into a company-managed skill
  directory and records provenance (`catalogId`, `catalogKey`, `packageVersion`,
  `originHash`, …) so future updates and audit decisions stay consistent.
- `--as <slug>` overrides the company skill slug. `--force` may replace a
  same-key catalog-managed skill but never bypasses hard validation or hard-stop
  audit findings.

Examples:

```sh
pnpm agentforge skills browse --kind bundled --company-id <company-id>
pnpm agentforge skills search "pull request" --kind bundled
pnpm agentforge skills inspect github-pr-workflow
pnpm agentforge skills install github-pr-workflow --company-id <company-id>
pnpm agentforge skills install agentforge:optional:browser:agent-browser --company-id <company-id>
```

External GitHub, skills.sh, local-path, and URL sources still go through
`skills import`; catalog commands are for the app-shipped catalog only.

### Company library

```sh
pnpm agentforge skills list --company-id <company-id>
pnpm agentforge skills show <skill-id-or-key-or-slug> --company-id <company-id>
pnpm agentforge skills file <skill-id-or-key-or-slug> [--path SKILL.md] --company-id <company-id>
pnpm agentforge skills import <source> --company-id <company-id>
pnpm agentforge skills create --name "Review PRs" [--slug review-prs] [--description "..."] [--body-file SKILL.md] --company-id <company-id>
pnpm agentforge skills scan-projects [--project-id <id>...] [--workspace-id <id>...] --company-id <company-id>
pnpm agentforge skills check [skill-id-or-key-or-slug] --company-id <company-id>
pnpm agentforge skills update <skill-id-or-key-or-slug> [--force] --company-id <company-id>
pnpm agentforge skills update --all [--force] --company-id <company-id>
pnpm agentforge skills audit [skill-id-or-key-or-slug] --company-id <company-id>
pnpm agentforge skills reset <skill-id-or-key-or-slug> [--yes] [--force] --company-id <company-id>
pnpm agentforge skills remove <skill-id-or-key-or-slug> --yes --company-id <company-id>
```

`skills import <source>` accepts a skills.sh URL, the equivalent
`<owner>/<repo>/<skill>` shorthand, a GitHub URL, a local path, or an
`npx skills add …` command. See `references/company-skills.md` in the agent
skill bundle for the source-type table.

`skills check`, `skills update`, `skills audit`, and `skills reset` are the
maintenance loop for catalog-installed skills:

- `check` reports whether each skill's installed bytes match its pinned origin
  (`hasUpdate`, `installedHash`, `originHash`, `updateHoldReason`,
  `auditVerdict`).
- `update` installs the pinned update through the existing install-update API.
  `--all` checks every company skill and updates only those with
  `hasUpdate=true`. `--force` discards local-modification or soft-audit holds;
  hard-stop audit findings still block the update.
- `audit` re-scans installed bytes and reports findings without executing
  anything.
- `reset` reinstalls a catalog-managed skill from its pinned origin, discarding
  local edits. Prompts in a TTY; requires `--yes` for non-interactive use.

### Agent attach

```sh
pnpm agentforge skills agent list <agent-id-or-shortname> --company-id <company-id>
pnpm agentforge skills agent sync <agent-id-or-shortname> --skill <skill-id-or-key-or-slug> [--skill <skill-id-or-key-or-slug>...] --company-id <company-id>
pnpm agentforge skills agent clear <agent-id-or-shortname> --yes --company-id <company-id>
```

`skills agent sync` replaces the agent's non-required desired skill set (it is
not additive) and returns the resulting adapter `AgentSkillSnapshot`.
`skills agent clear` sends an empty desired list. Required AgentForge skills are
still enforced by the server in both cases.

### Notes

- Skill references accept company skill `id`, canonical `key`, or unique
  `slug`; catalog references accept catalog `id`, `key`, or unique `slug`.
- `skills file` prints raw file content in human mode so it can be piped.
- `skills create --body-file -` reads the skill markdown body from stdin.
- `skills remove`, `skills reset`, and `skills agent clear` prompt in a TTY and
  require `--yes` in non-interactive use.
- `--json` prints the raw API result for each command.

## Teams Commands

`agentforge teams` works with the app-shipped team catalog in
`@agentforge/teams-catalog`. Browse, search, inspect, and file reads do not
change company state. `preview` runs the company import planner, and `install`
imports the catalog team into an existing company.

```sh
pnpm agentforge teams browse [--kind bundled|optional] [--category <slug>] [--query <text>]
pnpm agentforge teams search "<text>" [--kind bundled|optional] [--category <slug>]
pnpm agentforge teams inspect <catalog-id-or-key-or-slug> [--file TEAM.md]
pnpm agentforge teams preview <catalog-id-or-key-or-slug> --company-id <company-id>
pnpm agentforge teams install <catalog-id-or-key-or-slug> --company-id <company-id>
```

Preview/install options:

- Under agent authentication, use `agentforge company list --json`,
  `agentforge company current --json`, or `AGENTFORGE_COMPANY_ID` to select the
  target company. `company list` falls back to the scoped current company when
  board-wide listing is forbidden. `teams install` creates agents and therefore
  requires board authentication, an `agents:create` grant, or an agent with
  explicit `canCreateAgents` permission.
- `--request-approval-on-forbidden` turns a 403 install denial into a linked
  board approval request instead of a raw failed command; use
  `--approval-issue-id <id>` to attach it to a specific issue. During AgentForge
  task runs with `AGENTFORGE_TASK_ID` set, this fallback is automatic so
  agent-run walkthroughs leave a pending approval path instead of a raw 403.
- `--target-manager-agent-id <id>` or `--target-manager-slug <slug>` reparents
  catalog root agents under an existing manager.
- `--agent <slug>` and `--selected-file <path>` narrow the import.
- `--collision-strategy rename|skip|replace` controls name/key collisions.
- `--allow-external-sources`, `--allow-unpinned-optional-sources`, and
  `--allow-local-path-sources` explicitly opt into higher-trust source policy.
  Local-path sources are development-only and stay blocked unless that flag is
  passed.

## Secrets Commands

```sh
pnpm agentforge secrets list --company-id <company-id>
pnpm agentforge secrets declarations --company-id <company-id> [--include agents,projects] [--kind secret]
pnpm agentforge secrets create --company-id <company-id> --name anthropic-api-key --value-env ANTHROPIC_API_KEY
pnpm agentforge secrets link --company-id <company-id> --name prod-stripe-key --provider aws_secrets_manager --external-ref <provider-ref>
pnpm agentforge secrets doctor --company-id <company-id>
pnpm agentforge secrets provider-configs --company-id <company-id>
pnpm agentforge secrets provider-config:create --company-id <company-id> --payload-json '{...}'
pnpm agentforge secrets provider-config:discovery-preview --company-id <company-id> --payload-json '{...}'
pnpm agentforge secrets provider-config:get <config-id>
pnpm agentforge secrets provider-config:update <config-id> --payload-json '{...}'
pnpm agentforge secrets provider-config:default <config-id>
pnpm agentforge secrets provider-config:health <config-id>
pnpm agentforge secrets provider-config:delete <config-id>
pnpm agentforge secrets remote-import:preview --company-id <company-id> --payload-json '{...}'
pnpm agentforge secrets remote-import --company-id <company-id> --payload-json '{...}'
pnpm agentforge secrets migrate-inline-env --company-id <company-id> [--apply]
```

Secret listing and declarations never print secret values. `create` accepts
`--value-env` so shell history does not capture the value. `link` records
provider-owned references without copying the secret value into AgentForge.
For AWS-backed secrets, `secrets doctor` reports missing non-secret provider
env and the expected AWS SDK runtime credential source; do not store AWS
bootstrap credentials in AgentForge secrets.

Per-company provider vaults (multiple vault instances per provider, default
vault selection, coming-soon GCP/Vault) can be configured from the board UI under
`Company Settings → Secrets → Provider vaults` or through the provider-config CLI
commands above. See the
[secrets deploy guide](../docs/deploy/secrets.md#provider-vaults) and
[API reference](../docs/api/secrets.md#provider-vaults) for the contract.

## Approval Commands

```sh
pnpm agentforge approval list --company-id <company-id> [--status pending]
pnpm agentforge approval get <approval-id>
pnpm agentforge approval create --company-id <company-id> --type hire_agent --payload '{"name":"..."}' [--issue-ids <id1,id2>]
pnpm agentforge approval approve <approval-id> [--decision-note "..."]
pnpm agentforge approval reject <approval-id> [--decision-note "..."]
pnpm agentforge approval request-revision <approval-id> [--decision-note "..."]
pnpm agentforge approval resubmit <approval-id> [--payload '{"...":"..."}']
pnpm agentforge approval comment <approval-id> --body "..."
```

## Activity Commands

```sh
pnpm agentforge activity list --company-id <company-id> [--agent-id <agent-id>] [--entity-type issue] [--entity-id <id>]
pnpm agentforge activity create --company-id <company-id> --payload-json '{...}'
pnpm agentforge activity issue <issue-id>
```

## Dashboard Commands

```sh
pnpm agentforge dashboard get --company-id <company-id>
```

## Org And Agent Config Commands

```sh
pnpm agentforge whoami
pnpm agentforge openapi
pnpm agentforge org get --company-id <company-id>
pnpm agentforge org svg --company-id <company-id> [--out org.svg]
pnpm agentforge org png --company-id <company-id> [--out org.png]
pnpm agentforge agent-config list --company-id <company-id>
```

## Access, Profile, And Instance Commands

```sh
pnpm agentforge profile session
pnpm agentforge profile get
pnpm agentforge profile update --payload-json '{...}'
pnpm agentforge profile company-user <user-slug> --company-id <company-id>
pnpm agentforge invite list --company-id <company-id>
pnpm agentforge invite create --company-id <company-id> --payload-json '{...}'
pnpm agentforge invite revoke <invite-id>
pnpm agentforge invite show <token>
pnpm agentforge invite accept <token> [--payload-json '{...}']
pnpm agentforge invite onboarding:text <token>
pnpm agentforge join list --company-id <company-id> [--status pending_approval]
pnpm agentforge join approve <request-id> --company-id <company-id>
pnpm agentforge join reject <request-id> --company-id <company-id>
pnpm agentforge join claim-key <request-id> --claim-secret <secret>
pnpm agentforge member list --company-id <company-id>
pnpm agentforge member update <member-id> --company-id <company-id> --payload-json '{...}'
pnpm agentforge member role-and-grants <member-id> --company-id <company-id> --payload-json '{...}'
pnpm agentforge member permissions <member-id> --company-id <company-id> --payload-json '{...}'
pnpm agentforge member archive <member-id> --company-id <company-id> [--payload-json '{...}']
pnpm agentforge admin user list [--query <text>]
pnpm agentforge admin user promote <user-id>
pnpm agentforge admin user demote <user-id>
pnpm agentforge admin user company-access <user-id>
pnpm agentforge admin user company-access:update <user-id> --payload-json '{...}'
```

CLI auth challenge endpoints are also exposed for tooling that needs the raw challenge lifecycle:

```sh
pnpm agentforge auth challenge create --payload-json '{...}'
AGENTFORGE_CHALLENGE_SECRET=<challenge-secret> pnpm agentforge auth challenge get <challenge-id> --token-env AGENTFORGE_CHALLENGE_SECRET
AGENTFORGE_CHALLENGE_SECRET=<challenge-secret> pnpm agentforge auth challenge approve <challenge-id> --token-env AGENTFORGE_CHALLENGE_SECRET
AGENTFORGE_CHALLENGE_SECRET=<challenge-secret> pnpm agentforge auth challenge cancel <challenge-id> --token-env AGENTFORGE_CHALLENGE_SECRET
pnpm agentforge auth revoke-current
```

`--token <challenge-secret>` is still supported for compatibility, but `--token-env` avoids putting challenge secrets in shell history or process arguments.

```sh
pnpm agentforge instance scheduler-heartbeats
pnpm agentforge instance settings:general
pnpm agentforge instance settings:general:update --payload-json '{...}'
pnpm agentforge instance settings:experimental
pnpm agentforge instance settings:experimental:update --payload-json '{...}'
pnpm agentforge instance database-backup
pnpm agentforge sidebar preferences
pnpm agentforge sidebar preferences:update --payload-json '{...}'
pnpm agentforge sidebar project-preferences --company-id <company-id>
pnpm agentforge sidebar project-preferences:update --company-id <company-id> --payload-json '{...}'
pnpm agentforge sidebar badges --company-id <company-id>
pnpm agentforge inbox dismissals --company-id <company-id>
pnpm agentforge inbox dismiss --company-id <company-id> --payload-json '{"itemKey":"run:<run-id>"}'
pnpm agentforge board-claim show <token>
pnpm agentforge board-claim claim <token> [--payload-json '{...}']
pnpm agentforge openclaw invite-prompt --company-id <company-id> --payload-json '{...}'
pnpm agentforge available-skill list
pnpm agentforge available-skill index
pnpm agentforge available-skill get <skill-name>
pnpm agentforge llm agent-configuration
pnpm agentforge llm agent-configuration:adapter <adapter-type>
pnpm agentforge llm agent-icons
```

## Adapter, Asset, And Skill Commands

```sh
pnpm agentforge adapter list
pnpm agentforge adapter install --payload-json '{"packageName":"@scope/adapter","version":"1.2.3"}'
pnpm agentforge adapter get <adapter-type>
pnpm agentforge adapter update <adapter-type> --payload-json '{"disabled":true}'
pnpm agentforge adapter override <adapter-type> --payload-json '{"paused":true}'
pnpm agentforge adapter reload <adapter-type>
pnpm agentforge adapter reinstall <adapter-type>
pnpm agentforge adapter delete <adapter-type>
pnpm agentforge adapter config-schema <adapter-type>
pnpm agentforge adapter ui-parser <adapter-type>
pnpm agentforge adapter models <adapter-type> --company-id <company-id> [--refresh] [--environment-id <id>]
pnpm agentforge adapter model-profiles <adapter-type> --company-id <company-id>
pnpm agentforge adapter detect-model <adapter-type> --company-id <company-id>
pnpm agentforge adapter test-environment <adapter-type> --company-id <company-id> --payload-json '{...}'
```

```sh
pnpm agentforge asset image:upload --company-id <company-id> --file ./image.png [--namespace docs] [--alt "..."]
pnpm agentforge asset logo:upload --company-id <company-id> --file ./logo.svg
pnpm agentforge asset content <asset-id> --out ./asset.bin
```

```sh
pnpm agentforge skill list --company-id <company-id>
pnpm agentforge skill get <skill-id> --company-id <company-id>
pnpm agentforge skill file <skill-id> --company-id <company-id> [--path SKILL.md]
pnpm agentforge skill create --company-id <company-id> --payload-json '{...}'
pnpm agentforge skill file:update <skill-id> --company-id <company-id> --payload-json '{...}'
pnpm agentforge skill import --company-id <company-id> --payload-json '{"source":"github:owner/repo/path"}'
pnpm agentforge skill scan-projects --company-id <company-id> --payload-json '{...}'
pnpm agentforge skill update-status <skill-id> --company-id <company-id>
pnpm agentforge skill install-update <skill-id> --company-id <company-id>
pnpm agentforge skill delete <skill-id> --company-id <company-id>
```

## Cost, Finance, And Budget Commands

```sh
pnpm agentforge cost summary --company-id <company-id>
pnpm agentforge cost by-agent --company-id <company-id>
pnpm agentforge cost by-agent-model --company-id <company-id>
pnpm agentforge cost by-provider --company-id <company-id>
pnpm agentforge cost by-biller --company-id <company-id>
pnpm agentforge cost by-project --company-id <company-id>
pnpm agentforge cost window-spend --company-id <company-id>
pnpm agentforge cost quota-windows --company-id <company-id>
pnpm agentforge cost issue <issue-id>
pnpm agentforge cost event:create --company-id <company-id> --payload-json '{...}'
```

```sh
pnpm agentforge finance event:create --company-id <company-id> --payload-json '{...}'
pnpm agentforge finance events --company-id <company-id>
pnpm agentforge finance summary --company-id <company-id>
pnpm agentforge finance by-biller --company-id <company-id>
pnpm agentforge finance by-kind --company-id <company-id>
pnpm agentforge budget overview --company-id <company-id>
pnpm agentforge budget policy:upsert --company-id <company-id> --payload-json '{...}'
pnpm agentforge budget company:update --company-id <company-id> --payload-json '{...}'
pnpm agentforge budget agent:update <agent-id> --payload-json '{...}'
pnpm agentforge budget incident:resolve <incident-id> --company-id <company-id> [--payload-json '{...}']
```

## Workspace And Environment Commands

```sh
pnpm agentforge workspace list --company-id <company-id>
pnpm agentforge workspace get <execution-workspace-id>
pnpm agentforge workspace close-readiness <execution-workspace-id>
pnpm agentforge workspace operations <execution-workspace-id>
pnpm agentforge workspace update <execution-workspace-id> --payload-json '{...}'
pnpm agentforge workspace runtime-service <execution-workspace-id> start --payload-json '{...}'
pnpm agentforge workspace runtime-command <execution-workspace-id> run --payload-json '{...}'
```

```sh
pnpm agentforge environment list --company-id <company-id>
pnpm agentforge environment capabilities --company-id <company-id>
pnpm agentforge environment create --company-id <company-id> --payload-json '{...}'
pnpm agentforge environment get <environment-id>
pnpm agentforge environment leases <environment-id>
pnpm agentforge environment lease <lease-id>
pnpm agentforge environment update <environment-id> --payload-json '{...}'
pnpm agentforge environment delete <environment-id>
pnpm agentforge environment probe <environment-id>
pnpm agentforge environment probe-config --company-id <company-id> --payload-json '{...}'
```

```sh
pnpm agentforge project-workspace list <project-id>
pnpm agentforge project-workspace create <project-id> --payload-json '{...}'
pnpm agentforge project-workspace update <project-id> <workspace-id> --payload-json '{...}'
pnpm agentforge project-workspace delete <project-id> <workspace-id>
pnpm agentforge project-workspace runtime-service <project-id> <workspace-id> restart --payload-json '{...}'
pnpm agentforge project-workspace runtime-command <project-id> <workspace-id> run --payload-json '{...}'
```

## Plugin Commands

Existing plugin lifecycle commands remain available: `plugin init`, `list`, `install`, `uninstall`, `enable`, `disable`, `inspect`, and `examples`.

```sh
pnpm agentforge plugin ui-contributions
pnpm agentforge plugin tools
pnpm agentforge plugin tool:execute --payload-json '{...}'
pnpm agentforge plugin health <plugin-id>
pnpm agentforge plugin logs <plugin-id>
pnpm agentforge plugin upgrade <plugin-id>
pnpm agentforge plugin config <plugin-id>
pnpm agentforge plugin config:set <plugin-id> --payload-json '{"configJson":{...}}'
pnpm agentforge plugin config:test <plugin-id> --payload-json '{"configJson":{...}}'
pnpm agentforge plugin jobs <plugin-id>
pnpm agentforge plugin job:runs <plugin-id> <job-id>
pnpm agentforge plugin job:trigger <plugin-id> <job-id> [--payload-json '{...}']
pnpm agentforge plugin webhook <plugin-id> <endpoint-key> [--payload-json '{...}']
pnpm agentforge plugin dashboard <plugin-id>
pnpm agentforge plugin bridge:data <plugin-id> --payload-json '{...}'
pnpm agentforge plugin bridge:action <plugin-id> --payload-json '{...}'
pnpm agentforge plugin bridge:stream <plugin-id> <channel> [--duration-ms 10000]
pnpm agentforge plugin data <plugin-id> <key> --payload-json '{...}'
pnpm agentforge plugin action <plugin-id> <key> --payload-json '{...}'
pnpm agentforge plugin local-folders <plugin-id> --company-id <company-id>
pnpm agentforge plugin local-folder:status <plugin-id> <folder-key> --company-id <company-id>
pnpm agentforge plugin local-folder:validate <plugin-id> <folder-key> --company-id <company-id> [--payload-json '{...}']
pnpm agentforge plugin local-folder:set <plugin-id> <folder-key> --company-id <company-id> --payload-json '{...}'
```

Feedback traces can be fetched directly by ID when automating export workflows:

```sh
pnpm agentforge feedback trace <trace-id>
pnpm agentforge feedback bundle <trace-id>
```

## Heartbeat Command

`heartbeat run` now also supports context/api-key options and uses the shared client stack:

```sh
pnpm agentforge heartbeat run --agent-id <agent-id> [--api-base http://localhost:3100] [--api-key <token>]
```

## Local Storage Defaults

Local AgentForge data lives under the selected instance root. `AGENTFORGE_HOME` chooses the home directory and `AGENTFORGE_INSTANCE_ID` chooses the instance.

```text
~/.agentforge/                                     # AGENTFORGE_HOME
└── instances/
    └── default/                                  # instance root (AGENTFORGE_INSTANCE_ID)
        ├── config.json                           # runtime config
        ├── .env                                  # instance env file
        ├── db/                                   # embedded PostgreSQL data
        ├── data/
        │   ├── storage/                          # local_disk uploads
        │   └── backups/                          # automatic DB backups
        ├── logs/
        ├── secrets/
        │   └── master.key                        # local_encrypted master key
        ├── workspaces/                           # default agent workspaces
        ├── projects/                             # project execution workspaces
        ├── companies/                            # per-company adapter homes (e.g. codex-home)
        └── codex-home/                           # per-instance codex home (when not company-scoped)
```

Default paths for the canonical install:

- config: `~/.agentforge/instances/default/config.json`
- embedded db: `~/.agentforge/instances/default/db`
- logs: `~/.agentforge/instances/default/logs`
- storage: `~/.agentforge/instances/default/data/storage`
- secrets key: `~/.agentforge/instances/default/secrets/master.key`

Override base home or instance with env vars:

```sh
AGENTFORGE_HOME=/custom/home AGENTFORGE_INSTANCE_ID=dev pnpm agentforge run
```

## Storage Configuration

Configure storage provider and settings:

```sh
pnpm agentforge configure --section storage
```

Supported providers:

- `local_disk` (default; local single-user installs)
- `s3` (S3-compatible object storage)
