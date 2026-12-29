import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer, vi } from "@effect/vitest";
import { toJson } from "@r_masseater/quinvaro";
import { Effect, Option } from "effect";

import { recordHook } from "./record.ts";
import { sessionHook } from "./session.ts";
import { chatWakeOf, heard } from "./test-lines.ts";
import type { Place } from "./test-world.ts";
import {
  ask,
  inside,
  makeWorld,
  register,
  session,
  stop,
  storeAt,
  withSettings,
  write,
} from "./test-world.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.coordinator-test.project */
const PROJECT = "chan_first";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.coordinator-test.timeout */
const TIMEOUT = 60_000;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.coordinator-test.coordinator */
const COORDINATOR = { CLAUDE_CODE_TERMINAL_MCP_TOOLS: "Bash,mcp__hearthbot__start_thread" };

vi.stubEnv("GIT_ALLOW_PROTOCOL", "file");

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.coordinator-test.post */
const POST = {
  ...session,
  hook_event_name: "PostToolUse",
  tool_name: "mcp__hearthbot__post_message",
  tool_use_id: "call",
  tool_input: { text: "答え" },
  tool_response: "ok",
} as const;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.coordinator-test.stop */
const STOP = { ...session, hook_event_name: "Stop", stop_hook_active: false } as const;

const chat = Effect.fn(function* chat(place: Place) {
  yield* ask(place, chatWakeOf(place, "相談"));
  yield* recordHook.run(POST).pipe(inside(place));
  yield* sessionHook.run(STOP).pipe(inside(place));
});

layer(nodeServices, { excludeTestServices: true })("a coordinator", (test) => {
  test.effect("is told how to register a project that is not registered", () =>
    Effect.gen(function* asks() {
      const { placeOf } = yield* makeWorld();
      const place = withSettings(placeOf(PROJECT), COORDINATOR);
      const told = yield* ask(place, chatWakeOf(place, "相談"));

      expect(told).toContain("register-project");
      expect(told).toContain("保存先もまだ決まっていない");
    }),
  );

  test.effect("is told the storage that the owner chose", () =>
    Effect.gen(function* names() {
      const { placeOf } = yield* makeWorld();
      const place = withSettings(placeOf(PROJECT), COORDINATOR);
      yield* storeAt(place);
      const told = yield* ask(place, chatWakeOf(place, "相談"));

      expect(told).toContain("owner/store");
      expect(told).toContain("新しく作らず");
    }),
  );

  test.effect("is not asked to fix a thread that began before the storage was attached", () =>
    Effect.gen(function* waits() {
      const { placeOf } = yield* makeWorld();
      const place = withSettings(placeOf(PROJECT), COORDINATOR);
      yield* register(place);
      const reason = "fatal: could not read Username for 'https://github.com'";
      const failures = toJson({ count: 3, reason });
      yield* write(place, ".cpe-claude-project-expander/failures.json", failures);
      const told = yield* ask(place, chatWakeOf(place, "相談"));

      expect(told).not.toContain("理由:");
    }),
  );
});

layer(nodeServices, { excludeTestServices: true })(
  "a coordinator of a registered project",
  (test) => {
    test.effect("is asked to fix a save that failed three times, once every three failures", () =>
      Effect.gen(function* fixes() {
        const { placeOf } = yield* makeWorld();
        const place = withSettings(placeOf(PROJECT), COORDINATOR);
        yield* register(place);
        const failures = toJson({ count: 3, reason: "付いていない" });
        yield* write(place, ".cpe-claude-project-expander/failures.json", failures);
        const first = yield* ask(place, chatWakeOf(place, "相談"));
        const second = yield* ask(place, chatWakeOf(place, "続き"));

        expect(first).toContain("理由: 付いていない");
        expect(second).not.toContain("理由:");
      }),
    );

    test.effect(
      "leaves its chat for the next thread that stops",
      () =>
        Effect.gen(function* collects() {
          const { placeOf, stored } = yield* makeWorld();
          const thread = placeOf(PROJECT);
          const place = withSettings(thread, COORDINATOR);
          yield* register(place);
          yield* chat(place);
          const at = "2026-12-28T01:00:00.000Z";
          yield* stop(thread, heard(thread, { at, thread: "cmsg_a", text: "作って" }));
          const log = yield* stored(`project/${PROJECT}`, "threads/chat/log.md");

          expect(Option.getOrThrow(log)).toContain("相談");
          expect(Option.getOrThrow(log)).toContain("答え");
        }),
      TIMEOUT,
    );
  },
);
