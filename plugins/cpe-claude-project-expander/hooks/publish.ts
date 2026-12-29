import { defineHook, runHook } from "@r_masseater/agent-effect-plugins";
import { reasonOf } from "@r_masseater/quinvaro";
import { Effect, Option, Predicate, Schema } from "effect";

import {
  countFailure,
  forgetFailures,
  lacksAccess,
  publish,
  readHome,
  recorded,
  sessionKind,
} from "./lib/index.ts";
import { addMapMethods } from "./map-methods.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.publish.plugin */
const PLUGIN = "cpe-claude-project-expander";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.publish.on */
const ON = { Stop: {}, StopFailure: {} } as const;

type Input = Parameters<ReturnType<typeof defineHook<typeof ON>>["run"]>[0];

const taggedError = Schema.TaggedError;

class NoRedaction extends taggedError<NoRedaction, { readonly brand: unique symbol }>()(
  "NoRedaction",
  { message: Schema.String },
) {}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.publish.load-redaction */
const loadRedaction = Effect.andThen(
  addMapMethods,
  Effect.tryPromise({
    try: () => import("./redact.ts"),
    catch: (cause) =>
      NoRedaction.make({
        message: `鍵を伏せる検査を ${process.version} の Node.js で読み込めない。Node.js 26 を入れる。${String(cause)}`,
      }),
  }),
);

const published = Effect.fn(function* published(input: Input) {
  const kind = yield* sessionKind();
  if (kind !== "thread" || Predicate.isNotUndefined(input.agent_id)) {
    return;
  }
  const session = yield* recorded(input);
  const home = yield* readHome();
  if (Option.isSome(session) && Option.isSome(home)) {
    const { redactSecrets: redact } = yield* loadRedaction;
    yield* publish({ ...session.value, home: home.value, redact }).pipe(
      Effect.catchTag("Moved", () => Effect.void),
    );
    yield* forgetFailures();
  }
});

/**
 * @internal
 * @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.publish.publish-hook
 */
export const publishHook = defineHook({
  entry: import.meta.url,
  on: ON,
  run: (input) =>
    published(input).pipe(
      Effect.catchIf(
        (failure) => lacksAccess(reasonOf(failure)),
        () => Effect.void,
      ),
      Effect.tapError((failure) => countFailure(reasonOf(failure))),
      Effect.tapError((failure) => Effect.logError(`${PLUGIN} publish: ${String(failure)}`)),
      Effect.ignore,
      Effect.as({}),
    ),
});

if (import.meta.main) {
  runHook(publishHook, PLUGIN);
}
