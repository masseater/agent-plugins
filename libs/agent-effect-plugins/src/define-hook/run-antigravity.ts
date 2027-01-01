import { localStore } from "@r_masseater/node-repo/local-state";
import { Cause, Effect, Logger, Option, Schema, pipe } from "effect";
import type { Stdio } from "effect";
import { KeyValueStore } from "effect/persistence";
import { SqlClient } from "effect/sql";
import type { SqlError } from "effect/sql";

import { AntigravityInputSchema, AntigravityOutputSchema } from "#/antigravity/index.ts";
import type { AntigravityInput, AntigravityOutput } from "#/antigravity/index.ts";
import type { Hook, HookEvent, Triggers } from "#/claude/index.ts";

import {
  antigravityOutputOf,
  claudeEventOf,
  claudeInputOf,
  neutralOutputOf,
} from "./antigravity.ts";
import { writeAnswer } from "./hook-io.ts";
import {
  acceptsTool,
  answerOf,
  inputSchemaOf,
  isFor,
  matcherAllows,
  takes,
} from "./hook-triggers.ts";

const decodeAntigravity = Schema.decodeUnknownEffect(AntigravityInputSchema);

const encodeAntigravity = Schema.encodeEffect(Schema.fromJsonString(AntigravityOutputSchema));

/** @hime5 agent-effect-plugins.run-antigravity.prompts */
const prompts = localStore({ owner: "agent-effect-plugins", name: "pre-invocation" });

/** @hime5 agent-effect-plugins.run-antigravity.prompt-seen */
const PromptSeen = Schema.fromJsonString(
  Schema.Struct({ prompt: Schema.String, invocation: Schema.Finite }),
);

type Seen = typeof PromptSeen.Type;

/** @hime5 agent-effect-plugins.run-antigravity.unnumbered */
const UNNUMBERED = -1;

const follows =
  ({ prompt, invocation }: Seen) =>
  (before: Seen): boolean =>
    before.prompt === prompt && (invocation === UNNUMBERED || invocation > before.invocation);

const runAgain = (
  failure: SqlError.SqlError | KeyValueStore.KeyValueStoreError,
): Effect.Effect<boolean> =>
  Effect.logWarning(
    "The last prompt of Antigravity cannot be kept, so this hook runs on every invocation of a turn.",
    Cause.fail(failure),
  ).pipe(Effect.provideService(Logger.LogToStderr, true), Effect.as(true));

const freshPrompt = (
  entry: string,
  input: AntigravityInput,
): Effect.Effect<boolean, Schema.SchemaError> => {
  const key = `${input.conversationId ?? ""}\0${new URL(entry).pathname}`;
  const now: Seen = {
    prompt: input.lastUserInput ?? "",
    invocation: input.invocationNum ?? UNNUMBERED,
  };
  return Effect.gen(function* compareAndKeep() {
    const sql = yield* SqlClient.SqlClient;
    const store = yield* KeyValueStore.KeyValueStore;
    return yield* sql.withTransaction(
      Effect.gen(function* compare() {
        const before = yield* store.get(key);
        const text = yield* Schema.encodeEffect(PromptSeen)(now);
        yield* store.set(key, text);
        return !pipe(
          Option.fromUndefinedOr(before),
          Option.flatMap(Schema.decodeUnknownOption(PromptSeen)),
          Option.exists(follows(now)),
        );
      }),
    );
  }).pipe(Effect.provide([prompts]), Effect.catchTag(["SqlError", "KeyValueStoreError"], runAgain));
};

const runAntigravity = <On extends Triggers, Failure, Requirements>(
  hook: Hook<On, Failure, Requirements>,
  input: AntigravityInput,
  event: HookEvent,
): Effect.Effect<AntigravityOutput, Failure | Schema.SchemaError, Requirements> =>
  Effect.gen(function* runForAntigravity() {
    const decoded = yield* Schema.decodeUnknownEffect(inputSchemaOf(hook.on))(
      claudeInputOf(input, event, acceptsTool(hook.on, event)),
    );
    if (!isFor(hook.on)(decoded) || !matcherAllows(hook.on, decoded)) {
      return neutralOutputOf(event);
    }
    return yield* hook
      .run(decoded)
      .pipe(Effect.map((output) => antigravityOutputOf(event, answerOf(output), input)));
  });

const answerAntigravity = <On extends Triggers, Failure, Requirements>(
  hook: Hook<On, Failure, Requirements>,
  input: AntigravityInput,
  event: HookEvent,
): Effect.Effect<AntigravityOutput, Failure | Schema.SchemaError, Requirements> =>
  Effect.gen(function* answerForAntigravity() {
    if (!takes(hook.on, event)) {
      return neutralOutputOf(event);
    }
    const fresh = yield* Option.match(
      Option.liftPredicate(event, (name) => name === "UserPromptSubmit"),
      { onNone: () => Effect.succeed(true), onSome: () => freshPrompt(hook.entry, input) },
    );
    if (!fresh) {
      return neutralOutputOf(event);
    }
    return yield* runAntigravity(hook, input, event);
  });

/** @internal */
export const handleAntigravity = <On extends Triggers, Failure, Requirements>(
  hook: Hook<On, Failure, Requirements>,
  raw: unknown,
): Effect.Effect<void, Failure | Schema.SchemaError, Requirements | Stdio.Stdio> =>
  Effect.gen(function* handleForAntigravity() {
    const input = yield* decodeAntigravity(raw);
    const answer = yield* Option.match(claudeEventOf(input.hookEventName), {
      onNone: () => Effect.succeed<AntigravityOutput>({}),
      onSome: (event) => answerAntigravity(hook, input, event),
    });
    yield* encodeAntigravity(answer).pipe(Effect.orDie, Effect.flatMap(writeAnswer));
  });
