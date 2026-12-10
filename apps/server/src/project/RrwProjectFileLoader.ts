import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Schema from "effect/Schema";

import { RRW_PROJECT_FILE_NAME, type RrwProjectFile } from "@rrwtools/contracts";
import { RrwProjectFileFromJson } from "@rrwtools/shared/rrwProjectFile";

const decodeRrwProjectFileJson = Schema.decodeEffect(RrwProjectFileFromJson);

export class RrwProjectFileLoadError extends Schema.TaggedError<RrwProjectFileLoadError>()(
  "RrwProjectFileLoadError",
  {
    operation: Schema.Literals(["read", "decode"]),
    workspaceRoot: Schema.String,
    filePath: Schema.String,
    cause: Schema.Defect(),
  },
) {
  override get message(): string {
    return `Failed to ${this.operation} ${RRW_PROJECT_FILE_NAME} at ${this.filePath}.`;
  }
}

export class RrwProjectFileLoader extends Context.Service<
  RrwProjectFileLoader,
  {
    /** Never fails; missing/unreadable/invalid files return none, with warnings for invalid files. */
    readonly load: (workspaceRoot: string) => Effect.Effect<Option.Option<RrwProjectFile>>;
  }
>()("rrw/project/RrwProjectFileLoader") {}

const logRrwProjectFileLoadError = (error: RrwProjectFileLoadError) =>
  Effect.logWarning(error).pipe(
    Effect.annotateLogs({
      operation: error.operation,
      workspaceRoot: error.workspaceRoot,
      filePath: error.filePath,
      errorTag: error._tag,
    }),
  );

/** @public */
export const make = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

  const load: RrwProjectFileLoader["Service"]["load"] = Effect.fn("RrwProjectFileLoader.load")(
    function* (workspaceRoot) {
      const filePath = path.join(workspaceRoot, RRW_PROJECT_FILE_NAME);
      const raw = yield* fileSystem.readFileString(filePath).pipe(
        Effect.asSome,
        Effect.catchTags({
          PlatformError: (error) =>
            error.reason._tag === "NotFound"
              ? Effect.succeed(Option.none<string>())
              : logRrwProjectFileLoadError(
                  new RrwProjectFileLoadError({
                    operation: "read",
                    workspaceRoot,
                    filePath,
                    cause: error,
                  }),
                ).pipe(Effect.as(Option.none<string>())),
        }),
      );
      if (Option.isNone(raw)) {
        return Option.none<RrwProjectFile>();
      }
      return yield* decodeRrwProjectFileJson(raw.value).pipe(
        Effect.asSome,
        Effect.catchTags({
          SchemaError: (error) =>
            logRrwProjectFileLoadError(
              new RrwProjectFileLoadError({
                operation: "decode",
                workspaceRoot,
                filePath,
                cause: error,
              }),
            ).pipe(Effect.as(Option.none<RrwProjectFile>())),
        }),
      );
    },
  );

  return RrwProjectFileLoader.of({ load });
});

export const layer = Layer.effect(RrwProjectFileLoader, make);
