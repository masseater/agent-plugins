import { start } from "@r_masseater/node-repo/command";
import { Console, Duration, Effect, Layer, Option, Runtime, Schema } from "effect";
import { Command, Flag } from "effect/cli";
import { Digest } from "effect/crypto";

import { serverCommand, serverUrl } from "#/hooks/lib/config.ts";
import { isActive } from "#/hooks/lib/hook.ts";
import { isServerUp } from "#/hooks/lib/plamo.ts";
import { installRuntime } from "#/hooks/lib/runtime.ts";
import { ensureServer } from "#/hooks/lib/server.ts";
import { clearHistory, sessions, setOn } from "#/hooks/lib/store.ts";

/** @hime5 plamo-ja.display-mode.plamo-ja.version */
const VERSION = "0.0.0";
/** @hime5 plamo-ja.display-mode.plamo-ja.server-wait-minutes */
const SERVER_WAIT_MINUTES = 1;
/** @hime5 plamo-ja.display-mode.plamo-ja.server-wait */
const SERVER_WAIT = Duration.minutes(SERVER_WAIT_MINUTES);
/** @hime5 plamo-ja.display-mode.plamo-ja.unsupported */
const UNSUPPORTED = 1;

const taggedError = Schema.TaggedError;

class Unsupported extends taggedError<Unsupported, { readonly brand: unique symbol }>()(
  "Unsupported",
  { message: Schema.String },
) {
  public override readonly [Runtime.errorExitCode] = UNSUPPORTED;
}

/** @hime5 plamo-ja.display-mode.plamo-ja.session-flags */
const sessionFlags = {
  session: Flag.String("session").pipe(Flag.withDescription("The Claude Code session ID")),
};

/** @hime5 plamo-ja.display-mode.plamo-ja.session */
interface Session {
  readonly session: string;
}

const turnedOnMessage = (url: string, up: boolean): string => {
  if (up) {
    return `Japanese display mode is on. PLaMo server: ${url}`;
  }
  return (
    `Japanese display mode is on, but no PLaMo server answers at ${url}. ` +
    "Text is shown in English until one starts. Run `plamo-ja.ts install` to see why the bundled " +
    "server could not start, or set PLAMO_JA_SERVER_COMMAND or PLAMO_JA_URL."
  );
};

const turnOn = Effect.fn(function* turnOn({ session }: Session) {
  yield* setOn(session, true);
  const url = yield* serverUrl;
  const command = yield* serverCommand;
  const up = yield* ensureServer(url, command, SERVER_WAIT);
  yield* Console.log(turnedOnMessage(url, up));
});

const turnOff = Effect.fn(function* turnOff({ session }: Session) {
  yield* setOn(session, false);
  yield* Console.log("Japanese display mode is off.");
});

const reset = Effect.fn(function* reset({ session }: Session) {
  yield* clearHistory(session);
  yield* Console.log("Translation history cleared.");
});

const upOrDown = (up: boolean): string => {
  if (up) {
    return "up";
  }
  return "down";
};

const onOrOff = (on: boolean): string => {
  if (on) {
    return "on";
  }
  return "off";
};

const status = Effect.fn(function* status({ session }: Session) {
  const url = yield* serverUrl;
  const up = yield* isServerUp(url);
  const active = yield* isActive(session);
  yield* Console.log(`mode: ${onOrOff(active)}\nserver: ${url} (${upOrDown(up)})`);
});

const install = Effect.fn(function* install() {
  const runtime = yield* installRuntime();
  return yield* Option.match(runtime, {
    onNone: () =>
      Effect.fail(
        Unsupported.make({
          message: `No llama-server build is pinned for ${process.platform}-${process.arch}.`,
        }),
      ),
    onSome: (ready) => Console.log(`PLaMo runtime is ready in ${ready.root}`),
  });
});

/** @hime5 plamo-ja.display-mode.plamo-ja.command */
const command = Command.make("plamo-ja").pipe(
  Command.withSubcommands([
    Command.make("on", sessionFlags, turnOn),
    Command.make("off", sessionFlags, turnOff),
    Command.make("reset", sessionFlags, reset),
    Command.make("status", sessionFlags, status),
    Command.make("install", {}, install),
  ]),
  Command.provide(Layer.mergeAll(Digest.layerWebCrypto, sessions)),
);

start({ version: VERSION }, { command });
