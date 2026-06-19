import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  bootstrapDevRunnerWorktreeEnv,
  isLinkedGitWorktreeCheckout,
  resolveWorktreeEnvFilePath,
} from "../dev-runner-worktree.ts";

const tempRoots = new Set<string>();

afterEach(() => {
  for (const root of tempRoots) {
    fs.rmSync(root, { recursive: true, force: true });
  }
  tempRoots.clear();
});

function createTempRoot(prefix: string): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempRoots.add(root);
  return root;
}

describe("dev-runner worktree env bootstrap", () => {
  it("detects linked git worktrees from .git files", () => {
    const root = createTempRoot("agentforge-dev-runner-worktree-");
    fs.writeFileSync(path.join(root, ".git"), "gitdir: /tmp/agentforge/.git/worktrees/feature\n", "utf8");

    expect(isLinkedGitWorktreeCheckout(root)).toBe(true);
  });

  it("loads repo-local AgentForge env for initialized worktrees without overriding explicit env", () => {
    const root = createTempRoot("agentforge-dev-runner-worktree-env-");
    fs.mkdirSync(path.join(root, ".agentforge"), { recursive: true });
    fs.writeFileSync(path.join(root, ".git"), "gitdir: /tmp/agentforge/.git/worktrees/feature\n", "utf8");
    fs.writeFileSync(
      resolveWorktreeEnvFilePath(root),
      [
        "AGENTFORGE_HOME=/tmp/agentforge-worktrees",
        "AGENTFORGE_INSTANCE_ID=feature-worktree",
        "AGENTFORGE_IN_WORKTREE=true",
        "AGENTFORGE_WORKTREE_NAME=feature-worktree",
        "AGENTFORGE_OPTIONAL= # comment-only value",
        "",
      ].join("\n"),
      "utf8",
    );

    const env: NodeJS.ProcessEnv = {
      AGENTFORGE_INSTANCE_ID: "already-set",
    };
    const result = bootstrapDevRunnerWorktreeEnv(root, env);

    expect(result).toEqual({
      envPath: resolveWorktreeEnvFilePath(root),
      missingEnv: false,
    });
    expect(env.AGENTFORGE_HOME).toBe("/tmp/agentforge-worktrees");
    expect(env.AGENTFORGE_INSTANCE_ID).toBe("already-set");
    expect(env.AGENTFORGE_IN_WORKTREE).toBe("true");
    expect(env.AGENTFORGE_OPTIONAL).toBe("");
  });

  it("repairs stale migrated config paths before loading worktree env", () => {
    const root = createTempRoot("agentforge-dev-runner-worktree-migrated-env-");
    const localConfigPath = path.join(root, ".agentforge", "config.json");
    const worktreesDir = path.join(root, ".agentforge-worktrees");
    fs.mkdirSync(path.dirname(localConfigPath), { recursive: true });
    fs.writeFileSync(path.join(root, ".git"), "gitdir: /tmp/agentforge/.git/worktrees/feature\n", "utf8");
    fs.writeFileSync(localConfigPath, "{}\n", "utf8");
    fs.writeFileSync(
      resolveWorktreeEnvFilePath(root),
      [
        "AGENTFORGE_HOME=/old/home/.agentforge-worktrees",
        "AGENTFORGE_INSTANCE_ID=feature-worktree",
        "AGENTFORGE_CONFIG=/old/home/agentforge/.agentforge/worktrees/feature/.agentforge/config.json",
        "AGENTFORGE_CONTEXT=/old/home/.agentforge-worktrees/context.json",
        "AGENTFORGE_IN_WORKTREE=true",
        "AGENTFORGE_WORKTREE_NAME=feature-worktree",
        "",
      ].join("\n"),
      "utf8",
    );

    const env: NodeJS.ProcessEnv = {
      AGENTFORGE_WORKTREES_DIR: worktreesDir,
    };
    const result = bootstrapDevRunnerWorktreeEnv(root, env);

    expect(result).toEqual({
      envPath: resolveWorktreeEnvFilePath(root),
      missingEnv: false,
    });
    expect(env.AGENTFORGE_HOME).toBe(worktreesDir);
    expect(env.AGENTFORGE_CONFIG).toBe(localConfigPath);
    expect(env.AGENTFORGE_CONTEXT).toBe(path.join(worktreesDir, "context.json"));
    expect(env.AGENTFORGE_INSTANCE_ID).toBe("feature-worktree");
  });

  it("reports uninitialized linked worktrees so dev runner can fail fast", () => {
    const root = createTempRoot("agentforge-dev-runner-worktree-missing-");
    fs.writeFileSync(path.join(root, ".git"), "gitdir: /tmp/agentforge/.git/worktrees/feature\n", "utf8");

    expect(bootstrapDevRunnerWorktreeEnv(root, {})).toEqual({
      envPath: resolveWorktreeEnvFilePath(root),
      missingEnv: true,
    });
  });
});
