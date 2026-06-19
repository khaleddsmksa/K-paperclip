import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { AgentForgeApiClient } from "./client.js";
import { readConfigFromEnv, type AgentForgeMcpConfig } from "./config.js";
import { createToolDefinitions } from "./tools.js";

export function createAgentForgeMcpServer(config: AgentForgeMcpConfig = readConfigFromEnv()) {
  const server = new McpServer({
    name: "agentforge",
    version: "0.1.0",
  });

  const client = new AgentForgeApiClient(config);
  const tools = createToolDefinitions(client);
  for (const tool of tools) {
    server.tool(tool.name, tool.description, tool.schema.shape, tool.execute);
  }

  return {
    server,
    tools,
    client,
  };
}

export async function runServer(config: AgentForgeMcpConfig = readConfigFromEnv()) {
  const { server } = createAgentForgeMcpServer(config);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
