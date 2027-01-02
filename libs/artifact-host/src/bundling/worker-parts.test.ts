import { expect, it } from "vite-plus/test";

import { workerPartsOf } from "./worker-parts.ts";

/** @hime5 artifact-host.bundling.worker-parts.test.parts */
const parts = workerPartsOf("/repo");

it("loads the viewer from the pages that were built in the directory", () => {
  expect(parts.load.handler()).toContain('import Pages from "/repo/dist/ssr/index.js";');
});

it("adds the worker as the default export after the code", () => {
  expect(parts.transform.handler("class ArtifactHostWorker {}")).toBe(
    "class ArtifactHostWorker {}\nexport { ArtifactHostWorker as default };",
  );
});
