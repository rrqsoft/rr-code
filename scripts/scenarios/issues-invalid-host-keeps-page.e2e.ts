import { expect } from "e2e";

import { test, WEB } from "./rrw.ts";

test("An invalid host filter keeps the Issues page open", WEB, async ({ rrw, app, browser }) => {
  await rrw.project("demo");
  await rrw.open("/issues?host=true");

  await app.screenshot("issues-invalid-host");
  await expect(browser.locator("h1")).toHaveText("Issues");
});
