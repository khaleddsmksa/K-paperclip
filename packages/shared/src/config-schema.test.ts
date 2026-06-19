import { describe, expect, it } from "vitest";
import { agentforgeConfigSchema } from "./config-schema.js";

describe("agentforge config schema", () => {
  it("defaults omitted runtime paths to legacy instance-root locations", () => {
    const parsed = agentforgeConfigSchema.parse({
      $meta: {
        version: 1,
        updatedAt: "2026-05-10T00:00:00.000Z",
        source: "configure",
      },
      database: {
        mode: "embedded-postgres",
      },
      logging: {
        mode: "file",
      },
      server: {},
    });

    expect(parsed.database.embeddedPostgresDataDir).toBe("~/.agentforge/instances/default/db");
    expect(parsed.database.backup.dir).toBe("~/.agentforge/instances/default/data/backups");
    expect(parsed.logging.logDir).toBe("~/.agentforge/instances/default/logs");
    expect(parsed.storage.localDisk.baseDir).toBe("~/.agentforge/instances/default/data/storage");
    expect(parsed.secrets.localEncrypted.keyFilePath).toBe("~/.agentforge/instances/default/secrets/master.key");
  });
});
