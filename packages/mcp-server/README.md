# AgentForge MCP Server

Model Context Protocol server for AgentForge.

This package is a thin MCP wrapper over the existing AgentForge REST API. It does
not talk to the database directly and it does not reimplement business logic.

## Authentication

The server reads its configuration from environment variables:

- `AGENTFORGE_API_URL` - AgentForge base URL, for example `http://localhost:3100`
- `AGENTFORGE_API_KEY` - bearer token used for `/api` requests
- `AGENTFORGE_COMPANY_ID` - optional default company for company-scoped tools
- `AGENTFORGE_AGENT_ID` - optional default agent for checkout helpers
- `AGENTFORGE_RUN_ID` - optional run id forwarded on mutating requests

## Usage

```sh
npx -y @agentforge/mcp-server
```

Or locally in this repo:

```sh
pnpm --filter @agentforge/mcp-server build
node packages/mcp-server/dist/stdio.js
```

## Tool Surface

Read tools:

- `agentforgeMe`
- `agentforgeInboxLite`
- `agentforgeListAgents`
- `agentforgeGetAgent`
- `agentforgeListIssues`
- `agentforgeGetIssue`
- `agentforgeGetHeartbeatContext`
- `agentforgeListComments`
- `agentforgeGetComment`
- `agentforgeListIssueApprovals`
- `agentforgeListDocuments`
- `agentforgeGetDocument`
- `agentforgeListDocumentRevisions`
- `agentforgeListProjects`
- `agentforgeGetProject`
- `agentforgeGetIssueWorkspaceRuntime`
- `agentforgeWaitForIssueWorkspaceService`
- `agentforgeListGoals`
- `agentforgeGetGoal`
- `agentforgeListApprovals`
- `agentforgeGetApproval`
- `agentforgeGetApprovalIssues`
- `agentforgeListApprovalComments`

Write tools:

- `agentforgeCreateIssue`
- `agentforgeUpdateIssue`
- `agentforgeCheckoutIssue`
- `agentforgeReleaseIssue`
- `agentforgeAddComment`
- `agentforgeSuggestTasks`
- `agentforgeAskUserQuestions`
- `agentforgeRequestConfirmation`
- `agentforgeUpsertIssueDocument`
- `agentforgeRestoreIssueDocumentRevision`
- `agentforgeControlIssueWorkspaceServices`
- `agentforgeCreateApproval`
- `agentforgeLinkIssueApproval`
- `agentforgeUnlinkIssueApproval`
- `agentforgeApprovalDecision`
- `agentforgeAddApprovalComment`

Escape hatch:

- `agentforgeApiRequest`

`agentforgeApiRequest` is limited to paths under `/api` and JSON bodies. It is
meant for endpoints that do not yet have a dedicated MCP tool.
