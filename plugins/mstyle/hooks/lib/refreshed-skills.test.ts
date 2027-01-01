import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, Layer, Option } from "effect";
import { Digest } from "effect/crypto";

import { refreshedSkills } from "./refreshed-skills.ts";

/** @hime5 mstyle.hooks.lib.refreshed-skills.test.test-services */
const TestServices = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

layer(TestServices)("refreshedSkills", (test) => {
  test.effect("says nothing without a session, to a subagent and where no skill was called", () =>
    Effect.gen(function* staysSilent() {
      const transcript_path = "/none.jsonl";
      const session_id = `test-refreshed-${process.pid}`;
      const answers = yield* Effect.forEach(
        [
          { session_id: "", transcript_path },
          { session_id, transcript_path, agent_id: "a" },
          { session_id, transcript_path },
        ],
        refreshedSkills,
        { concurrency: 1 },
      );

      expect(answers).toStrictEqual([Option.none(), Option.none(), Option.none()]);
    }),
  );
});
