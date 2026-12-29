import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, FileSystem, Option, pipe } from "effect";

import { called, heard } from "./test-lines.ts";
import { makeWorld, register, stop, write } from "./test-world.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.history-test.project */
const PROJECT = "chan_first";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.history-test.branch */
const BRANCH = `project/${PROJECT}`;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.history-test.at */
const AT = "2026-12-28T01:00:00.000Z";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.history-test.after */
const AFTER = "2026-12-28T01:05:00.000Z";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.history-test.timeout */
const TIMEOUT = 60_000;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.history-test.listed */
const LISTED = ["cmsg_part", "cmsg_full", "cmsg_never"];

const page = (thread: string, more: boolean): string =>
  toJson({
    thread_id: thread,
    messages: [{ id: `${thread}_1`, created_at: AT, author: "human", body: `${thread} の会話` }],
    has_more: more,
  });

const readBy = (thread: string, more: boolean): readonly unknown[] =>
  called({
    at: AT,
    name: "mcp__hearthbot__read_thread",
    input: { thread_id: thread },
    result: page(thread, more),
  });

const listing = (): readonly unknown[] => {
  const sessions = pipe(
    LISTED,
    Arr.map((thread) => ({ thread_id: thread, title: thread, last_activity_at: AT })),
  );
  return called({
    at: AT,
    name: "mcp__hearthbot__list_threads",
    input: {},
    result: toJson({ sessions }),
  });
};

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.history-test.registered */
const registered = Effect.gen(function* registered() {
  const { placeOf, stored } = yield* makeWorld();
  const place = placeOf(PROJECT);
  yield* register(place);
  const lines = heard(place, { at: AT, thread: "cmsg_a", text: "登録して" });
  return { place, stored, lines };
});

layer(nodeServices, { excludeTestServices: true })(
  "a thread older than the project's registration",
  (test) => {
    test.effect(
      "is listed with whether its conversation was read to the start",
      () =>
        Effect.gen(function* tells() {
          const { place, stored, lines } = yield* registered;
          const reads = [...readBy("cmsg_part", true), ...readBy("cmsg_full", false)];
          yield* stop(place, [...lines, ...listing(), ...reads]);
          const readme = yield* stored(BRANCH, "README.md");

          expect(Option.getOrThrow(readme)).toMatch(/cmsg_part .*古い分が無い/u);
          expect(Option.getOrThrow(readme)).toMatch(/cmsg_full .*全部ある/u);
          expect(Option.getOrThrow(readme)).toMatch(/cmsg_never .*読んでいない/u);
        }),
      TIMEOUT,
    );
  },
);

layer(nodeServices, { excludeTestServices: true })("a conversation read by a subagent", (test) => {
  test.effect(
    "is saved whole from the file that holds the long result",
    () =>
      Effect.gen(function* keeps() {
        const { place, stored, lines } = yield* registered;
        const fs = yield* FileSystem.FileSystem;
        const file = yield* fs.makeTempFileScoped();
        yield* fs.writeFileString(file, page("cmsg_part", false));
        const result = `<persisted-output>\nOutput too large (50KB). Full output saved to: ${file}\n\nPreview`;
        const name = "mcp__hearthbot__read_thread";
        const agent = called({ at: AT, name, input: {}, result });
        yield* stop(
          place,
          [...lines, ...called({ at: AFTER, name: "Agent", input: {}, result: "済み" })],
          agent,
        );
        const history = yield* stored(BRANCH, "threads/cmsg_part/history.jsonl");

        expect(Option.getOrThrow(history)).toContain("cmsg_part の会話");
      }),
    TIMEOUT,
  );
});

layer(nodeServices, { excludeTestServices: true })("a tool call of a subagent", (test) => {
  test.effect(
    "is left out while the subagent is still ahead of the thread, and saved in the next turn",
    () =>
      Effect.gen(function* waits() {
        const { place, stored, lines } = yield* registered;
        const agent = called({
          at: AFTER,
          name: "Bash",
          input: { command: "date" },
          result: "月曜",
        });
        yield* stop(place, lines, agent);
        const early = yield* stored(BRANCH, "threads/cmsg_a/log.md");
        yield* write(place, "score.md", "メロディ");
        const next = called({
          at: "2026-12-28T02:00:00.000Z",
          name: "Read",
          input: {},
          result: "",
        });
        yield* stop(place, [...lines, ...next], agent);
        const late = yield* stored(BRANCH, "threads/cmsg_a/log.md");

        expect(Option.getOrThrow(early)).not.toContain("Bash");
        expect(Option.getOrThrow(late)).toContain("Bash 1 回");
      }),
    TIMEOUT,
  );
});
