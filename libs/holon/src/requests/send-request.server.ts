import { and, asc, eq, ne } from "drizzle-orm";
import { Array as Arr, Effect, Option, pipe } from "effect";

import { ROLE_KIND, State } from "#/contract/index.ts";
import type { SendRequestInput, SendRequestOutput } from "#/contract/index.ts";
import { attempts, isOpen, now, query, requests } from "#/store/index.server.ts";
import type { Database, RequestRow } from "#/store/index.server.ts";
import { wake } from "#/wake/index.server.ts";

import { callerOf } from "./caller.server.ts";
import { destinationOf, requireRoom } from "./destination.server.ts";
import type { Destination } from "./destination.server.ts";
import { preview } from "./view.server.ts";

/** @hime5 holon.requests.send-request.unfinished-shown */
const UNFINISHED_SHOWN = 20;

/** @hime5 holon.requests.send-request.source */
export type Source = Readonly<{ verifiedSender: string; client?: string | undefined }>;

type Input = typeof SendRequestInput.Type;

const earlierRequest = ({
  as,
  key,
}: Input): Effect.Effect<Option.Option<RequestRow>, never, Database> =>
  Option.match(Option.fromUndefinedOr(key), {
    onNone: () => Effect.succeedNone,
    onSome: (given) =>
      query((db) =>
        db
          .select()
          .from(requests)
          .where(and(eq(requests.director, as), eq(requests.key, given))),
      ).pipe(Effect.map(Arr.head)),
  });

const unfinishedBeside = Effect.fn(function* unfinishedBeside({ id, project }: RequestRow) {
  if (project === null) {
    return [];
  }
  const rows = yield* query((db) =>
    db
      .select({ id: requests.id, text: requests.text, holder: attempts.member })
      .from(requests)
      .leftJoin(
        attempts,
        and(
          eq(attempts.requestId, requests.id),
          eq(attempts.number, requests.attempt),
          ne(requests.state, State.enums.queued),
        ),
      )
      .where(and(eq(requests.project, project), ne(requests.id, id), isOpen))
      .orderBy(asc(requests.id))
      .limit(UNFINISHED_SHOWN),
  );
  return pipe(
    rows,
    Arr.map((row) => ({ ...row, text: preview(row.text) })),
  );
});

const saved = Effect.fn(function* saved(
  input: Input,
  { role, member }: Destination,
  source: Source,
) {
  const createdAt = yield* now;
  const { as: director, text } = input;
  return yield* query((db) =>
    db
      .insert(requests)
      .values({
        ...source,
        director,
        text,
        role,
        createdAt,
        member: Option.getOrNull(member),
        state: State.enums.queued,
        directorUrl: input.url,
        project: input.project,
        key: input.key,
      })
      .onConflictDoNothing({ target: [requests.director, requests.key] })
      .returning(),
  ).pipe(Effect.map(Arr.head));
});

const created = Effect.fn(function* created(input: Input, source: Source) {
  const destination = yield* destinationOf(input);
  yield* requireRoom(destination.role);
  const row = yield* saved(input, destination, source);
  yield* Option.match(row, {
    onNone: () => Effect.void,
    onSome: ({ id, project }) => wake({ id: `request_${id}`, notify: destination.notify, project }),
  });
  return row;
});

export const sendRequest = Effect.fn(function* sendRequest(input: Input, source: Source) {
  yield* callerOf(input.as, ROLE_KIND.director);
  const earlier = yield* earlierRequest(input);
  const added = yield* Option.match(earlier, {
    onNone: () => created(input, source),
    onSome: () => Effect.succeed(earlier),
  });
  const row = yield* Option.match(added, {
    onNone: () => earlierRequest(input).pipe(Effect.flatMap(Effect.fromOption), Effect.orDie),
    onSome: Effect.succeed,
  });
  const { id, role, state } = row;
  return {
    id,
    role,
    state,
    unfinished: yield* unfinishedBeside(row),
  } satisfies typeof SendRequestOutput.Type;
});
