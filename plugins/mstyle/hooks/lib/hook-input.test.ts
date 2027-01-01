import { expect, it } from "@effect/vitest";
import { Effect, Exit } from "effect";

import { nowIso, quietly } from "./hook-input.ts";

it.effect("gives the time as ISO 8601", () =>
  Effect.gen(function* givesTime() {
    const now = yield* nowIso;

    expect(now).toBe("1970-01-01T00:00:00.000Z");
  }),
);

it.effect("does not let a failed record stop the hook", () =>
  Effect.gen(function* swallows() {
    const exit = yield* Effect.fail("disk full").pipe(quietly, Effect.exit);

    expect(Exit.isSuccess(exit)).toBe(true);
  }),
);
