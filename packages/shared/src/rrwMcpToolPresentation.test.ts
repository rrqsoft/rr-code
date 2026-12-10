import { describe, expect, it } from "vite-plus/test";

import {
  RRW_MCP_TOOL_NAMES,
  resolveRrwMcpSummaryAction,
  resolveRrwMcpToolPresentation,
} from "./rrwMcpToolPresentation.ts";

describe("resolveRrwMcpToolPresentation", () => {
  it("recognizes every rrw tool across provider prefixes and completion suffixes", () => {
    for (const tool of RRW_MCP_TOOL_NAMES) {
      const presentation = resolveRrwMcpToolPresentation(tool);
      for (const prefix of [
        "mcp__rrw__",
        "mcp__rrw__",
        "mcp__rrw__",
        "rrw.",
        "rrw.",
        "rrw-direct.",
        "mcp__rrw_direct__",
        "rrw/",
        "rrw:",
        "mcp_rrw_",
        "rrw ",
        "rrw · ",
      ]) {
        expect(resolveRrwMcpToolPresentation(`${prefix}${tool} completed`), tool).toEqual(
          presentation,
        );
      }
      expect(resolveRrwMcpToolPresentation(`mcp__another-server__${tool}`), tool).toBeNull();
    }
  });
});

describe("resolveRrwMcpSummaryAction", () => {
  it("summarizes an action tool by the action each call ran", () => {
    expect(resolveRrwMcpSummaryAction("mcp__rrw__rrw_queue", { action: "list" })).toBe(
      "queue-list",
    );
    expect(resolveRrwMcpSummaryAction("rrw_queue", { action: "edit" })).toBe("queue-edit");
    expect(resolveRrwMcpSummaryAction("rrw_thread_transfer", { action: "status" })).toBe(
      "thread-transfers",
    );
    expect(resolveRrwMcpSummaryAction("rrw_thread_configure", {})).toBe("thread-configuration");
    expect(resolveRrwMcpSummaryAction("schedule_task", { scheduledTaskId: "task-1" })).toBe(
      "schedule-update",
    );
    expect(resolveRrwMcpSummaryAction("delegate_task", { task: "x" })).toBe("delegate");
  });
});
