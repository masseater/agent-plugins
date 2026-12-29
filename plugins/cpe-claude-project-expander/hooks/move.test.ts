import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer, vi } from "@effect/vitest";
import { Effect, Option } from "effect";

import { continueProject, nowIso } from "./lib/index.ts";
import { called, heard, remembered, wakeOf } from "./test-lines.ts";
import {
  ask,
  continuation,
  inside,
  makeWorld,
  read,
  register,
  stop,
  write,
  storeAt,
} from "./test-world.ts";
import type { Place } from "./test-world.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.move-test.first */
const FIRST = "chan_first";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.move-test.branch */
const BRANCH = `project/${FIRST}`;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.move-test.timeout */
const TIMEOUT = 60_000;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.move-test.own */
const OWN = ".cpe-claude-project-expander";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.move-test.wake */
const WAKE = { thread: "cmsg_b", text: "続けて" };

vi.stubEnv("GIT_ALLOW_PROTOCOL", "file");

const moveTo = Effect.fn(function* moveTo(place: Place) {
  return yield* continueProject(continuation(FIRST, place)).pipe(inside(place));
});

const savedAs = Effect.fn(function* savedAs(place: Place, thread: string, text: string) {
  const at = yield* nowIso;
  yield* write(place, "score.md", text);
  yield* stop(place, [
    ...heard(place, { at, thread, text }),
    ...called({
      at,
      name: "Write",
      input: { file_path: `${place.files}/score.md` },
      result: "ok",
    }),
    ...remembered(at, text),
  ]);
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.move-test.moved-project */
const movedProject = Effect.gen(function* movedProject() {
  const { placeOf, stored } = yield* makeWorld();
  const first = placeOf(FIRST);
  const second = placeOf("chan_second");
  yield* register(first);
  yield* storeAt(second);
  yield* savedAs(first, "cmsg_a", "一番");
  const report = yield* moveTo(second);
  return { first, second, stored, report };
});

layer(nodeServices, { excludeTestServices: true })("a project that moved", (test) => {
  test.effect(
    "finds its files, memory and unfinished threads in the new place",
    () =>
      Effect.gen(function* arrives() {
        const { second, report } = yield* movedProject;
        const score = yield* read(second, "score.md");
        const log = yield* read(second, `${OWN}/restore/threads/cmsg_a/log.md`);

        expect(report.name).toBe("曲作り");
        expect(report.memory).toStrictEqual(["memory/channel_private/a.md"]);
        expect(report.unfinished).not.toStrictEqual([]);
        expect(score).toStrictEqual(Option.some("一番"));
        expect(Option.getOrThrow(log)).toContain("一番");
      }),
    TIMEOUT,
  );

  test.effect(
    "stops in the old place",
    () =>
      Effect.gen(function* stops() {
        const { first, stored } = yield* movedProject;
        yield* savedAs(first, "cmsg_b", "古い");
        const told = yield* ask(first, wakeOf(first, WAKE));
        const log = yield* stored(BRANCH, "threads/cmsg_b/log.md");
        const score = yield* stored(BRANCH, "files/score.md");

        expect(told).toContain("chan_second");
        expect(told).toContain("へ移った");
        expect(log).toStrictEqual(Option.none());
        expect(score).toStrictEqual(Option.some("一番"));
      }),
    TIMEOUT,
  );
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.move-test.returned-project */
const returnedProject = Effect.gen(function* returnedProject() {
  const { first, second, stored } = yield* movedProject;
  yield* savedAs(second, "cmsg_c", "二番");
  yield* moveTo(first);
  return { first, stored };
});

layer(nodeServices, { excludeTestServices: true })("a project that came back", (test) => {
  test.effect(
    "holds what the other place added",
    () =>
      Effect.gen(function* returns() {
        const { first, stored } = yield* returnedProject;
        const memory = yield* stored(BRANCH, "memory/channel_private/a.md");
        const score = yield* read(first, "score.md");
        const replaced = yield* read(first, `${OWN}/replaced/score.md`);
        const told = yield* ask(first, wakeOf(first, WAKE));

        expect(memory).toStrictEqual(Option.some("二番"));
        expect(score).toStrictEqual(Option.some("二番"));
        expect(replaced).toStrictEqual(Option.some("一番"));
        expect(told).not.toContain("へ移った");
      }),
    TIMEOUT,
  );
});
