import * as Exit from "effect/Exit";
import * as Schema from "effect/Schema";

import { RrwProjectFile, RRW_PROJECT_FILE_SCHEMA_URL } from "@rrwtools/contracts";

import { fromLenientJson } from "./schemaJson.ts";

export const RrwProjectFileFromJson = fromLenientJson(RrwProjectFile);

const decodeRrwProjectFile = Schema.decodeExit(RrwProjectFileFromJson);

export function parseRrwProjectFile(contents: string): RrwProjectFile | null {
  const decoded = decodeRrwProjectFile(contents);
  return Exit.isSuccess(decoded) ? decoded.value : null;
}

export function buildRrwProjectFileJsonSchema(): Record<string, unknown> {
  const document = Schema.toJsonSchemaDocument(RrwProjectFile, { onExcessProperty: "error" });
  const jsonSchema: Record<string, unknown> = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: RRW_PROJECT_FILE_SCHEMA_URL,
    ...document.schema,
  };
  if (document.definitions && Object.keys(document.definitions).length > 0) {
    jsonSchema.$defs = document.definitions;
  }
  return jsonSchema;
}
