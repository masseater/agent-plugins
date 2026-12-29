import { Array as Arr, Option, Record as Rec, Schema, String as Str, pipe } from "effect";

/** @hime5 artifact-share.hooks.lib.listening.listening */
export const Listening = Schema.Struct({
  url: Schema.String.check(Schema.isStartingWith("https://")),
  consumerId: Schema.NonEmptyString,
  key: Schema.NonEmptyString,
});

export type HostListening = typeof Listening.Type;

/** @hime5 artifact-share.hooks.lib.listening.answer */
const Answer = Schema.Struct({ listening: Listening });

const answerIn = Schema.decodeUnknownOption(Answer);

const manyIn = Schema.decodeUnknownOption(Schema.Array(Schema.Unknown));

const fieldsIn = Schema.decodeUnknownOption(Schema.Record(Schema.String, Schema.Unknown));

const jsonIn = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Json));

/** @internal */
export const listeningIn = (response: unknown): Option.Option<HostListening> =>
  answerIn(response).pipe(
    Option.map(({ listening }) => listening),
    Option.orElse(() => jsonIn(response).pipe(Option.flatMap(listeningIn))),
    Option.orElse(() =>
      manyIn(response).pipe(
        Option.orElse(() => fieldsIn(response).pipe(Option.map(Rec.values))),
        Option.map(Arr.map(listeningIn)),
        Option.flatMap(Option.firstSomeOf),
      ),
    ),
  );

/** @hime5 artifact-share.hooks.lib.listening.code */
const Code = Schema.Struct({ code: Schema.String });

const codeIn = Schema.decodeUnknownOption(Code);

/** @internal */
export const calls = (tool: string, input: unknown, wanted: string): boolean =>
  pipe(tool, Str.includes(wanted)) ||
  codeIn(input).pipe(Option.exists(({ code }) => pipe(code, Str.includes(wanted))));
