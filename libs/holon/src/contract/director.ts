import { Schema } from "effect";

import { Request, State } from "./request.ts";
import {
  Body,
  HttpsUrl,
  MemberName,
  ProjectId,
  RequestId,
  RequestKey,
  RoleName,
} from "./values.ts";

/** @hime5 holon.contract.director.moved */
export const Moved = Schema.Struct({ id: RequestId, role: RoleName, state: State });

/** @hime5 holon.contract.director.role-summary */
const RoleSummary = Schema.Struct({
  name: RoleName,
  takes: Schema.String,
  members: Schema.Array(MemberName),
  isDefault: Schema.Boolean,
  queued: Schema.Int,
});

/** @hime5 holon.contract.director.list-roles-output */
export const ListRolesOutput = Schema.Struct({ roles: Schema.Array(RoleSummary) });

/** @hime5 holon.contract.director.send-request-input */
export const SendRequestInput = Schema.Struct({
  as: MemberName,
  text: Body,
  project: Schema.optionalKey(ProjectId),
  role: Schema.optionalKey(RoleName),
  member: Schema.optionalKey(MemberName),
  url: Schema.optionalKey(HttpsUrl),
  key: Schema.optionalKey(RequestKey),
});

/** @hime5 holon.contract.director.unfinished */
const Unfinished = Schema.Struct({
  id: RequestId,
  holder: Schema.NullOr(MemberName),
  text: Schema.String,
});

/** @hime5 holon.contract.director.send-request-output */
export const SendRequestOutput = Schema.Struct({
  id: RequestId,
  role: RoleName,
  state: State,
  unfinished: Schema.Array(Unfinished),
});

/** @hime5 holon.contract.director.add-to-request-input */
export const AddToRequestInput = Schema.Struct({ as: MemberName, id: RequestId, text: Body });

/** @hime5 holon.contract.director.cancel-request-input */
export const CancelRequestInput = AddToRequestInput;

/** @hime5 holon.contract.director.hand-over-request-input */
export const HandOverRequestInput = Schema.Struct({
  as: MemberName,
  id: RequestId,
  role: Schema.optionalKey(RoleName),
  member: Schema.optionalKey(MemberName),
  attempt: Schema.optionalKey(Schema.Int),
  text: Body,
  outputs: HttpsUrl.pipe(Schema.Array, Schema.optionalKey),
});

/** @hime5 holon.contract.director.read-replies-input */
export const ReadRepliesInput = Schema.Struct({
  as: MemberName,
  id: Schema.optionalKey(RequestId),
  after: Schema.optionalKey(Schema.Int),
});

/** @hime5 holon.contract.director.read-replies-output */
export const ReadRepliesOutput = Schema.Struct({
  requests: Schema.Array(Request),
  last: Schema.Int,
  more: Schema.Boolean,
});
