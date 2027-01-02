import { Schema } from "effect";

import { PERMISSION_DECISION } from "#/claude/index.ts";

/** @hime5 agent-effect-plugins.agent-plugins-outputs.context */
const Context = Schema.Struct({ additional_context: Schema.NonEmptyString });

/** @hime5 agent-effect-plugins.agent-plugins-outputs.allow */
const Allow = Schema.Struct({ decision: Schema.Literal(PERMISSION_DECISION.allow) });

/** @hime5 agent-effect-plugins.agent-plugins-outputs.objection */
const Objection = Schema.Struct({
  decision: Schema.Literals([PERMISSION_DECISION.deny, PERMISSION_DECISION.continue]),
  reason: Schema.NonEmptyString,
});

/** @hime5 agent-effect-plugins.agent-plugins-outputs.output-schema */
export const PortableOutputSchema = Schema.Union([Objection, Allow, Context]);

export type PortableOutput = typeof PortableOutputSchema.Type;
