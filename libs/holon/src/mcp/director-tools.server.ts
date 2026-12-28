import { Schema } from "effect";

import {
  AddToRequestInput,
  CancelRequestInput,
  HandOverRequestInput,
  ListRolesOutput,
  Moved,
  ReadRepliesInput,
  ReadRepliesOutput,
  SendRequestInput,
  SendRequestOutput,
} from "#/contract/index.ts";
import {
  addToRequest,
  cancelRequest,
  handOverRequest,
  listRoles,
  readReplies,
  sendRequest,
} from "#/requests/index.server.ts";

import { tool } from "./tool.server.ts";

/** @hime5 holon.mcp.director-tools.director-tools */
export const directorTools = [
  tool({
    name: "list_roles",
    description:
      "Director: lists the worker roles, what each one takes, who has it and how many requests wait for it. Read it when you do not know which role to send work to.",
    input: Schema.Struct({}),
    output: ListRolesOutput,
    readOnly: true,
    next: "Send the work with send_request. Leave out role to use the default one.",
    run: () => listRoles,
  }),
  tool({
    name: "send_request",
    description:
      "Director: sends work to a role and returns at once. as is your own registered name, and the answers go there. Leave out role for the default one, and pass member only when one specific member must do it. Pass project so that work on the same project is found, url for the conversation that asks, and the same key when you send the same request again. The result lists the unfinished requests of that project.",
    input: SendRequestInput,
    output: SendRequestOutput,
    readOnly: false,
    next: "Do not wait for the result. Go on with the conversation and call read_replies later. If a request in unfinished already covers this work, cancel this one.",
    run: sendRequest,
  }),
  tool({
    name: "add_to_request",
    description:
      "Director: adds information to an unfinished request. On a request in the state waiting it answers the question of the worker, who then goes on.",
    input: AddToRequestInput,
    output: Moved,
    readOnly: false,
    next: "The worker reads it with read_requests. Call read_replies later.",
    run: addToRequest,
  }),
  tool({
    name: "cancel_request",
    description: "Director: cancels an unfinished request. Say why in text.",
    input: CancelRequestInput,
    output: Moved,
    readOnly: false,
    next: "Nothing more is needed. The worker is told to stop.",
    run: cancelRequest,
  }),
  tool({
    name: "hand_over_request",
    description:
      "Director: puts a request back in the queue for another worker, also a failed one. text tells the next worker what is done and what is left, and outputs lists the branches and pages with unfinished work. Leave out role to keep it, and leave out member to let anyone with the role take it. Pass attempt to act only while that attempt still holds the request.",
    input: HandOverRequestInput,
    output: Moved,
    readOnly: false,
    next: "The next worker takes it with take_request. Reports from the earlier attempt are refused from now on.",
    run: handOverRequest,
  }),
  tool({
    name: "read_replies",
    description:
      "Director: reads the results, questions and notes that you have not read. Pass last of the previous call as after, which marks everything up to it as read. Pass id to read one request in full with its whole history.",
    input: ReadRepliesInput,
    output: ReadRepliesOutput,
    readOnly: false,
    next: "Answer a request in the state waiting with add_to_request. Next time, pass last as after. If more is true, call again now.",
    run: readReplies,
  }),
] as const;
