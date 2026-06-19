import fs from "node:fs";
import path from "node:path";
import { resolveDefaultConfigPath } from "./home-paths.js";

const AGENTFORGE_CONFIG_BASENAME = "config.json";
const AGENTFORGE_ENV_FILENAME = ".env";

function findConfigFileFromAncestors(startDir: string): string | null {
  const absoluteStartDir = path.resolve(startDir);
  let currentDir = absoluteStartDir;

  while (true) {
    const candidate = path.resolve(currentDir, ".agentforge", AGENTFORGE_CONFIG_BASENAME);
    if (fs.existsSync(candidate)) {
      return candidate;
    }

    const nextDir = path.resolve(currentDir, "..");
    if (nextDir === currentDir) break;
    currentDir = nextDir;
  }

  return null;
}

export function resolveAgentForgeConfigPath(overridePath?: string): string {
  if (overridePath) return path.resolve(overridePath);
  if (process.env.AGENTFORGE_CONFIG) return path.resolve(process.env.AGENTFORGE_CONFIG);
  return findConfigFileFromAncestors(process.cwd()) ?? resolveDefaultConfigPath();
}

export function resolveAgentForgeEnvPath(overrideConfigPath?: string): string {
  return path.resolve(path.dirname(resolveAgentForgeConfigPath(overrideConfigPath)), AGENTFORGE_ENV_FILENAME);
}
