import { library } from "@r_masseater/msch/library";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { plover } from "@r_masseater/plover/vite";
import { defineConfig } from "vite-plus";

import { workerPartsOf } from "./src/bundling/index.ts";
import { SITE_NAME, theme } from "./src/site/index.ts";

export default defineConfig({
  run: {
    tasks: {
      test: { command: "vp test run", dependsOn: ["build"], cache: lockedCache() },
      build: { command: ["vp build", "vp pack"], cache: lockedCache() },
    },
  },
  plugins: [
    plover({
      name: SITE_NAME,
      theme,
      visibility: "owner",
      optOut: { login: "Cloudflare Access signs people in" },
    }),
  ],
  pack: [
    ...(await library({ directory: import.meta.dirname, outDir: "dist/lib" })),
    {
      entry: { index: "src/worker.server.ts" },
      outDir: "dist/worker",
      platform: "neutral",
      dts: false,
      minify: true,
      plugins: [workerPartsOf(import.meta.dirname)],
      copy: { from: "node_modules/@r_masseater/plover/migrations/state", to: "dist" },
      deps: { alwaysBundle: [/^(?!cloudflare:)/u] },
      inputOptions: {
        resolve: {
          conditionNames: ["workerd", "worker", "browser", "import", "default"],
          mainFields: ["module", "main"],
        },
      },
      outputOptions: { codeSplitting: false },
    },
    {
      entry: { bridge: "src/bridge/bridge.ts" },
      outDir: "dist/client",
      clean: false,
      platform: "browser",
      format: "iife",
      dts: false,
      minify: true,
      deps: { alwaysBundle: [/./u] },
      outputOptions: { entryFileNames: "bridge.js" },
    },
  ],
  test: {
    include: ["src/**/*.test.ts"],
    isolate: false,
    setupFiles: ["./src/vitest.setup.ts"],
    testTimeout: 60_000,
  },
});
