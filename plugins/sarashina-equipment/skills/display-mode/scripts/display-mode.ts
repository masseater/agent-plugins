import { start } from "@r_masseater/node-repo/command";
import { Console, Effect, Layer, Option } from "effect";
import { Command, Flag } from "effect/cli";
import { Digest } from "effect/crypto";

import { loadConfig } from "#/hooks/lib/config.ts";
import { isDisplayOn, sessionsStore, setDisplayOn } from "#/hooks/lib/store.ts";

/** @hime5 sarashina-equipment.display-mode.version */
const VERSION = "0.0.0";

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.display-mode.scripts.display-mode.session-flags */
const sessionFlags = {
  session: Flag.String("session").pipe(Flag.withDescription("Claude Code session ID")),
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.display-mode.scripts.display-mode.session-args */
interface SessionArgs {
  readonly session: string;
}

const turnOn = Effect.fn(function* turnOn({ session }: SessionArgs) {
  yield* setDisplayOn(session, true);
  const config = yield* loadConfig();
  if (Option.isNone(config.apiKey)) {
    yield* Console.log(
      "Japanese display mode is on, but no Sarashina API key is configured. Set sarashina_api_key or SARASHINA_API_KEY.",
    );
    return;
  }
  yield* Console.log(
    `Japanese display mode is on (sarashina3.2-translate, style: ${config.translateStyle}).`,
  );
});

const turnOff = Effect.fn(function* turnOff({ session }: SessionArgs) {
  yield* setDisplayOn(session, false);
  yield* Console.log("Japanese display mode is off.");
});

const status = Effect.fn(function* status({ session }: SessionArgs) {
  const config = yield* loadConfig();
  const active = yield* isDisplayOn(session, config.enableDisplayTranslate);
  let keyState = "missing";
  if (Option.isSome(config.apiKey)) {
    keyState = "configured";
  }
  let modeLabel = "off";
  if (active) {
    modeLabel = "on";
  }
  yield* Console.log(`mode: ${modeLabel}\nstyle: ${config.translateStyle}\napi_key: ${keyState}`);
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.display-mode.scripts.display-mode.command */
const command = Command.make("display-mode").pipe(
  Command.withSubcommands([
    Command.make("on", sessionFlags, turnOn),
    Command.make("off", sessionFlags, turnOff),
    Command.make("status", sessionFlags, status),
  ]),
  Command.provide(Layer.mergeAll(Digest.layerWebCrypto, sessionsStore)),
);

start({ version: VERSION }, { command });
