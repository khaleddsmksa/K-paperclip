import { describe, expect, it } from "vitest";
import {
  listAcpxSkills,
  syncAcpxSkills,
} from "@agentforge/adapter-acpx-local/server";

describe("acpx local skill sync", () => {
  const agentforgeKey = "agentforge/agentforge/agentforge";
  const createAgentKey = "agentforge/agentforge/agentforge-create-agent";

  it("reports ACPX Claude skills as supported runtime-mounted state", async () => {
    const snapshot = await listAcpxSkills({
      agentId: "agent-1",
      companyId: "company-1",
      adapterType: "acpx_local",
      config: {
        agent: "claude",
        agentforgeSkillSync: {
          desiredSkills: [agentforgeKey],
        },
      },
    });

    expect(snapshot.adapterType).toBe("acpx_local");
    expect(snapshot.supported).toBe(true);
    expect(snapshot.mode).toBe("ephemeral");
    expect(snapshot.desiredSkills).toContain(agentforgeKey);
    expect(snapshot.desiredSkills).toContain(createAgentKey);
    expect(snapshot.entries.find((entry) => entry.key === agentforgeKey)?.state).toBe("configured");
    expect(snapshot.entries.find((entry) => entry.key === agentforgeKey)?.detail).toContain("ACPX Claude session");
    expect(snapshot.warnings).toEqual([]);
  });

  it("reports ACPX Codex skills with Codex home runtime detail", async () => {
    const snapshot = await syncAcpxSkills({
      agentId: "agent-2",
      companyId: "company-1",
      adapterType: "acpx_local",
      config: {
        agent: "codex",
        agentforgeSkillSync: {
          desiredSkills: ["agentforge"],
        },
      },
    }, ["agentforge"]);

    expect(snapshot.supported).toBe(true);
    expect(snapshot.mode).toBe("ephemeral");
    expect(snapshot.desiredSkills).toContain(agentforgeKey);
    expect(snapshot.desiredSkills).not.toContain("agentforge");
    expect(snapshot.entries.find((entry) => entry.key === agentforgeKey)?.state).toBe("configured");
    expect(snapshot.entries.find((entry) => entry.key === agentforgeKey)?.detail).toContain("CODEX_HOME/skills/");
    expect(snapshot.warnings).toEqual([]);
  });

  it("keeps ACPX custom skill selection tracked but unsupported", async () => {
    const snapshot = await listAcpxSkills({
      agentId: "agent-3",
      companyId: "company-1",
      adapterType: "acpx_local",
      config: {
        agent: "custom",
        agentforgeSkillSync: {
          desiredSkills: [agentforgeKey],
        },
      },
    });

    expect(snapshot.supported).toBe(false);
    expect(snapshot.mode).toBe("unsupported");
    expect(snapshot.desiredSkills).toContain(agentforgeKey);
    expect(snapshot.entries.find((entry) => entry.key === agentforgeKey)?.desired).toBe(true);
    expect(snapshot.entries.find((entry) => entry.key === agentforgeKey)?.state).toBe("available");
    expect(snapshot.entries.find((entry) => entry.key === agentforgeKey)?.detail).toContain("stored in AgentForge only");
    expect(snapshot.warnings).toContain(
      "Custom ACP commands do not expose a AgentForge skill integration contract yet; selected skills are tracked only.",
    );
  });
});
