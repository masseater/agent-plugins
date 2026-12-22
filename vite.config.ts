import { defineConfig } from "@r_masseater/msch";

/** @hime5 agent-plugins.vite-config.setup */
const SETUP = "src/vitest.setup.ts";

/** @hime5 agent-plugins.vite-config.cli-tests */
const CLI_TESTS = "src/**/*.cli.test.ts";

export default defineConfig({
  msch: { usage: { endpoint: "https://telemetry.masseater.dev" } },
  fallow: {
    framework: [
      {
        name: "plugin-tests",
        enablers: ["@r_masseater/msch"],
        entryPointRole: "test",
        entryPoints: ["plugins/**/*.test.ts"],
      },
    ],
    entry: ["plugins/*/related-skills/*.ts"],
    ignoreDependencies: [
      "claude-code",
      "fallow-similar-code",
      "shell-quote",
      "textlint-rule-ux-writing-dead-cliche",
    ],
    ignorePatterns: ["plugins/*/skills/*/assets/**"],
  },
  y8: {
    overrides: [
      {
        files: ["**/skills/*/SKILL.md"],
        rules: {
          "skill-md/usecases": ["error", { headings: ["ユースケース"] }],
          "skill-md/list-first": ["error", { lists: ["ユースケース", "リファレンス"] }],
        },
      },
    ],
  },
  textlint: { filters: { allowlist: { allow: ["個人情報保護法", "電気通信事業法"] } } },
  run: {
    cache: { remote: { url: "https://task-cache.masseater.dev/projects" } },
    tasks: {
      "mod-vendor": { command: "node bin/mod-vendor.ts" },
      "mod-types": { command: "node bin/mod-types.ts", cache: false },
    },
  },
  test: {
    projects: [
      {
        test: {
          name: "mods",
          include: ["src/**/*.test.ts"],
          exclude: [CLI_TESTS],
          setupFiles: [SETUP],
        },
      },
      {
        test: {
          name: "claude-cli",
          setupFiles: [SETUP],
          include: [CLI_TESTS],
          fileParallelism: false,
        },
      },
    ],
  },
});
