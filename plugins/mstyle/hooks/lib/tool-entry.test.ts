import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { Digest } from "effect/crypto";

import { STYLE_SKILL } from "./style-skill.ts";
import { enteredTool } from "./tool-entry.ts";

/** @hime5 mstyle.hooks.lib.tool-entry-test.unread-style-reason */
const UNREAD_STYLE_REASON = `${STYLE_SKILL} スキルを読むこと。`;

/** @hime5 mstyle.hooks.lib.tool-entry.test.test-services */
const TestServices = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

layer(TestServices)("enteredTool", (test) => {
  test.effect("denies work before the style skill is read and lets a reply through", () =>
    Effect.gen(function* denies() {
      const call = {
        session_id: `test-entry-${process.pid}`,
        transcript_path: "/none.jsonl",
        tool_input: {},
      };
      const read = yield* enteredTool({ ...call, tool_name: "Read" });
      const reply = yield* enteredTool({ ...call, tool_name: "mcp__hearthbot__post_message" });

      expect(read).toMatchObject({
        hookSpecificOutput: {
          permissionDecision: "deny",
          permissionDecisionReason: UNREAD_STYLE_REASON,
        },
      });
      expect(reply).toStrictEqual({});
    }),
  );
});
