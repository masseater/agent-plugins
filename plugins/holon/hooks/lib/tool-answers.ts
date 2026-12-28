import { Array as Arr, Option, Schema, String as Str, pipe } from "effect";

import type { Attempt } from "./attempt.ts";
import { partsOf, textIn } from "./json-parts.ts";

/** @hime5 holon-plugin.hooks.lib.tool-answers.answer */
export type Answer = Readonly<{
  kind: "held" | "finished" | "lost";
  id: number;
  attempt?: number | undefined;
}>;

/** @hime5 holon-plugin.hooks.lib.tool-answers.call */
export type Call = Readonly<{ input: unknown; response: unknown; failed: boolean }>;

/** @hime5 holon-plugin.hooks.lib.tool-answers.taken */
const Taken = Schema.Struct({
  request: Schema.Struct({ id: Schema.Int, attempt: Schema.Int }),
});

/** @hime5 holon-plugin.hooks.lib.tool-answers.moved */
const Moved = Schema.Struct({ id: Schema.Int, role: Schema.String, state: Schema.String });

/** @hime5 holon-plugin.hooks.lib.tool-answers.report */
const Report = Schema.Struct({ id: Schema.Int, attempt: Schema.Int, state: Schema.String });

const takenIn = Schema.decodeUnknownOption(Taken);

const movedIn = Schema.decodeUnknownOption(Moved);

const reportIn = Schema.decodeUnknownOption(Report);

const isErrorAnswer = Schema.is(Schema.Struct({ error: Schema.String }));

/** @internal */
export const isFailure = (response: unknown): boolean => isErrorAnswer(response);

const kindOf = (state: string): Answer["kind"] => {
  if (state === "working" || state === "waiting") {
    return "held";
  }
  return "finished";
};

const answerIn = (value: unknown): Option.Option<Answer> =>
  pipe(
    takenIn(value),
    Option.map(({ request }): Answer => ({ kind: "held", ...request })),
    Option.orElse(() =>
      pipe(
        movedIn(value),
        Option.map(({ id, state }): Answer => ({ kind: kindOf(state), id })),
      ),
    ),
  );

const answersIn = (value: unknown): readonly Answer[] =>
  Option.match(answerIn(value), {
    onSome: (answer) => [answer],
    onNone: () => pipe(partsOf(value), Arr.flatMap(answersIn)),
  });

const saysLost =
  (text: string) =>
  ({ id, attempt }: Attempt): boolean =>
    pipe(text, Str.includes(`Request ${id} is `)) &&
    pipe(text, Str.includes(`no longer hold it as attempt ${attempt}.`));

const reportedIn = ({ input, failed }: Call): readonly Answer[] =>
  pipe(
    reportIn(input),
    Option.map(({ id, attempt, state }): Answer => {
      if (failed) {
        return { kind: "held", id, attempt };
      }
      return { kind: kindOf(state), id, attempt };
    }),
    Option.toArray,
  );

/** @internal */
export const answersOf = (call: Call, held: readonly Attempt[]): readonly Answer[] => {
  const told = textIn(call.response);
  const lost = pipe(
    [...held, ...Option.toArray(reportIn(call.input))],
    Arr.filter(saysLost(told)),
    Arr.map(({ id, attempt }): Answer => ({ kind: "lost", id, attempt })),
  );
  if (Arr.isReadonlyArrayNonEmpty(lost)) {
    return lost;
  }
  const reported = reportedIn(call);
  if (Arr.isReadonlyArrayNonEmpty(reported) || call.failed) {
    return reported;
  }
  return answersIn(call.response);
};
