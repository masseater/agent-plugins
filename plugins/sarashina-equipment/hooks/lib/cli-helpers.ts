import {
  Array as Arr,
  Console,
  Effect,
  FileSystem,
  Option,
  Record as Rec,
  Runtime,
  Schema,
  Stdio,
  Stream,
  String as Str,
  pipe,
} from "effect";

import { loadConfig } from "./config.ts";
import { GUARD_CATEGORIES } from "./schema.ts";

/** @hime5 sarashina-equipment.hooks.lib.cli-helpers.exit-error */
export const EXIT_ERROR = 1;
/** @hime5 sarashina-equipment.hooks.lib.cli-helpers.exit-unsafe */
export const EXIT_UNSAFE = 2;
/** @hime5 sarashina-equipment.hooks.lib.cli-helpers.exit-untranslated */
export const EXIT_UNTRANSLATED = 3;

const decodeStringArray = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Array(Schema.String)),
);

const taggedError = Schema.TaggedError;

export class CliError extends taggedError<CliError, { readonly brand: unique symbol }>()(
  "CliError",
  { exit: Schema.Finite, message: Schema.String },
) {
  public override readonly [Runtime.errorExitCode] = this.exit;
  public override readonly [Runtime.errorReported] = false;
}

/** @internal */
export const cliError = (message: string, exit: number = EXIT_ERROR): CliError =>
  CliError.make({ exit, message });

/** @internal */
export const failCli = (
  message: string,
  exit: number = EXIT_ERROR,
): Effect.Effect<never, CliError> =>
  Console.error(message).pipe(Effect.andThen(cliError(message, exit)));

/**
 * @internal
 * @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.cli-helpers.require-api-key
 */
export const requireApiKey = Effect.gen(function* requireKey() {
  const config = yield* loadConfig();
  if (Option.isNone(config.apiKey)) {
    return yield* failCli(
      "Sarashina API key is not configured. Set sarashina_api_key or SARASHINA_API_KEY.",
    );
  }
  return config;
});

/** @internal */
export const readStdinText: Effect.Effect<string, CliError, Stdio.Stdio> = Stdio.Stdio.pipe(
  Effect.flatMap((stdio) => stdio.stdin.pipe(Stream.decodeText(), Stream.mkString)),
  Effect.mapError((cause) => cliError(`Failed to read stdin: ${String(cause)}`)),
);

/** @internal */
export const readTextInput = (
  fileOpt: Option.Option<string>,
): Effect.Effect<string, CliError, FileSystem.FileSystem | Stdio.Stdio> =>
  Option.match(fileOpt, {
    onNone: () => readStdinText,
    onSome: (file) =>
      FileSystem.FileSystem.pipe(
        Effect.flatMap((fs) => fs.readFileString(file)),
        Effect.mapError((cause) => cliError(`Cannot read ${file}: ${String(cause)}`)),
      ),
  });

/** @internal */
export const writeTextOutput = (
  outOpt: Option.Option<string>,
  text: string,
): Effect.Effect<void, CliError, FileSystem.FileSystem> =>
  Option.match(outOpt, {
    onNone: () => Console.log(text),
    onSome: (file) =>
      FileSystem.FileSystem.pipe(
        Effect.flatMap((fs) => fs.writeFileString(file, text)),
        Effect.mapError((cause) => cliError(`Cannot write ${file}: ${String(cause)}`)),
      ),
  });

const expandLineEntries = (trimmed: string, splitComma: boolean): readonly string[] => {
  const lines = Str.split(trimmed, "\n");
  if (splitComma) {
    return pipe(lines, Arr.flatMap(Str.split(",")));
  }
  return lines;
};

/** @internal */
export const parseLineEntries = (raw: string, splitComma = false): readonly string[] => {
  const trimmed = Str.trim(raw);
  if (Str.isEmpty(trimmed)) {
    return [];
  }
  const asJson = decodeStringArray(trimmed);
  if (Option.isSome(asJson)) {
    return pipe(asJson.value, Arr.map(Str.trim), Arr.filter(Str.isNonEmpty));
  }
  return pipe(
    expandLineEntries(trimmed, splitComma),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
  );
};

/** @internal */
export const formatGuardCategories = (categories: readonly string[]): string =>
  pipe(
    categories,
    Arr.map((code) =>
      Option.match(Rec.get(GUARD_CATEGORIES, code), {
        onNone: () => code,
        onSome: (label) => `${code}（${label}）`,
      }),
    ),
    Arr.join("、"),
  );
