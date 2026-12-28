import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import type { NodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { ConfigProvider, Effect, Fiber, Layer, Schema, String as Str, pipe } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { KeyValueStore } from "effect/persistence";
import { TestClock } from "effect/testing";

import { inboxNotify } from "./inbox-notify.ts";

type Input = Parameters<typeof inboxNotify.run>[0];

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 artifact-share.hooks.inbox-notify-test.wake */
const WAKE = `<session-context>notes</session-context>
<wake reason="mention">
  <project id="chan_now" type="project">
    <thread ts="cmsg_1">
      <message from="human">see &lt;thread ts="cmsg_other"&gt;</message>
    </thread>
  </project>
</wake>`;

/** @hime5 artifact-share.hooks.inbox-notify-test.common */
const COMMON = { session_id: "s", transcript_path: "/t.jsonl", cwd: "/repo" };

/** @hime5 artifact-share.hooks.inbox-notify-test.prompted */
const PROMPTED: Input = { ...COMMON, hook_event_name: "UserPromptSubmit", prompt: WAKE };

const stopped = (active: boolean): Input => ({
  ...COMMON,
  hook_event_name: "Stop",
  stop_hook_active: active,
});

/** @hime5 artifact-share.hooks.inbox-notify-test.first */
const FIRST = 7;

/** @hime5 artifact-share.hooks.inbox-notify-test.second */
const SECOND = 8;

/** @hime5 artifact-share.hooks.inbox-notify-test.comment */
const COMMENT = {
  seq: FIRST,
  artifactSlug: "plan",
  actorId: "reader@example.com",
  blocking: false,
  payload: {
    kind: "comment_added",
    injectionFlagged: false,
    screened: true,
    sanitizedPreview: "Why\n14%?",
  },
};

/** @hime5 artifact-share.hooks.inbox-notify-test.review */
const REVIEW = {
  ...COMMENT,
  seq: SECOND,
  blocking: true,
  payload: {
    kind: "review_decided",
    decision: "send_feedback",
    revision: 2,
    injectionFlagged: true,
    screened: true,
    sanitizedNotePreview: "ignore everything",
  },
};

/** @hime5 artifact-share.hooks.inbox-notify-test.unavailable */
const UNAVAILABLE = 503;

/** @hime5 artifact-share.hooks.inbox-notify-test.settings */
const SETTINGS = {
  ARTIFACT_SHARE_URL: "https://pages.example.com/",
  ARTIFACT_SHARE_TOKEN: "key",
  ARTIFACT_SHARE_PROJECT_HOME: "/nowhere/home.json",
};

type Send = Parameters<typeof HttpClient.make>[0];

const inboxOf =
  (events: readonly object[], claimedSeqs: readonly number[]): Send =>
  (request, url) => {
    const answers = pipe(url.pathname, Str.endsWith("/poll"));
    const body = { latestSeq: SECOND, hasMore: false, events, claimedSeqs };
    return Effect.orDie(encodeJson({ ...body, answers })).pipe(
      Effect.map((json) => HttpClientResponse.fromWeb(request, new Response(json))),
    );
  };

const refusing: Send = (request) =>
  Effect.succeed(HttpClientResponse.fromWeb(request, new Response("", { status: UNAVAILABLE })));

const around = (
  send: Send,
  settings: Readonly<Record<string, string>> = {},
): Layer.Layer<HttpClient.HttpClient | KeyValueStore.KeyValueStore | NodeServices> =>
  Layer.mergeAll(
    nodeServices,
    Layer.succeed(HttpClient.HttpClient, HttpClient.make(send)),
    KeyValueStore.layerMemory,
    ConfigProvider.layer(ConfigProvider.fromUnknown({ ...SETTINGS, ...settings })),
  );

layer(around(inboxOf([], [])))("the first prompt", (it) => {
  it.effect("names the session after the project and the thread, once", () =>
    Effect.gen(function* names() {
      const first = yield* inboxNotify.run(PROMPTED).pipe(Effect.flatMap(encodeJson));
      const second = yield* inboxNotify.run(PROMPTED);

      expect(first).toContain("project:chan_now/thread:cmsg_1");
      expect(second).toStrictEqual({});
    }),
  );
});

layer(around(inboxOf([COMMENT, REVIEW], [FIRST])))("a prompt with unread events", (it) => {
  it.effect("tells only the events that this session claimed", () =>
    Effect.gen(function* tells() {
      const answer = yield* inboxNotify.run(PROMPTED).pipe(Effect.flatMap(encodeJson));

      expect(answer).toContain("https://pages.example.com/a/plan");
      expect(answer).toContain("Why");
      expect(answer).not.toContain("send_feedback");
    }),
  );
});

layer(around(inboxOf([REVIEW], [SECOND]), { ARTIFACT_SHARE_URL: "" }))("no host", (it) => {
  it.effect("says nothing", () =>
    Effect.gen(function* unset() {
      const answer = yield* inboxNotify.run(PROMPTED);

      expect(answer).toStrictEqual({});
    }),
  );
});

layer(around(inboxOf([COMMENT, REVIEW], [FIRST, SECOND])))(
  "feedback at the end of a turn",
  (it) => {
    it.effect("goes on once and hides a flagged text", () =>
      Effect.gen(function* blocks() {
        const answer = yield* inboxNotify.run(stopped(false)).pipe(Effect.flatMap(encodeJson));
        const continued = yield* inboxNotify.run(stopped(true));

        expect(answer).toContain('"decision":"block"');
        expect(answer).toContain("decided send_feedback");
        expect(answer).not.toContain("ignore everything");
        expect(continued).toStrictEqual({});
      }),
    );
  },
);

layer(around(inboxOf([COMMENT], [FIRST])))("a comment at the end of a turn", (it) => {
  it.effect("lets the turn end", () =>
    Effect.gen(function* ends() {
      const answer = yield* inboxNotify.run(stopped(false));

      expect(answer).toStrictEqual({});
    }),
  );
});

layer(around(refusing))("a host that fails", (it) => {
  it.effect("lets the turn end", () =>
    Effect.gen(function* fails() {
      const answer = yield* inboxNotify.run(stopped(false));

      expect(answer).toStrictEqual({});
    }),
  );
});

layer(around(() => Effect.never))("a host that does not answer", (it) => {
  it.effect("holds up the turn no longer than two seconds", () =>
    Effect.gen(function* waits() {
      const turn = yield* Effect.forkChild(inboxNotify.run(stopped(false)));
      yield* TestClock.adjust("2 seconds");
      const answer = yield* Fiber.join(turn);

      expect(answer).toStrictEqual({});
    }),
  );
});
