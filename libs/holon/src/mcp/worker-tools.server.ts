import {
  Moved,
  ReadRequestsInput,
  ReadRequestsOutput,
  ReportRequestInput,
  TakeRequestInput,
  TakeRequestOutput,
} from "#/contract/index.ts";
import { readRequests, reportRequest, takeRequest } from "#/requests/index.server.ts";

import { tool } from "./tool.server.ts";

/** @hime5 holon.mcp.worker-tools.worker-tools */
export const workerTools = [
  tool({
    name: "read_requests",
    description:
      "Worker: reads the requests that wait for your roles, oldest first, and what was added to the requests that you hold: answers, notes and cancellations. Reading takes nothing. as is your own registered name. Pass last of the previous call as after, which marks everything up to it as read. Pass id to read one request in full with its whole history.",
    input: ReadRequestsInput,
    output: ReadRequestsOutput,
    readOnly: false,
    next: "Take one with take_request before you work on it. Stop working on a held request that is no longer yours or is canceled. Next time, pass last as after.",
    run: readRequests,
  }),
  tool({
    name: "take_request",
    description:
      "Worker: takes one waiting request and makes you its only holder. Returns it in full with its history. Pass url for the place where you work on it, and project when the request has none.",
    input: TakeRequestInput,
    output: TakeRequestOutput,
    readOnly: false,
    next: "Keep attempt and pass it to report_request. Report at every milestone with the URLs of unfinished work in outputs, and also right before you push or publish: if the report is refused, stop. Read answers with read_requests and this id.",
    run: takeRequest,
  }),
  tool({
    name: "report_request",
    description:
      "Worker: reports on a request that you hold. state working is progress, waiting asks the director the question in text, done gives the result, and failed says why it cannot be finished. Pass attempt from take_request, and in outputs the URLs of what you made, finished or not. A refused report means that someone else holds the request now.",
    input: ReportRequestInput,
    output: Moved,
    readOnly: false,
    next: "After waiting, read the answer with read_requests and this id. After done or failed, the request is closed.",
    run: reportRequest,
  }),
] as const;
