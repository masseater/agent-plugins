import { numberOption } from "../options.js";
import { Option, Predicate, pipe } from "../vendor/effect.js";
import { MIN_OUTPUT_TOKENS } from "./classify/index.js";

/** @hime5 cc-jev-pruner.hooks-bash-config.lower-bound */
const LOWER_BOUND = 0;

/** @hime5 cc-jev-pruner.hooks-bash-config.bash-config */
export interface BashConfig {
  readonly chunkChars: number;
  readonly diagnostics: boolean;
  readonly chunkLines: number;
  readonly keepThreshold: number;
  readonly maxStateTokens: number;
  readonly maxScoringRequests: number;
  readonly minTokens: number;
  readonly persistedOutputs: boolean;
  readonly persistedMaxChars: number;
}

const DEFAULTS: BashConfig = {
  chunkChars: 0,
  diagnostics: false,
  chunkLines: 20,
  keepThreshold: 0.5,
  maxStateTokens: 20_000,
  maxScoringRequests: 14,
  minTokens: MIN_OUTPUT_TOKENS,
  persistedOutputs: true,
  persistedMaxChars: 8000,
};

/** @hime5 cc-jev-pruner.hooks-bash-config.bash-options */
type BashOptions = Readonly<Partial<Record<keyof BashConfig, unknown>>>;

const numberOf = (options: BashOptions, key: keyof BashConfig): number =>
  Option.getOrElse(numberOption(options, key), () => Number(DEFAULTS[key]));

const booleanOf = (options: BashOptions, key: "diagnostics" | "persistedOutputs"): boolean =>
  pipe(
    Option.fromNullishOr(options[key]),
    Option.filter((value) => Predicate.isBoolean(value)),
    Option.getOrElse(() => DEFAULTS[key]),
  );

export const resolveBashConfig = (options: BashOptions): BashConfig => ({
  chunkChars: Math.max(LOWER_BOUND, numberOf(options, "chunkChars")),
  diagnostics: booleanOf(options, "diagnostics"),
  chunkLines: numberOf(options, "chunkLines"),
  keepThreshold: numberOf(options, "keepThreshold"),
  maxStateTokens: numberOf(options, "maxStateTokens"),
  maxScoringRequests: Math.max(LOWER_BOUND, Math.floor(numberOf(options, "maxScoringRequests"))),
  minTokens: Math.max(MIN_OUTPUT_TOKENS, numberOf(options, "minTokens")),
  persistedOutputs: booleanOf(options, "persistedOutputs"),
  persistedMaxChars: numberOf(options, "persistedMaxChars"),
});
