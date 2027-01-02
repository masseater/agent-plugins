import { Array as Arr, Effect, Option, Predicate, pipe } from "effect";

import { EntryKind, ROLE_KIND, State } from "#/contract/index.ts";
import type {
  Moved,
  ReportRequestInput,
  ReportedState,
  TakeRequestInput,
  TakeRequestOutput,
} from "#/contract/index.ts";

import { callerOf } from "./caller.server.ts";
import type { Caller } from "./caller.server.ts";
import { changeRequest } from "./change.server.ts";
import type { Change } from "./change.server.ts";
import { currentOf, holderOf, situation } from "./current.server.ts";
import type { Current } from "./current.server.ts";
import { refused } from "./refused.ts";
import type { Refused } from "./refused.ts";
import { fullViewsOf } from "./view.server.ts";
import { wakeAbout } from "./wake-about.server.ts";

const requireAddressed = (
  { request }: Current,
  { name, roles }: Caller,
): Effect.Effect<void, Refused> => {
  const member = Option.fromNullishOr(request.member);
  if (pipe(roles, Arr.contains(request.role)) && Option.getOrElse(member, () => name) === name) {
    return Effect.void;
  }
  const wanted = Option.match(member, {
    onNone: () => "",
    onSome: (given) => ` and the member "${given}"`,
  });
  return Effect.fail(
    refused(`Request ${request.id} is for the role "${request.role}"${wanted}, not for you.`),
  );
};

const requireProject = (
  { request: { id, project } }: Current,
  given: string | undefined,
): Effect.Effect<void, Refused> => {
  if (Predicate.isNull(project) || Predicate.isUndefined(given) || given === project) {
    return Effect.void;
  }
  return Effect.fail(refused(`Request ${id} belongs to the project "${project}".`));
};

const requireTakeable = Effect.fn(function* requireTakeable(
  current: Current,
  caller: Caller,
  project: string | undefined,
) {
  if (current.request.state !== State.enums.queued) {
    return yield* refused(`${situation(current)} Choose another one from read_requests.`);
  }
  yield* requireAddressed(current, caller);
  return yield* requireProject(current, project);
});

const isTakenBy = (current: Current, name: string, url: string | undefined): boolean =>
  pipe(
    holderOf(current),
    Option.exists(
      (held) => held.member === name && Predicate.isNotUndefined(url) && held.url === url,
    ),
  );

export const takeRequest = Effect.fn(function* takeRequest({
  as,
  id,
  project,
  url,
}: typeof TakeRequestInput.Type) {
  const caller = yield* callerOf(as, ROLE_KIND.worker);
  const current = yield* currentOf(id);
  if (!isTakenBy(current, as, url)) {
    yield* changeRequest(id, (seen) =>
      Effect.succeed({
        change: {
          state: State.enums.working,
          entry: { kind: EntryKind.enums.take, author: as, text: "" },
          attempt: { member: as, url },
          set: { project: Option.getOrNull(Option.fromNullishOr(seen.request.project ?? project)) },
        },
        allowed: requireTakeable(seen, caller, project),
      }),
    );
  }
  const views = yield* fullViewsOf([id]);
  const request = yield* Effect.fromOption(Arr.head(views)).pipe(Effect.orDie);
  return { request } satisfies typeof TakeRequestOutput.Type;
});

/** @hime5 holon.requests.work.reports */
const REPORTS: Readonly<
  Record<
    typeof ReportedState.Type,
    Readonly<{ kind: typeof EntryKind.Type; attempt: Change["attempt"] }>
  >
> = {
  working: { kind: EntryKind.enums.note, attempt: "reports" },
  waiting: { kind: EntryKind.enums.question, attempt: "reports" },
  done: { kind: EntryKind.enums.result, attempt: "finishes" },
  failed: { kind: EntryKind.enums.failure, attempt: "finishes" },
};

const requireHolding = (
  current: Current,
  { as, attempt }: typeof ReportRequestInput.Type,
): Effect.Effect<void, Refused> => {
  const isHolding = pipe(
    holderOf(current),
    Option.exists(({ member, number }) => member === as && number === attempt),
  );
  if (isHolding) {
    return Effect.void;
  }
  return Effect.fail(
    refused(
      `${situation(current)} You no longer hold it as attempt ${attempt}. Stop here: do not push, publish or change anything more for it.`,
    ),
  );
};

export const reportRequest = Effect.fn(function* reportRequest(
  input: typeof ReportRequestInput.Type,
) {
  const { as, id, state, text, outputs } = input;
  yield* callerOf(as, ROLE_KIND.worker);
  const { kind, attempt } = REPORTS[state];
  const changed = yield* changeRequest(id, (current) =>
    Effect.succeed({
      change: { state, entry: { kind, author: as, text }, attempt, outputs },
      allowed: requireHolding(current, input),
    }),
  );
  const { director, role } = changed.before.request;
  if (state !== State.enums.working) {
    yield* wakeAbout(changed, [director]);
  }
  return { id, role, state } satisfies typeof Moved.Type;
});
