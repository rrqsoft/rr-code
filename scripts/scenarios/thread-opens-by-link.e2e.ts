import { expect } from "e2e";

import { test, WEB } from "./rrw.ts";

test(
  "A seeded thread opens by its link and shows its history",
  WEB,
  async ({ rrw, app, screen }) => {
    const project = await rrw.project("demo");
    const thread = await rrw.thread({
      project,
      title: "Earlier work",
      messages: ["first", "second"],
    });
    await rrw.open(thread);

    await expect(screen.getByText("second fixture turn complete", { exact: false })).toBeVisible();
    await app.screenshot("thread");
  },
);
