import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer, vi } from "@effect/vitest";
import { toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, FileSystem, Option } from "effect";

import { called, heard, remembered, wakeOf } from "./test-lines.ts";
import type { Place } from "./test-world.ts";
import { ask, failure, makeWorld, register, stop, withSettings, write } from "./test-world.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.project */
const PROJECT = "chan_first";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.branch */
const BRANCH = `project/${PROJECT}`;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.at */
const AT = "2026-12-28T01:00:00.000Z";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.timeout */
const TIMEOUT = 60_000;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.secret */
const SECRET = ["ghp", "aB3dE5fG7hJ9kL1mN2pQ4rS6tU8vW0xY2zA4"].join("_");
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.threads */
const THREADS = ["cmsg_a", "cmsg_b", "cmsg_c"];
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.own */
const OWN = ".cpe-claude-project-expander";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.no-access */
const NO_ACCESS = "ext::sh -c echo% could% not% read% Username% >&2;% exit% 1 ";

vi.stubEnv("GIT_ALLOW_PROTOCOL", "file:ext");

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.saved-project */
const savedProject = Effect.gen(function* savedProject() {
  const { placeOf, stored } = yield* makeWorld();
  const place = placeOf(PROJECT);
  yield* register(place);
  yield* write(place, "score.md", `メロディ ${SECRET}`);
  const post = { name: "mcp__hearthbot__post_message", input: { text: "直した" }, result: "ok" };
  yield* stop(place, [
    ...heard(place, { at: AT, thread: "cmsg_a", text: `直して ${SECRET}` }),
    ...called({ at: AT, name: "Bash", input: { command: "date" }, result: `月曜 ${SECRET}` }),
    ...called({ at: AT, ...post }),
    ...remembered(AT, "覚えた"),
  ]);
  return { place, stored };
});

const stopAs = (place: Place, thread: string): ReturnType<typeof stop> =>
  stop(place, heard(place, { at: AT, thread, text: thread }));

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.save-test.broken-project */
const brokenProject = Effect.gen(function* brokenProject() {
  const { placeOf, stored } = yield* makeWorld();
  const place = placeOf(PROJECT);
  yield* register(place);
  yield* write(place, `${OWN}/failures.json`, "{");
  yield* write(place, `${OWN}/waiting-memory.json`, "{");
  return { place, stored };
});

layer(nodeServices, { excludeTestServices: true })("a thread that stops", (test) => {
  test.effect(
    "leaves its log, calls, memory and files in the repository",
    () =>
      Effect.gen(function* saves() {
        const { place, stored } = yield* savedProject;
        const log = yield* stored(BRANCH, "threads/cmsg_a/log.md");
        const calls = yield* stored(BRANCH, "threads/cmsg_a/turns/20261228T010000000Z.jsonl");
        const memory = yield* stored(BRANCH, "memory/channel_private/a.md");
        const reason = yield* failure(place);

        expect(reason).toBe("");
        expect(Option.getOrThrow(log)).toContain("**dana**");
        expect(Option.getOrThrow(log)).toContain("直した");
        expect(Option.getOrThrow(calls)).toContain("月曜");
        expect(memory).toStrictEqual(Option.some("覚えた"));
      }),
    TIMEOUT,
  );

  test.effect(
    "lists the project by its name and hides the secrets",
    () =>
      Effect.gen(function* hides() {
        const { stored } = yield* savedProject;
        const index = yield* stored("main", "README.md");
        const score = yield* stored(BRANCH, "files/score.md");
        const log = yield* stored(BRANCH, "threads/cmsg_a/log.md");
        const calls = yield* stored(BRANCH, "threads/cmsg_a/turns/20261228T010000000Z.jsonl");

        expect(Option.getOrThrow(index)).toContain("曲作り");
        expect(Option.getOrThrow(score)).toContain("メロディ");
        expect(toJson([index, score, log, calls])).not.toContain(SECRET);
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("threads that stop together", (test) => {
  test.effect(
    "keeps the turn of every thread",
    () =>
      Effect.gen(function* races() {
        const { placeOf, stored } = yield* makeWorld();
        yield* register(placeOf(PROJECT));
        yield* Effect.forEach(THREADS, (thread) => stopAs(placeOf(PROJECT, thread), thread), {
          concurrency: "unbounded",
          discard: true,
        });
        const logs = yield* Effect.forEach(
          THREADS,
          (thread) => stored(BRANCH, `threads/${thread}/log.md`),
          { concurrency: 1 },
        );

        expect(Arr.getSomes(logs)).toHaveLength(THREADS.length);
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("a session with nothing to save", (test) => {
  test.effect("leaves the files alone outside a project", () =>
    Effect.gen(function* outside() {
      const fs = yield* FileSystem.FileSystem;
      const { placeOf } = yield* makeWorld();
      const place = withSettings(placeOf(PROJECT), { CLAUDE_CODE_PROJECTS_SESSION: "0" });
      yield* stop(place, heard(place, { at: AT, thread: "cmsg_a", text: "作って" }));
      const touched = yield* fs.exists(place.files);

      expect(touched).toBe(false);
    }),
  );

  test.effect("does not fail on broken files", () =>
    Effect.gen(function* broken() {
      const { place, stored } = yield* brokenProject;
      yield* stop(place, ["{", { type: "user", message: { content: "<wake><project>" } }]);
      const readme = yield* stored(BRANCH, "README.md");
      yield* write(place, `${OWN}/home.json`, "{");
      const told = yield* ask(place, wakeOf(place, { thread: "cmsg_a", text: "作って" }));

      expect(readme).toStrictEqual(Option.none());
      expect(told).not.toContain(PROJECT);
    }),
  );
});

layer(nodeServices, { excludeTestServices: true })("a thread without access", (test) => {
  test.effect(
    "leaves its log for a later thread and counts no failure",
    () =>
      Effect.gen(function* waits() {
        const { placeOf, stored } = yield* makeWorld();
        const place = placeOf(PROJECT);
        yield* register(place);
        yield* stopAs(withSettings(place, { CLAUDE_PROJECT_EXPANDER_GIT: NO_ACCESS }), "cmsg_a");
        const reason = yield* failure(place);
        yield* stopAs(place, "cmsg_b");
        const after = yield* stored(BRANCH, "threads/cmsg_a/log.md");

        expect(reason).toBe("");
        expect(Option.getOrThrow(after)).toContain("cmsg_a");
      }),
    TIMEOUT,
  );
});
