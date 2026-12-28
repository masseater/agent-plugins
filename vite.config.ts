import { defineConfig } from "@r_masseater/msch";
import { moduleTree, structure } from "@r_masseater/wism-rules";

/** @hime5 agent-plugins.vite-config.setup */
const SETUP = "src/vitest.setup.ts";

/** @hime5 agent-plugins.vite-config.cli-tests */
const CLI_TESTS = "src/**/*.cli.test.ts";

export default defineConfig({
  msch: {
    usage: { endpoint: "https://telemetry.masseater.dev" },
    comments: {
      allow: [{ files: ["libs/*/drizzle/**/*.sql"], text: "> statement-breakpoint" }],
    },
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
  wism: { extends: [structure({ kinds: [moduleTree({ paths: ["."] })] })] },
  fallow: { boundaries: { rules: [{ from: "plugins", allow: ["libs"] }] } },
  textlint: { filters: { allowlist: { allow: ["個人情報保護法", "電気通信事業法"] } } },
  run: {
    cache: { remote: { url: "https://task-cache.masseater.dev/projects" } },
    tasks: {
      "hook-bundle": { command: "node bin/hook-bundle.ts" },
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
