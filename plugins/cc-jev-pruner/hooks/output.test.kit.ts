import type { Engine } from "./engine.js";
import type { Ask } from "./jev.js";
import type { TrimFailure } from "./output-plan.js";
import { trimOutput } from "./output-trim.js";
import type { TrimInput, TrimOptions, TrimResult } from "./output-types.js";
import { jsonText } from "./request.js";
import { estimateStateTokens } from "./tokens.js";
import { Effect, Option } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-output-test-kit.default-trim-options */
const DEFAULT_TRIM_OPTIONS: TrimOptions = {
  minTokens: 10_000,
  chunkLines: 20,
  chunkChars: 0,
  keepThreshold: 0.5,
  maxStateTokens: 20_000,
  maxChars: 0,
  maxScoringRequests: 40,
  compactMarkers: false,
};

export const stateTokensOf = (state: object): number => estimateStateTokens(jsonText(state));

/** @hime5 cc-jev-pruner.hooks-output-test-kit.trimming */
export interface Trimming {
  readonly command: string;
  readonly goal: string;
  readonly output: string;
  readonly fullOutputPath?: string;
  readonly messages?: TrimInput["messages"];
}

export const inputOf = (trimming: Trimming): TrimInput => ({
  command: trimming.command,
  goal: trimming.goal,
  output: trimming.output,
  fullOutputPath: Option.fromUndefinedOr(trimming.fullOutputPath),
  messages: trimming.messages ?? [],
});

const optionsOf = (options: Partial<TrimOptions>): TrimOptions => ({
  ...DEFAULT_TRIM_OPTIONS,
  ...options,
});

export const trim = (
  trimming: Trimming,
  ask: Ask,
  options: Partial<TrimOptions> = {},
): Effect.Effect<TrimResult, TrimFailure, Engine> =>
  trimOutput(inputOf(trimming), ask, optionsOf(options));

export const failureOf = (
  trimming: Trimming,
  ask: Ask,
  options: Partial<TrimOptions> = {},
): Effect.Effect<string, never, Engine> =>
  Effect.match(trim(trimming, ask, options), {
    onFailure: (failure) => failure.reason,
    onSuccess: () => "",
  });
