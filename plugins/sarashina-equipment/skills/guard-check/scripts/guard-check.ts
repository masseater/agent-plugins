import { start } from "@r_masseater/node-repo/command";
import type { Option } from "effect";
import { Console, Effect, String as Str } from "effect";
import { Argument, Command } from "effect/cli";

import {
  EXIT_UNSAFE,
  cliError,
  failCli,
  formatGuardCategories,
  readTextInput,
  requireApiKey,
} from "#/hooks/lib/cli-helpers.ts";
import { guardText } from "#/hooks/lib/sarashina.ts";

/** @hime5 sarashina-equipment.guard-check.version */
const VERSION = "0.0.0";

const runGuard = Effect.fn(function* runGuard(args: { readonly file: Option.Option<string> }) {
  const config = yield* requireApiKey;
  const text = yield* readTextInput(args.file);
  if (Str.isEmpty(Str.trim(text))) {
    return yield* failCli("Input text is empty.");
  }
  const verdict = yield* guardText({ apiKey: config.apiKey }, text).pipe(
    Effect.mapError((cause) => cliError(cause.message)),
  );
  if (verdict.status === "safe") {
    return yield* Console.log("安全");
  }
  return yield* failCli(`有害: ${formatGuardCategories(verdict.categories)}`, EXIT_UNSAFE);
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.guard-check.scripts.guard-check.command */
const command = Command.make(
  "guard-check",
  {
    file: Argument.File("file", { mustExist: true }).pipe(
      Argument.withDescription("Text file to inspect (reads stdin when omitted)"),
      Argument.optional,
    ),
  },
  runGuard,
);

start({ version: VERSION }, { command });
