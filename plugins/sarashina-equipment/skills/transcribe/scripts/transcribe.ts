import { start } from "@r_masseater/node-repo/command";
import { Array as Arr, Effect, Option } from "effect";
import { Argument, Command, Flag } from "effect/cli";

import {
  DEFAULT_BIASING_THRESHOLD,
  collectRepoKeywords,
  prepareAudioChunks,
  validateKeywordsAndReadings,
} from "#/hooks/lib/audio-prep.ts";
import type { ValidatedBias } from "#/hooks/lib/audio-prep.ts";
import { cliError, requireApiKey, writeTextOutput } from "#/hooks/lib/cli-helpers.ts";
import { transcribeAudio } from "#/hooks/lib/sarashina.ts";
import type { TranscribeParams } from "#/hooks/lib/sarashina.ts";

/** @hime5 sarashina-equipment.transcribe.version */
const VERSION = "0.0.0";
/** @hime5 sarashina-equipment.transcribe.one */
const ONE = 1;

const buildParams = (wav: Uint8Array, bias: ValidatedBias): TranscribeParams => ({
  wav,
  keywords: bias.keywords,
  keywordReadings: bias.keywordReadings,
  biasingThreshold: bias.biasingThreshold,
});

const runTranscribe = Effect.fn(function* runTranscribe(args: {
  readonly audio: string;
  readonly keywords: Option.Option<string>;
  readonly readings: Option.Option<string>;
  readonly threshold: number;
  readonly out: Option.Option<string>;
  readonly cwd: Option.Option<string>;
}) {
  const config = yield* requireApiKey;
  const cwd = Option.getOrElse(args.cwd, () => process.cwd());
  const collected = yield* collectRepoKeywords(cwd, args.keywords, args.readings).pipe(
    Effect.mapError((cause) => cliError(cause.message)),
  );
  const bias = yield* validateKeywordsAndReadings(
    collected.keywords,
    collected.readings,
    args.threshold,
  ).pipe(Effect.mapError((cause) => cliError(cause.message)));
  const chunks = yield* prepareAudioChunks(args.audio).pipe(
    Effect.mapError((cause) => cliError(cause.message)),
  );
  const transcripts = yield* Effect.forEach(
    chunks,
    (wav) =>
      transcribeAudio({ apiKey: config.apiKey }, buildParams(wav, bias)).pipe(
        Effect.mapBoth({
          onFailure: (cause) => cliError(cause.message),
          onSuccess: (result) => result.text,
        }),
      ),
    { concurrency: ONE },
  );
  yield* writeTextOutput(args.out, Arr.join(transcripts, "\n"));
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.transcribe.scripts.transcribe.command */
const command = Command.make(
  "transcribe",
  {
    audio: Argument.File("audio", { mustExist: true }).pipe(
      Argument.withDescription("Audio file path to transcribe"),
    ),
    keywords: Flag.File("keywords", { mustExist: true }).pipe(
      Flag.withDescription("JSON array or newline/comma-separated keywords file"),
      Flag.optional,
    ),
    readings: Flag.File("readings", { mustExist: true }).pipe(
      Flag.withDescription("JSON array or newline/comma-separated katakana readings file"),
      Flag.optional,
    ),
    threshold: Flag.Finite("threshold").pipe(
      Flag.withDescription("Keyword biasing threshold in (0, 1]"),
      Flag.withDefault(DEFAULT_BIASING_THRESHOLD),
    ),
    out: Flag.File("out").pipe(Flag.withDescription("Output text file path"), Flag.optional),
    cwd: Flag.Directory("cwd").pipe(
      Flag.withDescription("Repository root used to gather keyword candidates"),
      Flag.optional,
    ),
  },
  runTranscribe,
);

start({ version: VERSION }, { command });
