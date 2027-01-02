import { Config } from "effect";

/** @hime5 plamo-ja.hooks.lib.config.auto-on */
export const autoOn = Config.String("PLAMO_JA_AUTO").pipe(
  Config.map((value) => value === "on"),
  Config.withDefault(false),
);
