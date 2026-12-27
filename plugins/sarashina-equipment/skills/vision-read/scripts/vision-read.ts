import { start } from "@r_masseater/node-repo/command";
import { Console, Effect } from "effect";
import { Argument, Command, Flag } from "effect/cli";

import { cliError, requireApiKey } from "#/hooks/lib/cli-helpers.ts";
import { prepareImageDataUrl } from "#/hooks/lib/image-prep.ts";
import { readVision } from "#/hooks/lib/sarashina.ts";
import { ReasoningEffortSchema } from "#/hooks/lib/schema.ts";
import type { ReasoningEffort } from "#/hooks/lib/schema.ts";

/** @hime5 sarashina-equipment.vision-read.version */
const VERSION = "0.0.0";
/** @hime5 sarashina-equipment.vision-read.default-prompt */
const DEFAULT_PROMPT =
  "この画像の内容を読み取り、文字・図表・数値を可能な限り構造化テキスト（Markdown の見出し・表・箇条書き）で正確に書き出してください。";

const runVision = Effect.fn(function* runVision(args: {
  readonly image: string;
  readonly prompt: string;
  readonly effort: ReasoningEffort;
}) {
  const config = yield* requireApiKey;
  const dataUrl = yield* prepareImageDataUrl(args.image).pipe(
    Effect.mapError((cause) => cliError(cause.message)),
  );
  const result = yield* readVision(
    { apiKey: config.apiKey },
    { imageDataUrl: dataUrl, prompt: args.prompt, effort: args.effort },
  ).pipe(Effect.mapError((cause) => cliError(cause.message)));
  yield* Console.log(result);
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.vision-read.scripts.vision-read.command */
const command = Command.make(
  "vision-read",
  {
    image: Argument.File("image", { mustExist: true }).pipe(
      Argument.withDescription("Image file path (PNG/JPEG or convertible via ffmpeg)"),
    ),
    prompt: Flag.String("prompt").pipe(
      Flag.withDescription("Extraction instruction"),
      Flag.withDefault(DEFAULT_PROMPT),
    ),
    effort: Flag.Literals("effort", [
      ReasoningEffortSchema.enums.low,
      ReasoningEffortSchema.enums.medium,
      ReasoningEffortSchema.enums.high,
    ]).pipe(
      Flag.withDescription("Thinking effort"),
      Flag.withDefault(ReasoningEffortSchema.enums.medium),
    ),
  },
  runVision,
);

start({ version: VERSION }, { command });
