import { defineConfig } from "vite-plus";

export default defineConfig({
  run: {
    tasks: {
      verify: { command: [], dependsOn: ["hook-bundle", "mod-vendor"] },
      "hook-bundle": { command: "node bin/hook-bundle.ts" },
      "mod-vendor": { command: "node bin/mod-vendor.ts" },
      "mod-types": { command: "node bin/mod-types.ts", cache: false },
    },
  },
  test: {
    include: ["src/**/*.test.ts"],
    setupFiles: ["./src/vitest.setup.ts"],
    fileParallelism: false,
  },
});
