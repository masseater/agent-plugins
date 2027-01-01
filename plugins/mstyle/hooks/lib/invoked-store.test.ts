import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem, Layer, Option } from "effect";
import { Digest } from "effect/crypto";

import { withInvokedSkills } from "./invoked-store.ts";

/** @hime5 mstyle.hooks.lib.invoked-store.test.test-services */
const TestServices = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

/** @hime5 mstyle.hooks.lib.invoked-store.test.step */
const STEP = 1;

layer(TestServices)("withInvokedSkills", (test) => {
  test.effect("reads each transcript line once and keeps what the change returns", () =>
    Effect.gen(function* keeps() {
      const fs = yield* FileSystem.FileSystem;
      const session = `test-invoked-${process.pid}`;
      const transcript = yield* fs.makeTempFileScoped();
      const visit = withInvokedSkills(session, transcript, (state) =>
        Effect.succeed([state, { ...state, order: state.order + STEP }] as const),
      );
      yield* fs.writeFileString(transcript, "{}\n");
      const first = yield* visit;
      yield* fs.writeFileString(transcript, "{}\n{}\n");
      const second = yield* visit;

      expect([first, second]).toMatchObject([
        Option.some({ offset: 3, order: 0 }),
        Option.some({ offset: 6, order: 1 }),
      ]);
    }),
  );
});
