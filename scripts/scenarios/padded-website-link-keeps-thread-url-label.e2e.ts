/// <reference lib="dom" />
import { expect } from "e2e";

import { test, WEB } from "./rrw.ts";

test(
  "Pasting a padded website link keeps its thread URL label",
  WEB,
  async ({ rrw, app, browser, screen }) => {
    const project = await rrw.project("demo");
    const linked = await rrw.thread({
      project,
      title: "Release checklist",
      messages: ["Draft the checklist"],
    });
    const target = await rrw.thread({ project, title: "Release notes", messages: ["Start"] });
    await rrw.open(target);
    const composer = screen.getByRole("textbox");
    await composer.tap();

    await browser.evaluate((threadId) => {
      const environment = window.location.pathname.split("/")[1];
      const href = `https://app.t3.codes/threads/${environment}/${encodeURIComponent(threadId)}`;
      const clipboardData = new DataTransfer();
      clipboardData.setData(
        "text/plain",
        `See [${href}]( https://example.com "Example") and ${href}`,
      );
      const editor = document.activeElement;
      if (!editor?.matches('[contenteditable="true"]')) throw new Error("Composer is not focused");
      return editor.dispatchEvent(
        new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }),
      );
    }, linked.threadId);

    const chip = composer.getByText("Release checklist", { exact: true });
    await chip.first().waitFor();
    await app.screenshot("pasted-website-link");
    await expect(chip).toHaveCount(1);
    await expect(composer.getByText(/\[https:\/\/app\.t3\.codes\/threads\//)).toBeVisible();
  },
);
