import type { UIAdapterModule } from "../types";
import { parseHermesStdoutLine } from "hermes-agentforge-adapter/ui";
import { buildHermesConfig } from "hermes-agentforge-adapter/ui";
import { SchemaConfigFields } from "../schema-config-fields";

export const hermesLocalUIAdapter: UIAdapterModule = {
  type: "hermes_local",
  label: "Hermes Agent",
  parseStdoutLine: parseHermesStdoutLine,
  ConfigFields: SchemaConfigFields,
  buildAdapterConfig: buildHermesConfig,
};
