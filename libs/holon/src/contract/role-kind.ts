import { Schema } from "effect";

/** @hime5 holon.contract.request.role-kind-by-name */
export const ROLE_KIND = { director: "director", worker: "worker" } as const;

export const RoleKind = Schema.Literals([ROLE_KIND.director, ROLE_KIND.worker]);
