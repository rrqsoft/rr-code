import { makeSecretProviderDefinitionRegistry } from "@rrwtools/secret-provider-core/shared/definition";
import * as OnePassword from "@rrwtools/secret-provider-onepassword/shared/definition";

export const builtInSecretProviderDefinitions = makeSecretProviderDefinitionRegistry([
  OnePassword.definition,
]);
