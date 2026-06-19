import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  describeLocalInstancePaths,
  expandHomePrefix,
  resolveAgentForgeHomeDir,
  resolveAgentForgeInstanceId,
} from "../config/home.js";

const ORIGINAL_ENV = { ...process.env };

describe("home path resolution", () => {
  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("defaults to ~/.agentforge and default instance", () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "agentforge-home-paths-"));
    process.env.AGENTFORGE_HOME = home;
    delete process.env.AGENTFORGE_INSTANCE_ID;

    const paths = describeLocalInstancePaths();
    expect(paths.homeDir).toBe(home);
    expect(paths.instanceId).toBe("default");
    expect(paths.configPath).toBe(path.resolve(home, "instances", "default", "config.json"));
  });

  it("supports AGENTFORGE_HOME and explicit instance ids", () => {
    process.env.AGENTFORGE_HOME = "~/agentforge-home";

    const home = resolveAgentForgeHomeDir();
    expect(home).toBe(path.resolve(os.homedir(), "agentforge-home"));
    expect(resolveAgentForgeInstanceId("dev_1")).toBe("dev_1");
  });

  it("rejects invalid instance ids", () => {
    expect(() => resolveAgentForgeInstanceId("bad/id")).toThrow(/Invalid AGENTFORGE_INSTANCE_ID/);
  });

  it("expands ~ prefixes", () => {
    expect(expandHomePrefix("~")).toBe(os.homedir());
    expect(expandHomePrefix("~/x/y")).toBe(path.resolve(os.homedir(), "x/y"));
  });
});
