import type { definePlugin, headingsOf, sectionsOf, y8 } from "@r_masseater/y8";
import type { turned } from "@r_masseater/y8-rules";

/** @internal */
export type Y8Settings = ReturnType<typeof y8>["settings"]["Type"];

/** @internal */
export type Rule = Parameters<typeof definePlugin>[0]["rules"][string];

/** @internal */
export type RuleContext = Parameters<typeof headingsOf>[0];

/** @internal */
export type Report = Parameters<RuleContext["report"]>[0];

/** @internal */
export type MarkdownNode = RuleContext["root"];

/** @internal */
export type Heading = ReturnType<typeof headingsOf>[number];

/** @internal */
export type Section = ReturnType<typeof sectionsOf>[number];

/** @internal */
export type RuleSet = Parameters<ReturnType<typeof turned>>[0];

/** @internal */
export type Rules = ReturnType<ReturnType<typeof turned>>;
