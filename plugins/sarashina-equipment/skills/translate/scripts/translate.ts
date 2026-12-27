import { start } from "@r_masseater/node-repo/command";
import { Array as Arr, Effect, FileSystem, Option, pipe } from "effect";
import { Argument, Command, Flag } from "effect/cli";

import {
  EXIT_UNTRANSLATED,
  cliError,
  failCli,
  requireApiKey,
  writeTextOutput,
} from "#/hooks/lib/cli-helpers.ts";
import { translateMarkdown } from "#/hooks/lib/markdown-chunks.ts";
import { translateText } from "#/hooks/lib/sarashina.ts";
import { LangSchema, TranslateDirectionSchema, TranslateStyleSchema } from "#/hooks/lib/schema.ts";
import type {
  Lang,
  TranslateDirection,
  TranslateRequest,
  TranslateStyle,
} from "#/hooks/lib/schema.ts";

/** @hime5 sarashina-equipment.translate.version */
const VERSION = "0.0.0";

const directionOf = (from: Lang, to: Lang): TranslateDirection => {
  if (from === LangSchema.enums.en && to === LangSchema.enums.ja) {
    return TranslateDirectionSchema.enums.enToJa;
  }
  return TranslateDirectionSchema.enums.jaToEn;
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.translate.scripts.translate.translate-spec */
interface TranslateSpec {
  readonly text: string;
  readonly from: Lang;
  readonly to: Lang;
  readonly style: TranslateStyle;
}

const requestFor = (spec: TranslateSpec): TranslateRequest => {
  if (spec.to === LangSchema.enums.ja) {
    return { text: spec.text, source_lang: spec.from, target_lang: spec.to, style: spec.style };
  }
  return { text: spec.text, source_lang: spec.from, target_lang: spec.to };
};

const reportFailures = Effect.fn(function* reportFailures(
  failed: readonly string[],
  out: Option.Option<string>,
  text: string,
) {
  yield* writeTextOutput(out, text);
  if (Arr.isReadonlyArrayNonEmpty(failed)) {
    const report = pipe(
      failed,
      Arr.map((line) => `untranslated: ${line}`),
      Arr.join("\n"),
    );
    return yield* failCli(report, EXIT_UNTRANSLATED);
  }
  return yield* Effect.void;
});

const runTranslate = Effect.fn(function* runTranslate(args: {
  readonly input: string;
  readonly from: Lang;
  readonly to: Lang;
  readonly style: Option.Option<TranslateStyle>;
  readonly out: Option.Option<string>;
}) {
  if (args.from === args.to) {
    return yield* failCli("Source and target languages must differ (en/ja).");
  }
  const config = yield* requireApiKey;
  const fs = yield* FileSystem.FileSystem;
  const source = yield* fs
    .readFileString(args.input)
    .pipe(Effect.mapError((cause) => cliError(`Cannot read input: ${String(cause)}`)));
  const style = Option.getOrElse(args.style, () => config.translateStyle);
  const rendered = yield* translateMarkdown(
    source,
    { initialFence: Option.none(), direction: directionOf(args.from, args.to) },
    (text) =>
      translateText(
        { apiKey: config.apiKey },
        requestFor({ text, from: args.from, to: args.to, style }),
      ),
  );
  return yield* reportFailures(rendered.failed, args.out, rendered.text);
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.translate.scripts.translate.command */
const command = Command.make(
  "translate",
  {
    input: Argument.File("input", { mustExist: true }).pipe(
      Argument.withDescription("Markdown file to translate"),
    ),
    from: Flag.Literals("from", [LangSchema.enums.en, LangSchema.enums.ja]).pipe(
      Flag.withDescription("Source language"),
      Flag.withDefault(LangSchema.enums.en),
    ),
    to: Flag.Literals("to", [LangSchema.enums.en, LangSchema.enums.ja]).pipe(
      Flag.withDescription("Target language"),
      Flag.withDefault(LangSchema.enums.ja),
    ),
    style: Flag.Literals("style", [
      TranslateStyleSchema.enums.auto,
      TranslateStyleSchema.enums.plain,
      TranslateStyleSchema.enums.polite,
    ]).pipe(Flag.withDescription("Japanese output style"), Flag.optional),
    out: Flag.File("out").pipe(Flag.withDescription("Output file path"), Flag.optional),
  },
  runTranslate,
);

start({ version: VERSION }, { command });
