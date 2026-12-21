import { repositoryConfig } from "@r_masseater/msch/config";
import { Option } from "effect";
import { defineConfig } from "vite-plus";

/** @hime5 agent-plugins.vite-config.setup */
const SETUP = "src/vitest.setup.ts";

/** @hime5 agent-plugins.vite-config.cli-tests */
const CLI_TESTS = "src/**/*.cli.test.ts";

/** @hime5 agent-plugins.vite-config.built */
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
    typeAware: { apiEntryPoints: ["vite.config.ts"] },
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
  testProjects: [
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
});

/** @hime5 agent-plugins.vite-config.built-tasks */
const BUILT_TASKS = Option.fromNullishOr(built.run).pipe(
  Option.flatMapNullishOr((run) => run.tasks),
  Option.getOrElse(() => ({})),
);

export default defineConfig({
  ...built,
  run: {
    ...built.run,
    tasks: {
      ...BUILT_TASKS,
      "mod-types": { command: "node bin/mod-types.ts", cache: false },
    },
  },
});
