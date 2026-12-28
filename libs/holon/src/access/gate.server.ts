import { Context } from "effect";
import type { JWTVerifyGetKey } from "jose";

/** @hime5 holon.access.gate.gate-shape */
type GateShape = Readonly<{ issuer: string; audience: string; keys: JWTVerifyGetKey }>;

export class Gate extends Context.Service<Gate, GateShape>()(
  "@r_masseater/holon/access/gate.server/Gate",
) {}
