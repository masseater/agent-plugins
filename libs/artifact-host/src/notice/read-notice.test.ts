import { expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";

import { readNotice } from "./read-notice.ts";

/** @hime5 artifact-host.notice.read-notice-test.event */
const EVENT = {
  seq: 7,
  artifactSlug: "plan",
  actorId: "reader",
  createdAt: "2026-12-28T00:00:00.000Z",
  blocking: true,
  payload: {
    kind: "ask_answered",
    decisionId: "d",
    questionKey: "layout",
    sanitizedAnswer: "list",
    injectionFlagged: false,
    screened: true,
  },
};

const bodyOf = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

it.effect("reads whom to wake from the body of a webhook request", () =>
  Effect.gen(function* reads() {
    const body = yield* bodyOf({ id: "evt_7", notify: ["project:one"], event: EVENT });
    const notice = yield* readNotice(body);

    expect(notice).toMatchObject({ id: "evt_7", notify: ["project:one"], event: EVENT });
  }),
);

it.effect("refuses a request that names nobody to wake", () =>
  Effect.gen(function* refuses() {
    const body = yield* bodyOf({ id: "evt_7", notify: [], event: EVENT });
    const error = yield* Effect.flip(readNotice(body));

    expect(error.message).toContain("notify");
  }),
);
