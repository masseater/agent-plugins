import { addContext, defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Duration, Effect, Option, String as Str, pipe } from "effect";

import {
  claimEvents,
  hasBlocking,
  hostSettings,
  introduce,
  namesOf,
  noticeOf,
  rememberPlace,
  sessions,
  unreadEvents,
} from "./lib/index.ts";
import type { HostSettings, InboxEvent } from "./lib/index.ts";

/** @hime5 artifact-share.hooks.inbox-notify.time-limit */
const TIME_LIMIT = Duration.fromInputUnsafe("2 seconds");

const newsFor = Effect.fn(function* newsFor(
  host: HostSettings,
  consumerId: string,
  matters: (events: readonly InboxEvent[]) => boolean,
) {
  const unread = yield* unreadEvents(host, consumerId);
  if (!matters(unread.events)) {
    return Option.none<string>();
  }
  const claimed = yield* claimEvents(host, consumerId, unread);
  if (!matters(claimed)) {
    return Option.none<string>();
  }
  const notice = yield* noticeOf(host.url, claimed);
  return Option.some(notice);
});

const quietly = <Value, Failure, Requirements>(
  work: Effect.Effect<Option.Option<Value>, Failure, Requirements>,
): Effect.Effect<Option.Option<Value>, never, Requirements> =>
  work.pipe(
    Effect.timeout(TIME_LIMIT),
    Effect.tapError((failure) => Effect.logDebug(`artifact-share: ${String(failure)}`)),
    Effect.orElseSucceed(() => Option.none()),
  );

const prompted = Effect.fn(function* prompted(
  host: HostSettings,
  { session_id: session, prompt }: Readonly<{ session_id: string; prompt: string }>,
) {
  yield* rememberPlace(session, prompt);
  const names = yield* namesOf(session);
  const introduction = yield* introduce(session, names, false);
  const news = yield* quietly(newsFor(host, names.consumerId, Arr.isReadonlyArrayNonEmpty));
  const text = pipe([introduction, news], Arr.getSomes, Arr.join("\n\n"));
  if (Str.isEmpty(text)) {
    return {};
  }
  return addContext("UserPromptSubmit", text);
});

type Input = Parameters<
  ReturnType<
    typeof defineHook<{
      SessionStart: Readonly<{ matcher?: string }>;
      UserPromptSubmit: Readonly<{ matcher?: string }>;
      Stop: Readonly<{ matcher?: string }>;
    }>
  >["run"]
>[0];

const compacted = Effect.fn(function* compacted(session: string) {
  const names = yield* namesOf(session);
  const introduction = yield* introduce(session, names, true);
  return Option.match(introduction, {
    onNone: () => ({}),
    onSome: (text) => addContext("SessionStart", text),
  });
});

const stopping = Effect.fn(function* stopping(
  host: HostSettings,
  input: Readonly<{ session_id: string; stop_hook_active: boolean }>,
) {
  if (input.stop_hook_active) {
    return {};
  }
  const { consumerId } = yield* namesOf(input.session_id);
  const news = yield* quietly(newsFor(host, consumerId, hasBlocking));
  return Option.match(news, {
    onNone: () => ({}),
    onSome: (reason) => ({ decision: "block" as const, reason }),
  });
});

const answered = Effect.fn(function* answered(host: HostSettings, input: Input) {
  if (input.hook_event_name === "Stop") {
    return yield* stopping(host, input);
  }
  if (input.hook_event_name === "SessionStart") {
    return yield* compacted(input.session_id);
  }
  return yield* prompted(host, input);
});

/**
 * @hime5 artifact-share.hooks.inbox-notify.inbox-notify
 * @internal
 */
export const inboxNotify = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/inbox-notify.js"],
  node: ["--use-env-proxy"],
  on: { SessionStart: { matcher: "compact" }, UserPromptSubmit: {}, Stop: {} },
  run: (input) =>
    hostSettings().pipe(
      Effect.flatMap(
        Option.match({
          onNone: () => Effect.succeed({}),
          onSome: (host) => answered(host, input),
        }),
      ),
      Effect.tapError((failure) => Effect.logError(`artifact-share: ${String(failure)}`)),
      Effect.orElseSucceed(() => ({})),
    ),
});

if (import.meta.main) {
  runHookWithServices(inboxNotify, { serviceName: "artifact-share", services: sessions });
}
