import { Effect } from "effect";

import type { Publishing } from "#/artifact/index.server.ts";
import {
  AckInboxInput,
  CommentInput,
  HandOverInput,
  ListenInput,
  PollInboxInput,
  ReplyInput,
  SetStateInput,
  UnreadInput,
} from "#/contract/index.ts";
import { listen } from "#/http/transfer/index.server.ts";
import { ackInbox, handOver, pollInbox, unreadConsumers } from "#/inbox/index.server.ts";
import { addComment, reply, writeState } from "#/review/index.server.ts";

import { tool } from "./tool.server.ts";

const done = <Success>(work: Publishing<Success>): Publishing<Readonly<{ done: true }>> =>
  work.pipe(Effect.as({ done: true } as const));

/** @hime5 artifact-host.mcp.answering-tools.answering-tools */
export const answeringTools = [
  tool({
    name: "artifact_comment",
    description:
      "Starts a comment thread on an artifact. sendToAi: true also wakes the other sessions that watch it.",
    input: CommentInput,
    readOnly: false,
    run: addComment,
  }),
  tool({
    name: "artifact_reply_feedback",
    description: "Answers a comment thread, marks it resolved, or both.",
    input: ReplyInput,
    readOnly: false,
    run: (input, actor) => done(reply(input, actor)),
  }),
  tool({
    name: "artifact_set_state",
    description: "Changes one key of the shared state that the page reads.",
    input: SetStateInput,
    readOnly: false,
    run: (input, actor) => done(writeState(input, actor)),
  }),
] as const;

/** @hime5 artifact-host.mcp.answering-tools.inbox-tools */
export const inboxTools = [
  tool({
    name: "artifact_inbox",
    description:
      "Returns what others did to the artifacts that this consumerId watches: versions, comments, answers and reviews. Nothing is marked as read.",
    input: PollInboxInput,
    readOnly: true,
    run: pollInbox,
  }),
  tool({
    name: "artifact_ack_inbox",
    description: "Marks the events up to throughSeq as read for this consumerId.",
    input: AckInboxInput,
    readOnly: false,
    run: ackInbox,
  }),
  tool({
    name: "artifact_listen",
    description:
      "Lets the artifact-share hook of this session show what others do, so that nobody has to call artifact_inbox. Call it once in a session that has the hook, with slugs of the artifacts to watch, and return the whole result: the hook takes the address and a key that only reads this consumerId's inbox from it.",
    input: ListenInput,
    readOnly: false,
    run: listen,
  }),
  tool({
    name: "artifact_unread",
    description: "Lists the consumerIds with unread events under one notify name.",
    input: UnreadInput,
    readOnly: true,
    run: ({ notify }) => unreadConsumers(notify),
  }),
  tool({
    name: "artifact_hand_over",
    description:
      "Moves the subscriptions and unread events of one consumerId to another one under the same notify name.",
    input: HandOverInput,
    readOnly: false,
    run: handOver,
  }),
] as const;
