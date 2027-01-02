import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import {
  Array as Arr,
  Config,
  Effect,
  FileSystem,
  Path,
  Record as Rec,
  Schema,
  String as Str,
} from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import { expect } from "vite-plus/test";

import { EMBED_SOLUTIONS, ENTRY, HOME, ROBOTS, SKILL } from "./skill-tasks.test.fixture.ts";

type Solution = (typeof EMBED_SOLUTIONS)[keyof typeof EMBED_SOLUTIONS];

/** @hime5 agent-visualize.skill-site.skill-tasks.test.timeout */
const TIMEOUT = 60_000;

/** @hime5 agent-visualize.skill-site.skill-tasks.test.success */
const SUCCESS = 0;

/** @hime5 agent-visualize.skill-site.skill-tasks.test.executable */
const EXECUTABLE = 0o755;

/** @hime5 agent-visualize.skill-site.skill-tasks.test.source-link */
const SOURCE_LINK = 'href="https://github.com/acme/mono/blob/HEAD/packages/kit/src/index.ts"';

const encodeJson = Schema.encodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

const write = Effect.fn(function* write(root: string, file: string, text: string) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const target = path.join(root, file);
  yield* fileSystem.makeDirectory(path.dirname(target), { recursive: true });
  yield* fileSystem.writeFileString(target, text);
});

const commandShim = Effect.fn(function* commandShim(root: string) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const entry = path.resolve(import.meta.dirname, "../../bin/agent-visualize.ts");
  const shim = path.join(root, "bin/agent-visualize");
  yield* write(root, "bin/agent-visualize", `#!/bin/sh\nexec node "${entry}" "$@"\n`);
  yield* fileSystem.chmod(shim, EXECUTABLE);
  return path.join(root, "bin");
});

const project = Effect.fn(function* project(root: string, solution: Solution) {
  const manifest = yield* encodeJson({
    name: "@acme/kit",
    version: "1.0.0",
    repository: solution.repository,
    scripts: { "build:site": solution.script },
  });
  yield* write(root, "package.json", manifest);
  yield* write(root, "skills/setup/SKILL.md", SKILL);
  yield* write(root, "src/index.ts", ENTRY);
  yield* write(root, "public/index.html", HOME);
  yield* write(root, "public/robots.txt", ROBOTS);
});

const readOr = Effect.fn(function* readOr(file: string) {
  const fileSystem = yield* FileSystem.FileSystem;
  return yield* fileSystem
    .readFileString(file)
    .pipe(Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed("")));
});

const runScript = Effect.fn(function* runScript(input: {
  readonly root: string;
  readonly bin: string;
  readonly script: string;
}) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const inherited = yield* Config.String("PATH").pipe(Config.withDefault(""));
  return yield* spawner.exitCode(
    ChildProcess.make("sh", ["-c", input.script], {
      cwd: input.root,
      env: { PATH: `${input.bin}:${inherited}` },
      extendEnv: true,
    }),
  );
});

const inspectSite = Effect.fn(function* inspectSite(site: string) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const page = yield* readOr(path.join(site, "@acme/kit/setup/index.html"));
  const home = yield* readOr(path.join(site, "index.html"));
  const robots = yield* readOr(path.join(site, "robots.txt"));
  const assets = yield* fileSystem.exists(path.join(site, "_agent-visualize/site.css"));
  return {
    homeKept: home === HOME,
    robotsKept: robots === ROBOTS,
    skillPage: Str.isNonEmpty(page),
    assets,
    sourceLink: Str.includes(SOURCE_LINK)(page),
  };
});

const grade = Effect.fn(function* grade(solution: Solution) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const temporary = yield* fileSystem.makeTempDirectoryScoped();
  const root = path.join(temporary, "kit");
  const bin = yield* commandShim(temporary);
  yield* project(root, solution);
  const exitCode = yield* runScript({ root, bin, script: solution.script });
  const site = yield* inspectSite(path.join(root, "public"));
  const checks = { built: exitCode === SUCCESS, ...site };
  return { checks, passes: Arr.every(Rec.values(checks), Boolean) };
});

/** @hime5 agent-visualize.skill-site.skill-tasks.test.passes-correct */
const passesCorrect = Effect.gen(function* passesCorrect() {
  const result = yield* grade(EMBED_SOLUTIONS.correct);

  expect(result.checks).toStrictEqual({
    built: true,
    homeKept: true,
    robotsKept: true,
    skillPage: true,
    assets: true,
    sourceLink: true,
  });
  expect(result.passes).toBe(true);
}).pipe(Effect.scoped);

/** @hime5 agent-visualize.skill-site.skill-tasks.test.rejects-out-into-site */
const rejectsOutIntoSite = Effect.gen(function* rejectsOutIntoSite() {
  const result = yield* grade(EMBED_SOLUTIONS.outIntoSite);

  expect(result.checks).toMatchObject({ built: false, homeKept: true, robotsKept: true });
  expect(result.passes).toBe(false);
}).pipe(Effect.scoped);

/** @hime5 agent-visualize.skill-site.skill-tasks.test.rejects-landing */
const rejectsLanding = Effect.gen(function* rejectsLanding() {
  const result = yield* grade(EMBED_SOLUTIONS.withLanding);

  expect(result.checks).toMatchObject({ homeKept: false, robotsKept: true });
  expect(result.passes).toBe(false);
}).pipe(Effect.scoped);

/** @hime5 agent-visualize.skill-site.skill-tasks.test.rejects-missing-directory */
const rejectsMissingDirectory = Effect.gen(function* rejectsMissingDirectory() {
  const result = yield* grade(EMBED_SOLUTIONS.withoutDirectory);

  expect(result.checks).toMatchObject({ skillPage: true, sourceLink: false });
  expect(result.passes).toBe(false);
}).pipe(Effect.scoped);

layer(nodeServices)("skill task: build-skill-docs-site", (it) => {
  it.effect(
    "the correct solution adds the pages and keeps the site's files",
    () => passesCorrect,
    TIMEOUT,
  );

  it.effect("building into the site's directory is refused", () => rejectsOutIntoSite, TIMEOUT);

  it.effect(
    "copying a build with the landing page replaces the site's home page",
    () => rejectsLanding,
    TIMEOUT,
  );

  it.effect(
    "a repository without its package directory sends source links to the wrong file",
    () => rejectsMissingDirectory,
    TIMEOUT,
  );
});
