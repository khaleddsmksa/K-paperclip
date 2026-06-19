import fs from "node:fs";
import { agentforgeConfigSchema, type AgentForgeConfig } from "@agentforge/shared";
import { resolveAgentForgeConfigPath } from "./paths.js";

export function readConfigFile(): AgentForgeConfig | null {
  const configPath = resolveAgentForgeConfigPath();

  if (!fs.existsSync(configPath)) return null;

  try {
    const raw = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    return agentforgeConfigSchema.parse(raw);
  } catch {
    return null;
  }
}
