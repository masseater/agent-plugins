import { Engine } from "./engine.js";
import { questionParts, systemOneRequest } from "./index.js";
import type { JevBackend } from "./index.js";
import { counted } from "./request-count.js";
import type { RequestCount } from "./request-count.js";
import {
  Array as Arr,
  Effect,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-jev.noul-question */
export interface NoulQuestion {
  readonly type: "noul";
  readonly instructions: string;
  readonly criteria?: { readonly true: string; readonly false: string };
}

/** @hime5 cc-jev-pruner.hooks-jev.questions */
export type Questions = Readonly<Record<string, NoulQuestion>>;

const taggedError = Schema.TaggedError;

export class JevFailed extends taggedError<JevFailed, { readonly brand: unique symbol }>()(
  "JevFailed",
  { reason: Schema.String },
) {}

/** @hime5 cc-jev-pruner.hooks-jev.error-preview */
const ERROR_PREVIEW = 200;
/** @hime5 cc-jev-pruner.hooks-jev.first */
const FIRST = 0;

/** @hime5 cc-jev-pruner.hooks-jev.answer */
const Answer = Schema.Struct({ noul: Schema.optional(Schema.Unknown) });
/** @hime5 cc-jev-pruner.hooks-jev.result */
const Result = Schema.Struct({ answers: Schema.Record(Schema.String, Answer) });
/** @hime5 cc-jev-pruner.hooks-jev.response */
const Response = Schema.fromJsonString(Schema.Struct({ result: Result }));
const decodeResponse = Schema.decodeUnknownOption(Response);

/** @hime5 cc-jev-pruner.hooks-jev.answers */
export type Answers = Readonly<Record<string, { readonly noul?: unknown }>>;

export const answersOf = (
  status: number,
  ok: boolean,
  text: string,
): Effect.Effect<Answers, JevFailed> => {
  if (!ok) {
    return Effect.fail(
      JevFailed.make({
        reason: `Jev request failed (${String(status)}): ${Str.slice(FIRST, ERROR_PREVIEW)(text)}`,
      }),
    );
  }
  return pipe(
    decodeResponse(text),
    Option.map((response) => response.result.answers),
    Effect.fromOption,
    Effect.mapError(() => JevFailed.make({ reason: "Jev response is missing answers" })),
  );
};

export const noulOf = (answers: Answers, name: string): Effect.Effect<number, JevFailed> =>
  pipe(
    Rec.get(answers, name),
    Option.flatMap((answer) => Option.fromUndefinedOr(answer.noul)),
    Option.filter((value) => Predicate.isNumber(value)),
    Option.filter((value) => Number.isFinite(value)),
    Effect.fromOption,
    Effect.mapError(() => JevFailed.make({ reason: `Invalid Jev answer for ${name}` })),
  );

/** @hime5 cc-jev-pruner.hooks-jev.ask */
export type Ask = (
  state: object,
  questions: Questions,
) => Effect.Effect<Answers, JevFailed, Engine>;

const askedPart =
  (backend: JevBackend, tally: RequestCount): Ask =>
  (state, questions) =>
    Effect.gen(function* askPart() {
      const engine = yield* Engine;
      const request = systemOneRequest(backend, state, questions);
      yield* counted(tally);
      const response = yield* Effect.tryPromise({
        try: () =>
          engine.fetch(request.url, {
            method: request.method,
            headers: { ...request.headers },
            body: request.body,
          }),
        catch: (failure) => JevFailed.make({ reason: String(failure) }),
      });
      return yield* answersOf(response.status, response.ok, response.text);
    });

export const askerOf = (backend: JevBackend, tally: RequestCount): Ask => {
  const askPart = askedPart(backend, tally);
  return (state, questions) => {
    const parts = pipe(
      questionParts(questions),
      Arr.map((part) => askPart(state, part)),
    );
    return Effect.all(parts, { concurrency: "unbounded" }).pipe(
      Effect.map((answers) =>
        pipe(
          answers,
          Arr.flatMap((part) => Rec.toEntries(part)),
          Rec.fromEntries,
        ),
      ),
    );
  };
};
