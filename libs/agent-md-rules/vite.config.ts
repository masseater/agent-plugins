import { library } from "@r_masseater/msch/library";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { defineConfig } from "vite-plus";

export default defineConfig({
  presets: {
    oracles: true,
  },
  run: {
    tasks: {
      test: {
        command: "vp test run",
        cache: lockedCache(),
      },
      build: { command: "vp pack", cache: lockedCache() },
    },
  },
  pack: await library({ directory: import.meta.dirname }),
  test: { include: ["src/**/*.test.ts"], pool: "threads", testTimeout: 60_000 },
});
