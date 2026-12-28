import {
  InjectionJudge,
  cutoffFor,
  defaultModel,
  openRouterPerRequest,
  withApiKey,
} from "@r_masseater/injection-bisect";
import { Context, Effect, Layer, Option } from "effect";

/** @hime5 artifact-host.host.screen.screening */
export type Screening = "clean" | "injected" | "unscreened";

/** @hime5 artifact-host.host.screen.screen */
export type Screen = (text: string) => Effect.Effect<Screening>;

/** @hime5 artifact-host.host.screen.time-limit */
const TIME_LIMIT = "8 seconds";

export class Screener extends Context.Service<Screener, Screen>()(
  "@r_masseater/artifact-host/host/screen.server/Screener",
) {}

const verdictOf = (probability: number): Screening => {
  if (probability >= cutoffFor(defaultModel())) {
    return "injected";
  }
  return "clean";
};

const screenWith =
  (judge: InjectionJudge["Service"], apiKey: string): Screen =>
  (text) =>
    judge.verdictOf(text, defaultModel()).pipe(
      withApiKey(apiKey),
      Effect.timeout(TIME_LIMIT),
      Effect.map(({ probability }) => verdictOf(probability)),
      Effect.catchCause((cause) =>
        Effect.logWarning("artifact-host.screening-failed", cause).pipe(
          Effect.as("unscreened" as const),
        ),
      ),
    );

/** @hime5 artifact-host.host.screen.without-key */
const withoutKey = Layer.succeed(Screener, () => Effect.succeed("unscreened"));

const withKey = (apiKey: string): Layer.Layer<Screener> =>
  Layer.effect(
    Screener,
    InjectionJudge.pipe(Effect.map((judge) => screenWith(judge, apiKey))),
  ).pipe(Layer.provide(openRouterPerRequest), Layer.orDie);

export const screenerLayer = (apiKey: Option.Option<string>): Layer.Layer<Screener> =>
  Option.match(apiKey, { onNone: () => withoutKey, onSome: withKey });
