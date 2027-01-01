import { Array as Arr, Effect } from "effect";

import type { Database } from "#/store/index.server.ts";

import { readReplies } from "./read-replies.server.ts";
import { readRequests } from "./read-requests.server.ts";

const hasMail = (as: string): Effect.Effect<boolean, never, Database> =>
  readRequests({ as }).pipe(
    Effect.map(({ waiting, held }) => Arr.isReadonlyArrayNonEmpty([...waiting, ...held])),
    Effect.catchTag("Refused", () => Effect.succeed(false)),
  );

const hasReplies = (as: string): Effect.Effect<boolean, never, Database> =>
  readReplies({ as }).pipe(
    Effect.map(({ requests }) => Arr.isReadonlyArrayNonEmpty(requests)),
    Effect.catchTag("Refused", () => Effect.succeed(false)),
  );

export const hasUnread = Effect.fn(function* hasUnread(member: string) {
  const mail = yield* hasMail(member);
  if (mail) {
    return true;
  }
  return yield* hasReplies(member);
});
