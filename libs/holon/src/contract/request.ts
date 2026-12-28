import { Schema } from "effect";

import { HttpsUrl, MemberName, ProjectId, RequestId, RoleName } from "./values.ts";

/** @hime5 holon.contract.request.state */
export const State = Schema.Enum({
  queued: "queued",
  working: "working",
  waiting: "waiting",
  done: "done",
  failed: "failed",
  canceled: "canceled",
});

export const Finished = Schema.Literals([
  State.enums.done,
  State.enums.failed,
  State.enums.canceled,
]);

export const Closed = Schema.Literals([State.enums.done, State.enums.canceled]);

export const ReportedState = Schema.Literals([
  State.enums.working,
  State.enums.waiting,
  State.enums.done,
  State.enums.failed,
]);

/** @hime5 holon.contract.request.entry-kind */
export const EntryKind = Schema.Enum({
  note: "note",
  question: "question",
  answer: "answer",
  result: "result",
  failure: "failure",
  handover: "handover",
  take: "take",
  cancel: "cancel",
});

/** @hime5 holon.contract.request.role-kind */
export const RoleKind = Schema.Literals(["director", "worker"]);

/** @hime5 holon.contract.request.entry */
export const Entry = Schema.Struct({
  seq: Schema.Int,
  requestId: RequestId,
  kind: EntryKind,
  by: MemberName,
  text: Schema.String,
  at: Schema.Int,
});

/** @hime5 holon.contract.request.request */
export const Request = Schema.Struct({
  id: RequestId,
  director: MemberName,
  directorUrl: Schema.NullOr(HttpsUrl),
  project: Schema.NullOr(ProjectId),
  role: RoleName,
  member: Schema.NullOr(MemberName),
  holder: Schema.NullOr(MemberName),
  state: State,
  text: Schema.String,
  outputs: Schema.Array(HttpsUrl),
  entries: Schema.Array(Entry),
  attempt: Schema.Int,
  createdAt: Schema.Int,
  lastReportAt: Schema.NullOr(Schema.Int),
});
