import {
  Array as Arr,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { choose } from "#hooks/index.ts";

/** @hime5 cc-jev-pruner.jevgrep-provider-reply.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 cc-jev-pruner.jevgrep-provider-reply.lower-bound */
const LOWER_BOUND = 0;

/** @hime5 cc-jev-pruner.jevgrep-provider-reply.start-offset */
const START_OFFSET = 0;
/** @hime5 cc-jev-pruner.jevgrep-provider-reply.certain-score */
const CERTAIN_SCORE = 1;
/** @hime5 cc-jev-pruner.jevgrep-provider-reply.second-ms */
const SECOND_MS = 1000;
/** @hime5 cc-jev-pruner.jevgrep-provider-reply.max-message */
const MAX_MESSAGE = 500;

/** @hime5 cc-jev-pruner.jevgrep-provider-reply.result.answers */
export type Answers = Readonly<Record<string, number>>;

const probability = (value: unknown): Option.Option<number> =>
  pipe(
    Option.some(value),
    Option.filter(Predicate.isNumber),
    Option.filter(
      (number) => Number.isFinite(number) && number >= EMPTY_SIZE && number <= CERTAIN_SCORE,
    ),
  );

/** @hime5 cc-jev-pruner.jevgrep-provider-reply.answer */
const Answer = Schema.Struct({ noul: Schema.optional(Schema.Unknown) });
/** @hime5 cc-jev-pruner.jevgrep-provider-reply.reply */
const Reply = Schema.Struct({
  result: Schema.Struct({ answers: Schema.Record(Schema.String, Answer) }),
});
const decodeReply = Schema.decodeUnknownOption(Schema.fromJsonString(Reply));

const answerEntry = (
  answers: Readonly<Record<string, { readonly noul?: unknown }>>,
  id: string,
): Option.Option<readonly [string, number]> =>
  pipe(
    Rec.get(answers, id),
    Option.flatMap((answer) => probability(answer.noul)),
    Option.map((value) => [id, value] as const),
  );

export const answersIn = (text: string, ids: readonly string[]): Option.Option<Answers> =>
  pipe(
    decodeReply(text),
    Option.flatMap((reply) =>
      pipe(
        ids,
        Arr.map((id) => answerEntry(reply.result.answers, id)),
        Option.all,
      ),
    ),
    Option.map(Rec.fromEntries),
  );

export const validCached = (answers: Answers, ids: readonly string[]): boolean =>
  Rec.size(answers) === ids.length &&
  pipe(
    ids,
    Arr.every((id) => Rec.get(answers, id).pipe(Option.flatMap(probability), Option.isSome)),
  );

export const retryAfterMs = (raw: Option.Option<string>, now: number): number =>
  pipe(
    raw,
    Option.flatMap((text) => {
      const seconds = Number(text);
      if (Str.isNonEmpty(Str.trim(text)) && Number.isFinite(seconds) && seconds >= EMPTY_SIZE) {
        return Option.some(seconds * SECOND_MS);
      }
      const date = Date.parse(text);
      return pipe(
        Option.some(date),
        Option.filter(Number.isFinite),
        Option.map((value) => Math.max(LOWER_BOUND, value - now)),
      );
    }),
    Option.getOrElse(() => SECOND_MS),
  );

/** @hime5 cc-jev-pruner.jevgrep-provider-reply.error-body */
const ErrorBody = Schema.Struct({
  message: Schema.optional(Schema.Unknown),
  error: Schema.optional(Schema.Unknown),
  errors: Schema.Unknown.pipe(Schema.Array, Schema.optional),
});
const decodeErrorBody = Schema.decodeUnknownOption(ErrorBody);
const decodeErrorText = Schema.decodeUnknownOption(Schema.fromJsonString(ErrorBody));

const textOf = (value: unknown): Option.Option<string> =>
  pipe(Option.some(value), Option.filter(Predicate.isString));

const nestedMessage = (value: unknown): Option.Option<string> =>
  pipe(
    decodeErrorBody(value),
    Option.flatMap((body) => textOf(body.message)),
  );

const firstError = (errors: readonly unknown[] | undefined): Option.Option<string> =>
  pipe(Option.fromUndefinedOr(errors), Option.flatMap(Arr.head), Option.flatMap(nestedMessage));

const messageOf = (text: string): Option.Option<string> =>
  pipe(
    decodeErrorText(text),
    Option.flatMap((body) =>
      pipe(
        textOf(body.message),
        Option.orElse(() => textOf(body.error)),
        Option.orElse(() => nestedMessage(body.error)),
        Option.orElse(() => firstError(body.errors)),
      ),
    ),
  );

const cleaned = (message: string): string =>
  pipe(message, Str.replaceAll(/[\p{Cc}\p{Cf}]+/gu, " "), Str.trim);

export const providerMessage = (text: string, token: string): Option.Option<string> =>
  pipe(
    messageOf(text),
    Option.map(cleaned),
    Option.map((safe) =>
      choose(Str.isNonEmpty(token), Str.replaceAll(token, "[redacted]")(safe), safe),
    ),
    Option.filter(
      (redacted) =>
        Str.isEmpty(token) || !Str.includes(token)(Str.replaceAll(/\s/gu, "")(redacted)),
    ),
    Option.map((redacted) => Str.slice(START_OFFSET, MAX_MESSAGE)(redacted)),
    Option.filter(Str.isNonEmpty),
  );
