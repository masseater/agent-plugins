import { library } from "@r_masseater/msch/library";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { plover } from "@r_masseater/plover/vite";
import { defineConfig } from "vite-plus";

/** @hime5 artifact-host.vite-config.viewer */
const VIEWER = `import Pages from "${import.meta.dirname}/dist/ssr/index.js";
export const viewerOf = (context, env) => {
  const pages = new Pages(context, env);
  return (request) => pages.fetch(request);
};`;

/** @hime5 artifact-host.vite-config.worker-parts */
const workerParts = {
  name: "artifact-host-worker-parts",
  load: {
    filter: { id: "**/src/worker/viewer.server.ts" },
    handler: (): string => VIEWER,
  },
  transform: {
    filter: { id: "**/src/worker/index.server.ts" },
    handler: (code: string): string => `${code}\nexport { ArtifactHostWorker as default };`,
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
      build: { command: ["vp build", "vp pack"], cache: lockedCache() },
    },
  },
  plugins: [plover()],
  pack: [
    ...(await library({ directory: import.meta.dirname, outDir: "dist/lib" })),
    {
      entry: { index: "src/worker/index.server.ts" },
      outDir: "dist/worker",
      platform: "neutral",
      dts: false,
      minify: true,
      plugins: [workerParts],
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
    server: { deps: { external: ["miniflare", "workerd"] } },
    testTimeout: 60_000,
  },
});
