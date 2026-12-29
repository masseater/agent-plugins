import {
  Array as Arr,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

/** @hime5 artifact-share.hooks.lib.listening.listening */
export const Listening = Schema.Struct({
  url: Schema.String.check(Schema.isStartingWith("https://")),
  consumerId: Schema.NonEmptyString,
  key: Schema.NonEmptyString,
});

/** @hime5 artifact-share.hooks.lib.listening.host-listening */
export type HostListening = typeof Listening.Type;

/** @hime5 artifact-share.hooks.lib.listening.answer */
const Answer = Schema.Struct({ listening: Listening });

const answerIn = Schema.decodeUnknownOption(Answer);

const jsonIn = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Json));

const partsOf = (value: unknown): readonly unknown[] => {
  if (Predicate.isString(value)) {
    return pipe(jsonIn(value), Option.filter(Predicate.not(Predicate.isString)), Option.toArray);
  }
  if (Arr.isArray(value)) {
    return value;
  }
  if (Predicate.isObject(value)) {
    return Rec.values({ ...value });
  }
  return [];
};

/** @internal */
export const listeningIn = (response: unknown): Option.Option<HostListening> =>
  answerIn(response).pipe(
    Option.map(({ listening }) => listening),
    Option.orElse(() => pipe(partsOf(response), Arr.map(listeningIn), Option.firstSomeOf)),
  );

/** @hime5 artifact-share.hooks.lib.listening.code */
const Code = Schema.Struct({ code: Schema.String });

const codeIn = Schema.decodeUnknownOption(Code);

/** @internal */
export const calls = (tool: string, input: unknown, wanted: string): boolean =>
  pipe(tool, Str.includes(wanted)) ||
  codeIn(input).pipe(Option.exists(({ code }) => pipe(code, Str.includes(wanted))));
