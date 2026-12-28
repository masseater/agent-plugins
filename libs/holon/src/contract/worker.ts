import { Schema } from "effect";

import { ReportedState, Request } from "./request.ts";
import { Body, HttpsUrl, MemberName, ProjectId, RequestId } from "./values.ts";

/** @hime5 holon.contract.worker.read-requests-input */
export const ReadRequestsInput = Schema.Struct({
  as: MemberName,
  id: Schema.optionalKey(RequestId),
  after: Schema.optionalKey(Schema.Int),
});

/** @hime5 holon.contract.worker.read-requests-output */
export const ReadRequestsOutput = Schema.Struct({
  waiting: Schema.Array(Request),
  remaining: Schema.Int,
  held: Schema.Array(Request),
  last: Schema.Int,
  more: Schema.Boolean,
});

/** @hime5 holon.contract.worker.take-request-input */
export const TakeRequestInput = Schema.Struct({
  as: MemberName,
  id: RequestId,
  project: Schema.optionalKey(ProjectId),
  url: Schema.optionalKey(HttpsUrl),
});

/** @hime5 holon.contract.worker.take-request-output */
export const TakeRequestOutput = Schema.Struct({ request: Request });

/** @hime5 holon.contract.worker.report-request-input */
export const ReportRequestInput = Schema.Struct({
  as: MemberName,
  id: RequestId,
  attempt: Schema.Int,
  state: ReportedState,
  text: Body,
  outputs: HttpsUrl.pipe(Schema.Array, Schema.optionalKey),
});
