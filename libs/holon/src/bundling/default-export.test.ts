import { expect, it } from "vite-plus/test";

import { defaultExport } from "./default-export.ts";

it("adds the worker as the default export after the code", () => {
  expect(defaultExport.transform.handler("export const holonWorker = 1;")).toBe(
    "export const holonWorker = 1;\nexport { holonWorker as default };",
  );
});
