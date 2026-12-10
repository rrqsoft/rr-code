import {
  RRW_PROJECT_FILE_NAME,
  type EnvironmentId,
  type RrwProjectFile,
  type RrwProjectFileScript,
} from "@rrwtools/contracts";
import { parseRrwProjectFile } from "@rrwtools/shared/rrwProjectFile";

import { useProjectFileQuery } from "~/components/files/projectFilesQueryState";

const NO_SCRIPTS: ReadonlyArray<RrwProjectFileScript> = [];

export interface RrwProjectFileState {
  status: "loading" | "missing" | "invalid" | "valid";
  file: RrwProjectFile | null;
  scripts: ReadonlyArray<RrwProjectFileScript>;
  refresh: () => void;
}

export function useRrwProjectFileState(
  environmentId: EnvironmentId,
  cwd: string | null,
): RrwProjectFileState {
  const query = useProjectFileQuery(environmentId, cwd ?? "", RRW_PROJECT_FILE_NAME, cwd !== null);
  const contents = query.data && !query.data.truncated ? query.data.contents : null;
  const isPending = query.isPending;
  const refresh = query.refresh;
  if (contents === null) {
    return {
      status: isPending ? "loading" : "missing",
      file: null,
      scripts: NO_SCRIPTS,
      refresh,
    } as const;
  }
  const file = parseRrwProjectFile(contents);
  if (file === null) {
    return { status: "invalid", file: null, scripts: NO_SCRIPTS, refresh } as const;
  }
  return { status: "valid", file, scripts: file.scripts ?? NO_SCRIPTS, refresh } as const;
}
