import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { ConfigProvider, Effect, Schema } from "effect";

import { recordInjected } from "./injected.ts";
import { readSpool } from "./telemetry/index.ts";

/** @hime5 mstyle.hooks.lib.injected.test.injection */
const INJECTION = { name: "mstyle:mstyle", sha: "0123", source: "session-start" };

/** @hime5 mstyle.hooks.lib.injected.test.injected */
const Injected = Schema.Struct({
  kind: Schema.String,
  name: Schema.String,
  sha: Schema.String,
  source: Schema.String,
});

const decodeLine = Schema.decodeUnknownEffect(Schema.fromJsonString(Injected));

const recordedWith = Effect.fn(function* recordedWith(
  session: string,
  env: Readonly<Record<string, string>>,
) {
  yield* recordInjected(session, INJECTION).pipe(
    Effect.provideService(ConfigProvider.ConfigProvider, ConfigProvider.fromEnvRecord(env)),
  );
  const rows = yield* readSpool(session);
  return yield* Effect.forEach(rows, ({ line }) => decodeLine(line), { concurrency: 1 });
});

layer(nodeServices)("recordInjected", (test) => {
  test.effect("spools the injection only where a destination is set", () =>
    Effect.gen(function* spools() {
      const session = `test-injected-${process.pid}`;
      const off = yield* recordedWith(`${session}-off`, {});
      const on = yield* recordedWith(session, { AGENT_TELEMETRY_URL: "https://a.example" });

      expect(off).toStrictEqual([]);
      expect(on).toStrictEqual([{ kind: "injected", ...INJECTION }]);
    }),
  );
});
