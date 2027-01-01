import {
  Array as Arr,
  Config,
  Effect,
  Option,
  Path,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";

import { configBackend } from "./backend.ts";
import type { JevBackend, JevState } from "./backend.ts";
import type { NoulQuestion, NoulQuestions } from "./questions.ts";

/** @hime5 cc-jev-teacher.hooks-lib-jev.threshold */
export const THRESHOLD = 0.7;

/** @hime5 cc-jev-teacher.hooks-lib-jev.check */
export interface Check {
  readonly question: NoulQuestion;
  readonly reason: string;
  readonly wholeFile: boolean;
}

/** @hime5 cc-jev-teacher.hooks-lib-jev.checks */
export type Checks = Readonly<Record<string, Check>>;

/** @hime5 cc-jev-teacher.hooks-lib-jev.jev */
export interface Jev {
  readonly hook: string;
  readonly backend: JevBackend;
}

/** @hime5 cc-jev-teacher.hooks-lib-jev.noul */
export interface Noul {
  readonly key: string;
  readonly noul: number;
}

const taggedError = Schema.TaggedError;

export class JevFailed extends taggedError<JevFailed, { readonly brand: unique symbol }>()(
  "JevFailed",
  { reason: Schema.String },
) {}

/** @hime5 cc-jev-teacher.hooks-lib-jev.timeout */
const TIMEOUT = "50 seconds";
/** @hime5 cc-jev-teacher.hooks-lib-jev.max-retries */
const MAX_RETRIES = 1;
/** @hime5 cc-jev-teacher.hooks-lib-jev.max-questions */
const MAX_QUESTIONS = 64;
/** @hime5 cc-jev-teacher.hooks-lib-jev.no-answer */
const NO_ANSWER = 0;

/** @hime5 cc-jev-teacher.hooks-lib-jev.answer */
const Answer = Schema.Struct({ noul: Schema.Finite });
/** @hime5 cc-jev-teacher.hooks-lib-jev.answers */
const Answers = Schema.Record(Schema.String, Answer);
/** @hime5 cc-jev-teacher.hooks-lib-jev.reply */
const Reply = Schema.Struct({ result: Schema.Struct({ answers: Answers }) });

const projectOf = Effect.fn(function* projectOf() {
  const path = yield* Path.Path;
  const dir = yield* Config.String("CLAUDE_PROJECT_DIR").pipe(Config.withDefault(""));
  const project = pipe(
    Option.liftPredicate(dir, Str.isNonEmpty),
    Option.getOrElse(() => path.resolve(".")),
  );
  return path.basename(project);
});

/** @internal */
export const jevOf = Effect.fn(function* jevOf(hook: string, sessionId: string) {
  const project = yield* projectOf();
  const backend = yield* configBackend({ project, hook, sessionId });
  return pipe(
    backend,
    Option.map((found): Jev => ({ hook, backend: found })),
  );
});

const askedPart = Effect.fn(function* askedPart(
  { backend }: Jev,
  state: JevState,
  questions: NoulQuestions,
) {
  const client = (yield* HttpClient.HttpClient).pipe(
    HttpClient.filterStatusOk,
    HttpClient.retryTransient({ times: MAX_RETRIES }),
  );
  const request = HttpClientRequest.post(backend.url).pipe(
    HttpClientRequest.bearerToken(backend.token),
    HttpClientRequest.setHeaders(backend.headers),
    HttpClientRequest.bodyJsonUnsafe({ model: backend.model, state, questions }),
  );
  const response = yield* client.execute(request);
  const { result } = yield* HttpClientResponse.schemaBodyJson(Reply)(response);
  return Rec.toEntries(result.answers);
});

/** @internal */
export const askNouls = Effect.fn(function* askNouls<Key extends string>(
  jev: Jev,
  state: JevState,
  questions: NoulQuestions<Key>,
) {
  const parts = yield* Effect.forEach(
    Arr.chunksOf(Rec.toEntries<string, NoulQuestion>(questions), MAX_QUESTIONS),
    (part) => askedPart(jev, state, Rec.fromEntries(part)),
    { concurrency: "unbounded" },
  );
  const answers = new Map(Arr.flatten(parts));
  return pipe(
    questions,
    Rec.map((_question, key) =>
      pipe(
        Option.fromUndefinedOr(answers.get(key)),
        Option.map((answer) => answer.noul),
        Option.getOrElse(() => NO_ANSWER),
      ),
    ),
  );
});

/** @internal */
export const systemOne = <Key extends string>(
  jev: Jev,
  state: JevState,
  questions: NoulQuestions<Key>,
): Effect.Effect<Readonly<Record<Key, number>>, JevFailed, HttpClient.HttpClient> =>
  askNouls(jev, state, questions).pipe(
    Effect.timeout(TIMEOUT),
    Effect.mapError((failure) => JevFailed.make({ reason: String(failure) })),
  );

/** @internal */
export const noulsOf = Effect.fn(function* noulsOf(
  jev: Jev,
  state: JevState,
  questions: NoulQuestions,
) {
  const nouls = yield* systemOne(jev, state, questions);
  return pipe(
    Rec.toEntries(nouls),
    Arr.map(([key, noul]): Noul => ({ key, noul })),
  );
});

/** @internal */
export const yesKeysOf = Effect.fn(function* yesKeysOf(
  jev: Jev,
  state: JevState,
  questions: NoulQuestions,
) {
  const nouls = yield* noulsOf(jev, state, questions);
  return pipe(
    nouls,
    Arr.filter((answer) => answer.noul >= THRESHOLD),
    Arr.map((answer) => answer.key),
  );
});

export const questionsOf = (checks: Checks): NoulQuestions =>
  pipe(
    checks,
    Rec.map((check) => check.question),
  );

/** @internal */
export const failedOf = Effect.fn(function* failedOf(jev: Jev, state: JevState, checks: Checks) {
  const failed = yield* yesKeysOf(jev, state, questionsOf(checks));
  return pipe(
    failed,
    Arr.flatMap((key) => Option.toArray(Rec.get(checks, key))),
    Arr.map((check) => `- ${check.reason}`),
  );
});

export const checkOf = (question: NoulQuestion, reason: string): Check => ({
  question,
  reason,
  wholeFile: false,
});
