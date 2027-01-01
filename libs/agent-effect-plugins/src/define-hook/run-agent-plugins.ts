import { Effect, Option, Schema } from "effect";
import type { Stdio } from "effect";

import { PortableInputSchema, PortableOutputSchema } from "#/agent-plugins/index.ts";
import type { PortableInput, PortableOutput } from "#/agent-plugins/index.ts";
import type { Hook, Triggers } from "#/claude/index.ts";

import { claudeInputsOf, combinedAnswer, portableOutputOf } from "./agent-plugins.ts";
import { writeAnswer } from "./hook-io.ts";
import {
  acceptsTool,
  answerOf,
  inputSchemaOf,
  isFor,
  matcherAllows,
  takes,
} from "./hook-triggers.ts";

const decodePortable = Schema.decodeUnknownEffect(PortableInputSchema);

const encodePortable = Schema.encodeEffect(Schema.fromJsonString(PortableOutputSchema));

const runPortable = <On extends Triggers, Failure, Requirements>(
  hook: Hook<On, Failure, Requirements>,
  input: PortableInput,
): Effect.Effect<Option.Option<PortableOutput>, Failure | Schema.SchemaError, Requirements> =>
  Effect.forEach(
    claudeInputsOf(input, acceptsTool(hook.on, input.hook_event_name)),
    (fields) =>
      Effect.gen(function* runForAgentPlugins() {
        const decoded = yield* Schema.decodeUnknownEffect(inputSchemaOf(hook.on))(fields);
        if (!isFor(hook.on)(decoded) || !matcherAllows(hook.on, decoded)) {
          return Option.none<PortableOutput>();
        }
        const output = yield* hook.run(decoded);
        return portableOutputOf(input, answerOf(output));
      }),
    { concurrency: 1 },
  ).pipe(Effect.map(combinedAnswer));

/** @internal */
export const handlePortable = <On extends Triggers, Failure, Requirements>(
  hook: Hook<On, Failure, Requirements>,
  raw: unknown,
): Effect.Effect<void, Failure | Schema.SchemaError, Requirements | Stdio.Stdio> =>
  Effect.gen(function* handleForAgentPlugins() {
    const input = yield* decodePortable(raw);
    if (!takes(hook.on, input.hook_event_name)) {
      return;
    }
    const answer = yield* runPortable(hook, input);
    if (Option.isSome(answer)) {
      const text = yield* encodePortable(answer.value).pipe(Effect.orDie);
      yield* writeAnswer(text);
    }
  });
