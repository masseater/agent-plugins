import type { y8 } from "@r_masseater/y8";
import type { turned } from "@r_masseater/y8-rules";

/** @internal */
export type Y8Settings = ReturnType<typeof y8>["settings"]["Type"];

/** @internal */
export type RuleSet = Parameters<ReturnType<typeof turned>>[0];
