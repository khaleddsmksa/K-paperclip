import os from "node:os";
import path from "node:path";

export const DEFAULT_AGENTFORGE_INSTANCE_ID = "default";
export const AGENTFORGE_CONFIG_BASENAME = "config.json";
export const AGENTFORGE_ENV_FILENAME = ".env";

const PATH_SEGMENT_RE = /^[a-zA-Z0-9_-]+$/;

export function expandHomePrefix(value: string): string {
  if (value === "~") return os.homedir();
  if (value.startsWith("~/")) return path.resolve(os.homedir(), value.slice(2));
  return value;
}

export function resolveAgentForgeHomeDir(homeOverride?: string): string {
  const raw = homeOverride?.trim() || process.env.AGENTFORGE_HOME?.trim();
  if (raw) return path.resolve(expandHomePrefix(raw));
  return path.resolve(os.homedir(), ".agentforge");
}

export function resolveAgentForgeInstanceId(instanceIdOverride?: string): string {
  const raw = instanceIdOverride?.trim() || process.env.AGENTFORGE_INSTANCE_ID?.trim() || DEFAULT_AGENTFORGE_INSTANCE_ID;
  if (!PATH_SEGMENT_RE.test(raw)) {
    throw new Error(`Invalid AGENTFORGE_INSTANCE_ID '${raw}'.`);
  }
  return raw;
}

export function resolveAgentForgeInstanceRoot(input: {
  homeDir?: string;
  instanceId?: string;
} = {}): string {
  return path.resolve(resolveAgentForgeHomeDir(input.homeDir), "instances", resolveAgentForgeInstanceId(input.instanceId));
}

export function resolveAgentForgeInstanceConfigPath(input: {
  homeDir?: string;
  instanceId?: string;
} = {}): string {
  return path.resolve(resolveAgentForgeInstanceRoot(input), AGENTFORGE_CONFIG_BASENAME);
}

export function resolveAgentForgeConfigPathForInstance(input: {
  homeDir?: string;
  instanceId?: string;
} = {}): string {
  return resolveAgentForgeInstanceConfigPath(input);
}

export function resolveAgentForgeEnvPathForConfig(configPath: string): string {
  return path.resolve(path.dirname(configPath), AGENTFORGE_ENV_FILENAME);
}

export function resolveDefaultEmbeddedPostgresDir(input: {
  homeDir?: string;
  instanceId?: string;
} = {}): string {
  return path.resolve(resolveAgentForgeInstanceRoot(input), "db");
}

export function resolveDefaultLogsDir(input: {
  homeDir?: string;
  instanceId?: string;
} = {}): string {
  return path.resolve(resolveAgentForgeInstanceRoot(input), "logs");
}

export function resolveDefaultSecretsKeyFilePath(input: {
  homeDir?: string;
  instanceId?: string;
} = {}): string {
  return path.resolve(resolveAgentForgeInstanceRoot(input), "secrets", "master.key");
}

export function resolveDefaultStorageDir(input: {
  homeDir?: string;
  instanceId?: string;
} = {}): string {
  return path.resolve(resolveAgentForgeInstanceRoot(input), "data", "storage");
}

export function resolveDefaultBackupDir(input: {
  homeDir?: string;
  instanceId?: string;
} = {}): string {
  return path.resolve(resolveAgentForgeInstanceRoot(input), "data", "backups");
}

export function resolveHomeAwarePath(value: string): string {
  return path.resolve(expandHomePrefix(value));
}
