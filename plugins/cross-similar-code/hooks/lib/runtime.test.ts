import { describe, expect, it } from "vite-plus/test";

import { lacksModel } from "./runtime.ts";

describe("lacksModel", () => {
  it("reads the Ready line of fallow similar-code status", () => {
    expect(lacksModel("Similar-code local provider\n  Ready: yes\n")).toBe(false);
    expect(lacksModel("Similar-code local provider\n  Ready: no\n")).toBe(true);
  });
});
