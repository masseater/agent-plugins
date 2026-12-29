import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer, vi } from "@effect/vitest";
import { Effect, Option, String as Str } from "effect";

import { continueProject } from "./lib/index.ts";
import { called, heard } from "./test-lines.ts";
import type { Place } from "./test-world.ts";
import {
  continuation,
  inside,
  makeWorld,
  read,
  register,
  removeFile,
  stop,
  storeAt,
  write,
} from "./test-world.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.project */
const PROJECT = "chan_first";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.branch */
const BRANCH = `project/${PROJECT}`;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.at */
const AT = "2026-12-28T01:00:00.000Z";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.later */
const LATER = "2026-12-28T02:00:00.000Z";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.timeout */
const TIMEOUT = 60_000;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.log */
const LOG = "telemetry/logs.jsonl";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.first-part */
const FIRST_PART = `files/${LOG}.cpe-parts/0000`;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.line */
const LINE = "2026-12-28T01:00:00.000Z claude_code.tool_result 計測のログの 1 行\n";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.many-lines */
const MANY_LINES = 160_000;

vi.stubEnv("GIT_ALLOW_PROTOCOL", "file");

const turn = (place: Place, at: string): readonly unknown[] =>
  heard(place, { at, thread: "cmsg_a", text: "続けて" });

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.logged-project */
const loggedProject = Effect.fn(function* loggedProject(text: string) {
  const { placeOf, stored } = yield* makeWorld();
  const place = placeOf(PROJECT);
  yield* register(place);
  yield* write(place, LOG, text);
  yield* stop(place, turn(place, AT));
  return { place, placeOf, stored };
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.large */
const LARGE = Str.repeat(MANY_LINES)(LINE);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.files-test.continued-project */
const continuedProject = Effect.gen(function* continuedProject() {
  const { placeOf, stored } = yield* loggedProject(LARGE);
  const second = placeOf("chan_second");
  yield* storeAt(second);
  yield* continueProject(continuation(PROJECT, second)).pipe(inside(second));
  return { second, stored };
});

layer(nodeServices, { excludeTestServices: true })(
  "a file that grows in the background",
  (test) => {
    test.effect(
      "is saved again although no tool names it",
      () =>
        Effect.gen(function* grows() {
          const { place, stored } = yield* loggedProject("一");
          yield* write(place, LOG, "一二");
          yield* stop(place, turn(place, LATER));
          const log = yield* stored(BRANCH, `files/${LOG}`);

          expect(log).toStrictEqual(Option.some("一二"));
        }),
      TIMEOUT,
    );
  },
);

layer(nodeServices, { excludeTestServices: true })("a file over 10 MB", (test) => {
  test.effect(
    "is saved in parts and comes back whole",
    () =>
      Effect.gen(function* splits() {
        const { second, stored } = yield* continuedProject;
        const whole = yield* stored(BRANCH, `files/${LOG}`);
        const part = yield* stored(BRANCH, FIRST_PART);
        const back = yield* read(second, LOG);

        expect(whole).toStrictEqual(Option.none());
        expect(Option.getOrThrow(part)).toContain(LINE);
        expect(Option.exists(back, (text) => text === LARGE)).toBe(true);
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("the parts of a large file", (test) => {
  test.effect(
    "go away when it shrinks",
    () =>
      Effect.gen(function* shrinks() {
        const { place, stored } = yield* loggedProject(LARGE);
        yield* write(place, LOG, "短い");
        yield* stop(place, turn(place, LATER));
        const short = yield* stored(BRANCH, `files/${LOG}`);
        const part = yield* stored(BRANCH, FIRST_PART);

        expect([short, part]).toStrictEqual([Option.some("短い"), Option.none()]);
      }),
    TIMEOUT,
  );

  test.effect(
    "go away when a tool deletes it",
    () =>
      Effect.gen(function* deletes() {
        const { place, stored } = yield* loggedProject(LARGE);
        yield* removeFile(place, LOG);
        const input = { command: `rm ${place.files}/${LOG}` };
        yield* stop(place, [
          ...turn(place, LATER),
          ...called({ at: LATER, name: "Bash", input, result: "" }),
        ]);
        const part = yield* stored(BRANCH, FIRST_PART);

        expect(part).toStrictEqual(Option.none());
      }),
    TIMEOUT,
  );
});
