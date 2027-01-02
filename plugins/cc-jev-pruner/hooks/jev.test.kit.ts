import type { HttpResponse } from "claude-code";

import { Engine } from "./engine.js";
import type { EngineShape } from "./engine.js";
import { JevFailed } from "./jev.js";
import type { Answers, Ask, Questions } from "./jev.js";
import { jsonParsed, jsonText } from "./request.js";
import {
  Array as Arr,
  Effect,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  flow,
  pipe,
  Ref,
} from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-bash-test-kit.ok */
const OK = 200;

/** @hime5 cc-jev-pruner.hooks-bash-test-kit.question-body */
const QuestionBody = Schema.Struct({ questions: Schema.Record(Schema.String, Schema.Unknown) });
const decodeQuestions = Schema.decodeUnknownOption(QuestionBody);

export const questionIds = (body: string): readonly string[] =>
  pipe(
    jsonParsed(body),
    Option.flatMap((value) => decodeQuestions(value)),
    Option.map((found) => Rec.keys(found.questions)),
    Option.getOrThrow,
  );

const answerText = (score: (id: string) => number, body: string): string => {
  const entries = pipe(
    questionIds(body),
    Arr.map((id) => [id, { type: "noul", noul: score(id) }] as const),
  );
  return jsonText({ result: { answers: Rec.fromEntries(entries) } });
};

export const answering =
  (score: (id: string) => number) =>
  (body: string): Promise<HttpResponse> =>
    Promise.resolve({ status: OK, ok: true, headers: {}, text: answerText(score, body) });

export const bodyOf = (init: { readonly body?: unknown }): string =>
  pipe(
    Option.fromUndefinedOr(init.body),
    Option.filter((body) => Predicate.isString(body)),
    Option.getOrElse(() => ""),
  );

/** @hime5 cc-jev-pruner.hooks-output-test-kit.nothing */
export const NOTHING = 0;
/** @hime5 cc-jev-pruner.hooks-output-test-kit.one-step */
export const ONE_STEP = 1;
/** @hime5 cc-jev-pruner.hooks-output-test-kit.keep */
export const KEEP = 0.9;
/** @hime5 cc-jev-pruner.hooks-output-test-kit.drop */
export const DROP = 0.1;
/** @hime5 cc-jev-pruner.hooks-output-test-kit.barely */
export const BARELY = 0.01;
/** @hime5 cc-jev-pruner.hooks-output-test-kit.overflow */
export const OVERFLOW = 'Jev request failed (400): {"detail":{"error_type":"max_tokens_exceeded"}}';

const missing = flow(() => Effect.die(new Error("not available in tests")), Effect.runPromise);

const QUIET_ENGINE: EngineShape = {
  now: () => Promise.resolve(NOTHING),
  env: () => Promise.resolve(Option.getOrUndefined(Option.none<string>())),
  fetch: missing,
  sessionId: () => Promise.resolve("session"),
  sessionRoot: () => Promise.resolve("/work/project"),
  messages: () => Promise.resolve([]),
  usage: missing,
  compact: missing,
  exists: () => Promise.resolve(false),
  read: missing,
  write: () => Promise.resolve(),
  stat: missing,
  writeIf: () => Promise.resolve({ isSet: true, version: 1 }),
  log: () => Option.getOrUndefined(Option.none()),
  toast: () => Option.getOrUndefined(Option.none()),
};

export const runTest = flow(
  <Value, Failure>(effect: Effect.Effect<Value, Failure, Engine>) =>
    Effect.provideService(effect, Engine, QUIET_ENGINE),
  Effect.runPromise,
);

export const withEngine =
  (overrides: Partial<EngineShape>) =>
  <Value, Failure>(effect: Effect.Effect<Value, Failure, Engine>): Effect.Effect<Value, Failure> =>
    Effect.provideService(effect, Engine, { ...QUIET_ENGINE, ...overrides });

export const answersFor = (questions: Questions, score: (id: string) => number): Answers =>
  Rec.fromEntries(
    pipe(
      Rec.keys(questions),
      Arr.map((id) => [id, { noul: score(id) }] as const),
    ),
  );

/** @hime5 cc-jev-pruner.hooks-output-test-kit.counted */
export interface Counted {
  readonly ask: Ask;
  readonly calls: Effect.Effect<number>;
}

export const counted = (ask: Ask): Effect.Effect<Counted> =>
  Effect.map(Ref.make(NOTHING), (calls) => ({
    ask: (state, questions) =>
      calls.pipe(
        Ref.update((count) => count + ONE_STEP),
        Effect.andThen(ask(state, questions)),
      ),
    calls: Ref.get(calls),
  }));

export const scoring =
  (score: (id: string) => number): Ask =>
  (_state, questions) =>
    Effect.succeed(answersFor(questions, score));

export const scoringAll = (score: number): Ask => scoring(() => score);

export const failingWith =
  (reason: string): Ask =>
  () =>
    Effect.fail(JevFailed.make({ reason }));

export const linesOf = (count: number, line: (index: number) => string): readonly string[] =>
  Arr.makeBy(count, (index) => line(index));

export const joined = (lines: readonly string[]): string => Arr.join(lines, "\n");

export const splitLines = (text: string): readonly string[] => Str.split("\n")(text);

export const repeated = (text: string, times: number): string => Str.repeat(times)(text);

export const contains = (text: string, part: string): boolean => Str.includes(part)(text);

export const lineAt = (lines: readonly string[], index: number): string =>
  Option.getOrElse(Arr.get(lines, index), () => "");

/** @hime5 cc-jev-pruner.hooks-output-test-kit.with-chunks */
const WithChunks = Schema.Struct({
  chunks: Schema.Array(Schema.Struct({ id: Schema.String, text: Schema.String })),
  history: Schema.optional(Schema.Unknown),
});
const decodeChunks = Schema.decodeUnknownOption(WithChunks);

export const chunkTextsOf = (state: object): ReadonlyMap<string, string> =>
  new Map(
    pipe(
      decodeChunks(state),
      Option.map((found) => found.chunks),
      Option.getOrThrow,
      Arr.map((chunk) => [chunk.id, chunk.text] as const),
    ),
  );

export const chunkHas = (state: object, id: string, part: string): boolean =>
  contains(chunkTextsOf(state).get(id) ?? "", part);

export const historyOf = (state: object): string =>
  pipe(
    decodeChunks(state),
    Option.map((found) => jsonText(found.history)),
    Option.getOrElse(() => ""),
  );

export const isRefinement = (questions: Questions): boolean =>
  pipe(
    Rec.keys(questions),
    Arr.some((id) => Str.startsWith("g")(id)),
  );
