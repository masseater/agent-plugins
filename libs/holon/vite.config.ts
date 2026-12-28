import { library } from "@r_masseater/msch/library";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { defineConfig } from "vite-plus";

/** @hime5 holon.vite-config.default-export */
const defaultExport = {
  name: "holon-default-export",
  transform: {
    filter: { id: "**/src/worker/index.server.ts" },
    handler: (code: string): string => `${code}\nexport { holonWorker as default };`,
  },
};

export default defineConfig({
  msch: {
    devDependencies: {
      "the tests run the built Worker in the runtime of Workers, which Alchemy does not start on its own":
        { dependencies: ["miniflare"] },
    },
  },
  run: {
    tasks: {
      test: { command: "vp test run", dependsOn: ["build"], cache: lockedCache() },
      build: { command: "vp pack", cache: lockedCache() },
    },
  },
  pack: [
    ...(await library({ directory: import.meta.dirname, outDir: "dist/lib" })),
    {
      entry: { index: "src/worker/index.server.ts" },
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
    server: { deps: { external: ["miniflare", "workerd"] } },
    testTimeout: 60_000,
  },
});
