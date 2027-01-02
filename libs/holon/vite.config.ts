import { library } from "@r_masseater/msch/library";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { defineConfig } from "vite-plus";

import { defaultExport } from "./src/bundling/index.ts";

export default defineConfig({
  run: {
    tasks: {
      test: { command: "vp test run", dependsOn: ["build"], cache: lockedCache() },
      build: { command: "vp pack", cache: lockedCache() },
    },
  },
  pack: [
    ...(await library({ directory: import.meta.dirname, outDir: "dist/lib" })),
    {
      entry: { index: "src/worker.server.ts" },
      outDir: "dist/worker",
      platform: "neutral",
      dts: false,
      minify: true,
      plugins: [defaultExport],
      deps: { alwaysBundle: [/^(?!cloudflare:)/u] },
      inputOptions: {
        resolve: {
          conditionNames: ["workerd", "worker", "browser", "import", "default"],
          mainFields: ["module", "main"],
        },
      },
      outputOptions: { codeSplitting: false },
    },
  ],
  test: {
    include: ["src/**/*.test.ts"],
    isolate: false,
    setupFiles: ["./src/vitest.setup.ts"],
    testTimeout: 60_000,
  },
});
