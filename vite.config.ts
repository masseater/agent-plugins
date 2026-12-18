import { repositoryConfig } from "@r_masseater/msch/config";
import { Option } from "effect";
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
  },
  markdown: {
    docs: {
      skills: { usecases: ["ユースケース"], lists: ["ユースケース", "リファレンス"] },
    },
  },
  textlint: { properNouns: ["個人情報保護法", "電気通信事業法"] },
  run: {
    remoteCache: "https://task-cache.masseater.dev/projects",
    tasks: { "mod-vendor": "node bin/mod-vendor.ts" },
  },
});

/** @hime5 skills.vite-config.built-tasks */
const BUILT_TASKS = Option.fromNullishOr(built.run).pipe(
  Option.flatMapNullishOr((run) => run.tasks),
  Option.getOrElse(() => ({})),
);

/** @hime5 skills.vite-config.built-projects */
const BUILT_PROJECTS = Option.fromNullishOr(built.test).pipe(
  Option.flatMapNullishOr((test) => test.projects),
  Option.getOrElse(() => []),
);

/** @hime5 skills.vite-config.setup */
const SETUP = "src/vitest.setup.ts";

/** @hime5 skills.vite-config.cli-tests */
const CLI_TESTS = "src/**/*.cli.test.ts";

export default defineConfig({
  ...built,
  run: {
    ...built.run,
    tasks: {
      ...BUILT_TASKS,
      "mod-types": { command: "node bin/mod-types.ts", cache: false },
    },
  },
  test: {
    ...built.test,
    projects: [
      ...BUILT_PROJECTS,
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
