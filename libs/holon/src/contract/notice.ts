import { Schema } from "effect";

import { MemberName, ProjectId } from "./values.ts";

/**
 * @hime5 holon.contract.notice.wake-notice
 * @stability experimental
 */
export const WakeNotice = Schema.Struct({
  id: Schema.NonEmptyString,
  notify: Schema.NonEmptyArray(MemberName),
  project: Schema.NullOr(ProjectId),
});
