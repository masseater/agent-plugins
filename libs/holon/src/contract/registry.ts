import { Schema } from "effect";

import { RoleKind } from "./role-kind.ts";
import { MemberName, RoleName } from "./values.ts";

/** @hime5 holon.contract.registry.save-role-input */
export const SaveRoleInput = Schema.Struct({
  name: RoleName,
  kind: RoleKind,
  takes: Schema.NonEmptyString,
  isDefault: Schema.optionalKey(Schema.Boolean),
});

/** @hime5 holon.contract.registry.save-role-output */
export const SaveRoleOutput = Schema.Struct({ name: RoleName });

/** @hime5 holon.contract.registry.save-member-input */
export const SaveMemberInput = Schema.Struct({
  name: MemberName,
  roles: Schema.NonEmptyArray(RoleName),
});

/** @hime5 holon.contract.registry.save-member-output */
export const SaveMemberOutput = Schema.Struct({
  name: MemberName,
  roles: Schema.Array(RoleName),
});
