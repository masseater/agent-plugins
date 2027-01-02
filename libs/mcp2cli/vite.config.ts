import { PACKAGE_JSON_FILE } from "@r_masseater/glossary";
import { cargoInputs } from "@r_masseater/msch/cargo-inputs";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { otlp } from "@r_masseater/workers-otel/vitest-otlp";
import { defineConfig } from "vite-plus";

/** @hime5 mcp2cli.vite-config.cargo-inputs */
const inputs = await cargoInputs({ directory: import.meta.dirname });

export default defineConfig({
  run: {
    tasks: {
      "cargo-test": {
        command: "cargo nextest run -p mcp2cli --locked --no-tests=pass",
        cache: { input: [...inputs], output: [] },
      },
      native: {
        command: "node bin/build-native.ts --mode dev",
        cache: { input: [...inputs, PACKAGE_JSON_FILE], output: ["native/mcp2cli.*"] },
      },
      "native:release": {
        command: "node bin/build-native.ts --mode release",
        cache: { input: [...inputs, PACKAGE_JSON_FILE], output: ["native/release/*"] },
      },
      build: { command: "vp pack", dependsOn: ["native"], cache: lockedCache() },
      test: { command: "vp test run", dependsOn: ["cargo-test", "native"], cache: lockedCache() },
      "release:linux": { command: "node bin/build-native.ts --mode asset", cache: false },
      "release:macos": { command: "node bin/build-native.ts --mode asset", cache: false },
      "release:windows": { command: "node bin/build-native.ts --mode asset", cache: false },
      "release:check:linux": { command: "node bin/check-release.ts", cache: false },
      "release:check:macos": { command: "node bin/check-release.ts", cache: false },
      "release:check:windows": { command: "node bin/check-release.ts", cache: false },
    },
  },
  pack: {
    entry: { main: "bin/mcp2cli.ts" },
    platform: "node",
    fixedExtension: true,
    publint: { strict: true },
  },
  plugins: [otlp()],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
