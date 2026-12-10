import { assert, describe, it } from "vite-plus/test";

import { RRW_PIERRE_ICONS } from "./pierre-icons";

describe("Pierre file icons", () => {
  it("ships every custom icon referenced by the extended resolver", () => {
    const customIconNames = new Set(
      [
        ...Object.values(RRW_PIERRE_ICONS.byFileName),
        ...Object.values(RRW_PIERRE_ICONS.byFileExtension),
      ].filter((name) => name.startsWith("rrw-")),
    );
    for (const iconName of customIconNames) {
      assert.include(RRW_PIERRE_ICONS.spriteSheet, `id="${iconName}"`);
    }
  });
});
