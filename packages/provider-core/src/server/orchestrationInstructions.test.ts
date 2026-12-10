import { assert, describe, it } from "@effect/vitest";

import {
  RRW_BROWSER_TOOL_INSTRUCTIONS,
  RRW_DEVICE_TOOL_INSTRUCTIONS,
  RRW_ORCHESTRATION_INSTRUCTIONS,
  rrwAcpPromptWithInstructions,
  rrwOrchestrationPrompt,
  rrwOrchestrationSystemPrompt,
} from "./orchestrationInstructions.ts";

describe("rrw device instructions", () => {
  it.each([
    ["device", "## rrw devices"],
    ["browser", "## rrw browser"],
  ] as const)(
    "reach OpenCode and Cursor only when the session holds %s access",
    (tool, heading) => {
      const prompt = (input: {
        readonly granted: boolean;
        readonly orchestrationDelivered: boolean;
        readonly delivered: boolean;
      }) =>
        rrwOrchestrationPrompt({
          prompt: "Check the login screen.",
          hasRrwMcp: true,
          hasDeviceTools: tool === "device" && input.granted,
          hasBrowserTools: tool === "browser" && input.granted,
          orchestrationDelivered: input.orchestrationDelivered,
          deviceInstructionsDelivered: tool === "device" && input.delivered,
          browserInstructionsDelivered: tool === "browser" && input.delivered,
        });
      const block =
        tool === "device" ? RRW_DEVICE_TOOL_INSTRUCTIONS : RRW_BROWSER_TOOL_INSTRUCTIONS.trim();
      assert.include(
        rrwOrchestrationSystemPrompt(true, tool === "device", tool === "browser"),
        block,
      );
      assert.notInclude(rrwOrchestrationSystemPrompt(true, false, false), heading);
      assert.isUndefined(rrwOrchestrationSystemPrompt(false, true, true));

      assert.include(
        prompt({ granted: true, orchestrationDelivered: false, delivered: false }),
        block,
      );
      assert.notInclude(
        prompt({ granted: false, orchestrationDelivered: false, delivered: false }),
        heading,
      );

      const late = prompt({ granted: true, orchestrationDelivered: true, delivered: false });
      assert.include(late, block);
      assert.notInclude(late, RRW_ORCHESTRATION_INSTRUCTIONS.trim());
      assert.equal(
        prompt({ granted: true, orchestrationDelivered: true, delivered: true }),
        "Check the login screen.",
      );
    },
  );

  it("send a provider's own guidance to a conversation that already had the rest", () => {
    const providerRun = (providerInstructionsDelivered: boolean) =>
      rrwOrchestrationPrompt({
        prompt: "Check the login screen.",
        hasRrwMcp: true,
        hasDeviceTools: false,
        hasBrowserTools: false,
        orchestrationDelivered: true,
        deviceInstructionsDelivered: false,
        browserInstructionsDelivered: false,
        providerInstructions: "Mark awaited shells.",
        providerInstructionsDelivered,
      });
    assert.include(providerRun(false), "Mark awaited shells.");
    assert.notInclude(providerRun(false), RRW_ORCHESTRATION_INSTRUCTIONS.trim());
    assert.equal(providerRun(true), "Check the login screen.");
  });

  it("reach ACP agents again when device access changes mid-thread", () => {
    const state = {
      interactionMode: "default",
      hasRrwMcp: true,
      hasDeviceTools: false,
      hasBrowserTools: false,
    } as const;
    const withDevices = rrwAcpPromptWithInstructions({
      prompt: "Check the login screen.",
      state: { ...state, hasDeviceTools: true },
      previousState: state,
    });
    for (const hasBrowserTools of [false, true]) {
      const next = { ...state, hasBrowserTools };
      const text = rrwAcpPromptWithInstructions({
        prompt: "Hi.",
        state: next,
        previousState: state,
      });
      assert.equal(text.includes("## rrw browser"), hasBrowserTools);
      assert.equal(
        rrwAcpPromptWithInstructions({ prompt: "Again.", state: next, previousState: next }),
        "Again.",
      );
      assert.notInclude(
        rrwAcpPromptWithInstructions({
          prompt: "No browser.",
          state,
          previousState: { ...state, hasBrowserTools: true },
        }),
        "## rrw browser",
      );
    }
    assert.include(withDevices, RRW_DEVICE_TOOL_INSTRUCTIONS);
    assert.equal(
      rrwAcpPromptWithInstructions({ prompt: "Again.", state, previousState: state }),
      "Again.",
    );
    assert.notInclude(rrwAcpPromptWithInstructions({ prompt: "Hi.", state }), "## rrw devices");
    const withProxy = rrwAcpPromptWithInstructions({
      prompt: "Render a chart.",
      state: { ...state, toolExposure: "deferred-proxy" },
    });
    assert.include(withProxy, "including `delegate_task`");
    assert.include(withProxy, "tool_call({ name, arguments })");
    assert.notInclude(rrwAcpPromptWithInstructions({ prompt: "Hi.", state }), "tool_call(");
  });
});
