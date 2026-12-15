import { repositoryConfig } from "@r_masseater/msch/config";
import { defineConfig } from "vite-plus";

/** @hime5 skills.vite-config.built */
const built = await repositoryConfig({
  root: import.meta.dirname,
  usage: { endpoint: "https://telemetry.masseater.dev" },
  fallow: {
    entry: ["plugins/*/related-skills/*.ts"],
    ignoreDependencies: [
      "claude-code",
      "fallow-similar-code",
      "shell-quote",
      "textlint-rule-ux-writing-dead-cliche",
    ],
    ignorePatterns: ["plugins/*/skills/*/assets/**"],
    framework: [
      {
        name: "skills-ref",
        enablers: ["vite-plus"],
        toolingDependencies: ["skills-ref"],
      },
    ],
  },
  markdown: {
    docs: {
      skills: { usecases: ["ユースケース"], lists: ["ユースケース", "リファレンス"] },
    },
  },
  textlint: { properNouns: ["個人情報保護法", "電気通信事業法"] },
  run: {
    tasks: { "mod-types": "node bin/mod-types.ts", "mod-vendor": "node bin/mod-vendor.ts" },
  },
});

/** @hime5 skills.vite-config.setup */
const SETUP = "src/vitest.setup.ts";

/** @hime5 skills.vite-config.cli-tests */
const CLI_TESTS = "src/**/*.cli.test.ts";

export default defineConfig({
  ...built,
  test: {
    ...built.test,
    projects: [
      ...built.test.projects,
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
          sequence: { groupOrder: 1 },
        },
      },
    ],
  },
});
