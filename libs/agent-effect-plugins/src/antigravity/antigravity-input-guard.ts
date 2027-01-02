import { Schema } from "effect";

/** @hime5 agent-effect-plugins.antigravity-inputs.event-call */
const EventCall = Schema.Struct({ hookEventName: Schema.String });

export const isAntigravityInput = Schema.is(EventCall);
