import { addContext, defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Duration, Effect, Option } from "effect";
import type { HttpClientError } from "effect/http";

import {
  calls,
  claimEvents,
  hasBlocking,
  introduce,
  introduceAgain,
  listeningIn,
  listeningOf,
  noticeOf,
  rememberListening,
  rememberPlace,
  sessions,
  stopListening,
  unreadEvents,
} from "./lib/index.ts";
import type { HostListening, InboxEvent } from "./lib/index.ts";

/** @hime5 artifact-share.hooks.inbox-notify.time-limit */
const TIME_LIMIT = Duration.fromInputUnsafe("2 seconds");

/** @hime5 artifact-share.hooks.inbox-notify.unauthorized */
const UNAUTHORIZED = 401;

/** @hime5 artifact-share.hooks.inbox-notify.artifact-tools */
const ARTIFACT_TOOLS = { matcher: "mcp__.*(?:artifact_[a-z_]+|codemode_execute)$" };

const newsFor = Effect.fn(function* newsFor(
  host: HostListening,
  matters: (events: readonly InboxEvent[]) => boolean,
) {
  const unread = yield* unreadEvents(host);
  if (!matters(unread.events)) {
    return Option.none<string>();
  }
  const claimed = yield* claimEvents(host, unread);
  if (!matters(claimed)) {
    return Option.none<string>();
  }
  const notice = yield* noticeOf(host.url, claimed);
  return Option.some(notice);
});

const isKeyRefused = ({ response }: HttpClientError.HttpClientError): boolean =>
  Option.fromUndefinedOr(response).pipe(Option.exists(({ status }) => status === UNAUTHORIZED));

const news = Effect.fn(function* news(
  session: string,
  matters: (events: readonly InboxEvent[]) => boolean,
) {
  const listening = yield* listeningOf(session);
  if (Option.isNone(listening)) {
    return Option.none<string>();
  }
  return yield* newsFor(listening.value, matters).pipe(
    Effect.tapErrorTag("HttpClientError", (failure) =>
      stopListening(session).pipe(Effect.when(Effect.sync(() => isKeyRefused(failure)))),
    ),
    Effect.timeout(TIME_LIMIT),
    Effect.tapError((failure) => Effect.logDebug(`artifact-share: ${String(failure)}`)),
    Effect.orElseSucceed(() => Option.none<string>()),
  );
});

type Input = Parameters<
  ReturnType<
    typeof defineHook<{
      SessionStart: Readonly<{ matcher?: string }>;
      UserPromptSubmit: Readonly<{ matcher?: string }>;
      PostToolUse: Readonly<{ matcher: string }>;
      Stop: Readonly<{ matcher?: string }>;
    }>
  >["run"]
>[0];

type On<Name extends Input["hook_event_name"]> = Extract<
  Input,
  Readonly<{ hook_event_name: Name }>
>;

const told = (
  event: "PostToolUse" | "SessionStart" | "UserPromptSubmit",
  text: Option.Option<string>,
): ReturnType<typeof addContext> | Readonly<Record<string, never>> =>
  Option.match(text, { onNone: () => ({}), onSome: (words) => addContext(event, words) });

const used = Effect.fn(function* used(input: On<"PostToolUse">) {
  const { session_id: session, tool_name: tool, tool_input: given } = input;
  if (calls(tool, given, "artifact_listen")) {
    const listening = listeningIn(input.tool_response);
    if (Option.isSome(listening)) {
      yield* rememberListening(session, listening.value);
    }
    return Option.none<string>();
  }
  if (!calls(tool, given, "artifact_")) {
    return Option.none<string>();
  }
  return yield* introduce(session);
});

const stopping = Effect.fn(function* stopping(input: On<"Stop">) {
  if (input.stop_hook_active) {
    return {};
  }
  const feedback = yield* news(input.session_id, hasBlocking);
  return Option.match(feedback, {
    onNone: () => ({}),
    onSome: (reason) => ({ decision: "block" as const, reason }),
  });
});

const answered = Effect.fn(function* answered(input: Input) {
  const { session_id: session } = input;
  if (input.hook_event_name === "Stop") {
    return yield* stopping(input);
  }
  if (input.hook_event_name === "PostToolUse") {
    return yield* used(input).pipe(Effect.map((text) => told("PostToolUse", text)));
  }
  if (input.hook_event_name === "SessionStart") {
    return yield* introduceAgain(session).pipe(Effect.map((text) => told("SessionStart", text)));
  }
  yield* rememberPlace(session, input.prompt);
  return yield* news(session, Arr.isReadonlyArrayNonEmpty).pipe(
    Effect.map((text) => told("UserPromptSubmit", text)),
  );
});

/**
 * @hime5 artifact-share.hooks.inbox-notify.inbox-notify
 * @internal
 */
export const inboxNotify = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/inbox-notify.js"],
  node: ["--use-env-proxy"],
  on: {
    SessionStart: { matcher: "compact" },
    UserPromptSubmit: {},
    PostToolUse: ARTIFACT_TOOLS,
    Stop: {},
  },
  run: (input) =>
    answered(input).pipe(
      Effect.tapError((failure) => Effect.logError(`artifact-share: ${String(failure)}`)),
      Effect.orElseSucceed(() => ({})),
    ),
});

if (import.meta.main) {
  runHookWithServices(inboxNotify, { serviceName: "artifact-share", services: sessions });
}
