import type { PullRequestChangeBreakdown } from "@rrwtools/contracts";
import { summarizeChangedFiles } from "@rrwtools/shared/changedFileKind";
import type { ProviderFileStats } from "@rrwtools/source-control-core/server/PullRequestProvider";

export function toChangeBreakdown(stats: ProviderFileStats): PullRequestChangeBreakdown {
  if (stats.truncated) return null;
  return summarizeChangedFiles(stats.files);
}
