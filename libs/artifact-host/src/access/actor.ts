import { Schema } from "effect";

import { TokenScope } from "#/contract/index.ts";

/** @hime5 artifact-host.access.actor.actor-schema */
export const ActorSchema = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal("token"),
    scope: TokenScope,
    id: Schema.NonEmptyString,
  }),
  Schema.Struct({ kind: Schema.Literal("person"), email: Schema.NonEmptyString }),
  Schema.Struct({ kind: Schema.Literal("guest") }),
]);

export type Actor = typeof ActorSchema.Type;

/** @hime5 artifact-host.access.actor.guest */
export const GUEST: Actor = { kind: "guest" };

export const actorIdOf = (actor: Actor): string => {
  if (actor.kind === "token") {
    return `token:${actor.id}`;
  }
  if (actor.kind === "person") {
    return `person:${actor.email}`;
  }
  return "guest";
};
