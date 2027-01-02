import type { definePlugin, defineRule, headingsOf, sectionsOf } from "@r_masseater/y8";

/** @internal */
export type Rule = Parameters<typeof definePlugin>[0]["rules"][string];

/** @internal */
export type RuleContext = Parameters<Parameters<typeof defineRule>[0]["create"]>[0];

/** @internal */
export type Report = Parameters<RuleContext["report"]>[0];

/** @internal */
export type MarkdownNode = RuleContext["root"];

/** @internal */
export type Heading = ReturnType<typeof headingsOf>[number];

/** @internal */
export type Section = ReturnType<typeof sectionsOf>[number];
