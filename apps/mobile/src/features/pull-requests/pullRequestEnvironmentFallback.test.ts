import { describe, expect, it } from "vite-plus/test";
import type { EnvironmentProject } from "@rrwtools/client-runtime/state/models";
import type { EnvironmentConnectionPhase } from "@rrwtools/client-runtime/connection";
import { EnvironmentId } from "@rrwtools/contracts";
import { pullRequestFallbackEnvironment } from "./pullRequestEnvironmentFallback";

const project = (environmentId: string, id: string, canonicalKey: string) =>
  ({
    environmentId,
    id,
    repositoryIdentity: { canonicalKey },
  }) as unknown as EnvironmentProject;

const projects = [
  project("laptop", "rrw", "github.com/pingdotgg/rrw"),
  project("desktop", "other", "github.com/pingdotgg/other"),
  project("server", "rrw-copy", "github.com/pingdotgg/rrw"),
];
const target = {
  environmentId: "laptop",
  projectId: "rrw",
  repository: "pingdotgg/rrw",
  host: "github.com",
};
const environment = (
  environmentId: string,
  connectionState: EnvironmentConnectionPhase = "connected",
  isEnabled = true,
) => ({ environmentId: EnvironmentId.make(environmentId), connectionState, isEnabled });

describe("pullRequestFallbackEnvironment", () => {
  it("moves to a connected copy of the repository when the original is down", () => {
    expect(
      pullRequestFallbackEnvironment(target, projects, [
        environment("desktop"),
        environment("server"),
      ]),
    ).toEqual({ environmentId: "server", projectId: "rrw-copy" });
  });

  it("stays put while the original is connected or nothing else holds the repository", () => {
    expect(
      pullRequestFallbackEnvironment(target, projects, [
        environment("laptop"),
        environment("server"),
      ]),
    ).toBe(null);
    expect(pullRequestFallbackEnvironment(target, projects, [environment("desktop")])).toBe(null);
  });
});
