import { expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";

import { readNotice } from "./read-notice.ts";

const bodyOf = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

it.effect("reads whom to wake from the body of a wake request", () =>
  Effect.gen(function* reads() {
    const sent = { id: "entry_7", notify: ["claude", "muse"], project: "chan_1" };
    const body = yield* bodyOf(sent);
    const notice = yield* readNotice(body);

    expect(notice).toStrictEqual(sent);
  }),
);

it.effect("refuses a request that names nobody to wake", () =>
  Effect.gen(function* refuses() {
    const body = yield* bodyOf({ id: "entry_7", notify: [], project: "chan_1" });
    const error = yield* readNotice(body).pipe(Effect.flip);

    expect(error.message).toContain("notify");
  }),
);
