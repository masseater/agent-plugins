import { Effect, Option } from "effect";

import { wake } from "#/wake/index.server.ts";
import type { Waker } from "#/wake/index.server.ts";

import type { Changed } from "./change.server.ts";

export const wakeAbout = (
  { before, seq }: Changed,
  notify: readonly string[],
): Effect.Effect<void, never, Waker> =>
  Option.match(seq, {
    onNone: () => Effect.void,
    onSome: (entry) => wake({ id: `entry_${entry}`, notify, project: before.request.project }),
  });
