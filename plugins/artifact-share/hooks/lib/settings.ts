import { Config, Effect, Option, Redacted, String as Str } from "effect";

/** @hime5 artifact-share.hooks.lib.settings.host-settings */
export type HostSettings = Readonly<{ url: string; token: Redacted.Redacted }>;

export const filled = (name: string): Effect.Effect<Option.Option<string>> =>
  Config.String(name).pipe(
    Effect.map(Str.trim),
    Effect.option,
    Effect.map(Option.filter(Str.isNonEmpty)),
  );

const either = (option: string, variable: string): Effect.Effect<Option.Option<string>> =>
  Effect.all([filled(option), filled(variable)], { concurrency: 1 }).pipe(
    Effect.map(([chosen, fallback]) => Option.orElse(chosen, () => fallback)),
  );

const originOf = Option.liftThrowable((text: string) => new URL(text).origin);

/** @internal */
export const hostSettings = Effect.fn(function* hostSettings() {
  const url = yield* either("CLAUDE_PLUGIN_OPTION_SERVER_URL", "ARTIFACT_SHARE_URL");
  const token = yield* either("CLAUDE_PLUGIN_OPTION_ACCESS_TOKEN", "ARTIFACT_SHARE_TOKEN");
  return Option.all({
    url: url.pipe(Option.flatMap(originOf)),
    token: token.pipe(Option.map((text) => Redacted.make(text))),
  });
});
