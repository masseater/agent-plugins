import { Array as Arr, Effect, Option, Predicate, pipe } from "effect";

import { Closed, EntryKind, Finished, ROLE_KIND, State } from "#/contract/index.ts";
import type {
  AddToRequestInput,
  CancelRequestInput,
  HandOverRequestInput,
  Moved,
} from "#/contract/index.ts";

import { callerOf } from "./caller.server.ts";
import { changeRequest } from "./change.server.ts";
import type { Changed } from "./change.server.ts";
import { holderOf, situation } from "./current.server.ts";
import type { Current } from "./current.server.ts";
import { destinationOf } from "./destination.server.ts";
import { refused } from "./refused.ts";
import type { Refused } from "./refused.ts";
import { wakeAbout } from "./wake-about.server.ts";

const requireNot = (
  current: Current,
  states: readonly (typeof State.Type)[],
): Effect.Effect<void, Refused> => {
  if (pipe(states, Arr.contains(current.request.state))) {
    return Effect.fail(
      refused(
        `${situation(current)} It is finished. Send a new request with send_request instead.`,
      ),
    );
  }
  return Effect.void;
};

const holders = (current: Current): readonly string[] =>
  pipe(
    holderOf(current),
    Option.toArray,
    Arr.map(({ member }) => member),
  );

const moved = ({ before: { request }, state }: Changed): typeof Moved.Type => ({
  id: request.id,
  role: request.role,
  state,
});

const additionTo = ({
  request: { state },
}: Current): Readonly<{ state: typeof State.Type; kind: typeof EntryKind.Type }> => {
  if (state === State.enums.waiting) {
    return { state: State.enums.working, kind: EntryKind.enums.answer };
  }
  return { state, kind: EntryKind.enums.note };
};

export const addToRequest = Effect.fn(function* addToRequest({
  as,
  id,
  text,
}: typeof AddToRequestInput.Type) {
  yield* callerOf(as, ROLE_KIND.director);
  const changed = yield* changeRequest(id, (current) => {
    const { state, kind } = additionTo(current);
    return Effect.succeed({
      change: {
        state,
        entry: { kind, author: as, text },
        attempt: "stays",
      },
      allowed: requireNot(current, Finished.literals),
    });
  });
  yield* wakeAbout(changed, holders(changed.before));
  return moved(changed);
});

export const cancelRequest = Effect.fn(function* cancelRequest({
  as,
  id,
  text,
}: typeof CancelRequestInput.Type) {
  yield* callerOf(as, ROLE_KIND.director);
  const changed = yield* changeRequest(id, (current) =>
    Effect.succeed({
      change: {
        state: State.enums.canceled,
        entry: { kind: EntryKind.enums.cancel, author: as, text },
        attempt: "ends",
      },
      allowed: requireNot(current, Finished.literals),
    }),
  );
  yield* wakeAbout(changed, holders(changed.before));
  return moved(changed);
});

const requireAttempt = (
  current: Current,
  attempt: number | undefined,
): Effect.Effect<void, Refused> => {
  const isCurrent = pipe(
    holderOf(current),
    Option.exists(({ number }) => number === attempt),
  );
  if (Predicate.isUndefined(attempt) || isCurrent) {
    return Effect.void;
  }
  return Effect.fail(
    refused(`${situation(current)} Attempt ${attempt} no longer holds it, so nothing was changed.`),
  );
};

export const handOverRequest = Effect.fn(function* handOverRequest(
  input: typeof HandOverRequestInput.Type,
) {
  const { as, id, text, attempt, outputs } = input;
  yield* callerOf(as, ROLE_KIND.director);
  const changed = yield* changeRequest(id, (current) =>
    destinationOf({ role: input.role ?? current.request.role, member: input.member }).pipe(
      Effect.map(({ role, member }) => ({
        change: {
          state: State.enums.queued,
          entry: { kind: EntryKind.enums.handover, author: as, text },
          attempt: "ends" as const,
          outputs,
          set: { role, member: Option.getOrNull(member) },
        },
        allowed: Effect.all(
          [requireNot(current, Closed.literals), requireAttempt(current, attempt)],
          {
            concurrency: 1,
            discard: true,
          },
        ),
      })),
    ),
  );
  const { role, notify } = yield* destinationOf({
    role: input.role ?? changed.before.request.role,
    member: input.member,
  });
  yield* wakeAbout(changed, notify);
  return { ...moved(changed), role };
});
