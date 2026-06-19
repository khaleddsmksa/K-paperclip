import { SECRET_PROVIDERS, type SecretProvider } from "@agentforge/shared";

export function getConfiguredSecretProvider(): SecretProvider {
  const configuredProvider = process.env.AGENTFORGE_SECRETS_PROVIDER;
  return configuredProvider && SECRET_PROVIDERS.includes(configuredProvider as SecretProvider)
    ? configuredProvider as SecretProvider
    : "local_encrypted";
}
