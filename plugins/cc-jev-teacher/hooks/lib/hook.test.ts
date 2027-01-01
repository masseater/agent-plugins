import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { ConfigProvider, Effect, Layer } from "effect";
import { FetchHttpClient } from "effect/http";

import { preToolTeacher, stopTeacher, withTranscript } from "./hook.ts";

/** @hime5 cc-jev-teacher.test.hook.input */
const INPUT = { session_id: "s", transcript_path: "/t.jsonl", cwd: "/" };

/** @hime5 cc-jev-teacher.test.hook.pre */
const pre = preToolTeacher("pre", { entry: import.meta.url, matcher: "^Bash$" }, () =>
  Effect.succeedSome("Use the file tools."),
);

/** @hime5 cc-jev-teacher.test.hook.stop */
const stop = stopTeacher("stop", import.meta.url, () => Effect.succeedSome("Review the change."));

/** @hime5 cc-jev-teacher.test.hook.reader */
const reader = stopTeacher(
  "reader",
  import.meta.url,
  withTranscript(() => Effect.succeedSome("Review the session.")),
);

/** @hime5 cc-jev-teacher.test.hook.denied */
const denied = pre.run({
  ...INPUT,
  hook_event_name: "PreToolUse",
  tool_name: "Bash",
  tool_input: { command: "ls" },
  tool_use_id: "t",
});

/** @hime5 cc-jev-teacher.test.hook.continued */
const continued = stop.run({ ...INPUT, hook_event_name: "Stop", stop_hook_active: false });

const withKey = (key: string): Layer.Layer<never> =>
  ConfigProvider.layer(
    ConfigProvider.fromUnknown({ CLOUDFLARE_ACCOUNT_ID: "account", CLOUDFLARE_API_TOKEN: key }),
  );

layer(Layer.merge(nodeServices, FetchHttpClient.layer))("a teacher", (it) => {
  it.effect("denies the tool call with what the judge found", () =>
    Effect.gen(function* denies() {
      const answer = yield* denied;

      expect(answer).toMatchObject({
        hookSpecificOutput: {
          permissionDecision: "deny",
          permissionDecisionReason: "Use the file tools.",
        },
      });
    }).pipe(Effect.provide([withKey("key")])),
  );

  it.effect("keeps the session going when it wants to stop", () =>
    Effect.gen(function* continues() {
      const answer = yield* continued;

      expect(answer).toStrictEqual({ decision: "block", reason: "Review the change." });
    }).pipe(Effect.provide([withKey("key")])),
  );

  it.effect("says nothing without an API token", () =>
    Effect.gen(function* silent() {
      const answer = yield* continued;

      expect(answer).toStrictEqual({});
    }).pipe(Effect.provide([withKey("")])),
  );

  it.effect("leaves out a check that reads the session when the client gives no transcript", () =>
    Effect.gen(function* withoutTranscript() {
      const stopping = { ...INPUT, hook_event_name: "Stop", stop_hook_active: false } as const;
      const told = yield* reader.run(stopping);
      const untold = yield* reader.run({ ...stopping, transcript_path: "" });

      expect(told).toStrictEqual({ decision: "block", reason: "Review the session." });
      expect(untold).toStrictEqual({});
    }).pipe(Effect.provide([withKey("key")])),
  );
});
