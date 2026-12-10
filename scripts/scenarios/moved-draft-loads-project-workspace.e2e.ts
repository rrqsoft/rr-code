import { expect } from "e2e";

import { test, WEB } from "./rrw.ts";

test(
  "A moved draft loads the workspace default of a project it has never opened",
  WEB,
  async ({ rrw, app, browser, screen }) => {
    await rrw.project("checkout-project", {
      "rrw.json": JSON.stringify({ defaultThreadEnvMode: "local" }),
    });
    await rrw.open();
    const picker = browser.locator("[data-draft-project-trigger]");
    const workspace = browser.locator('[data-composer-shortcut="composer.workspace"]');
    await picker.filter({ hasText: "checkout-project" }).waitFor();
    await screen.getByRole("textbox").fill("Plan the implementation");

    await rrw.project("worktree-project", {
      "rrw.json": JSON.stringify({ defaultThreadEnvMode: "worktree" }),
    });
    await picker.tap();
    await screen.getByRole("option", "worktree-project", { exact: true }).tap();
    await picker.filter({ hasText: "worktree-project" }).waitFor();
    await app.screenshot("workspace-after-moving-draft");
    await expect(workspace).toContainText("New worktree");
  },
);
