import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, Path, Schema, Stream } from "effect";
import { ChildProcess } from "effect/process";

/** @hime5 cc-jev-pruner.jevgrep-server-test.initialize */
const INITIALIZE = {
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "test", version: "1.0.0" },
  },
};

/** @hime5 cc-jev-pruner.jevgrep-server-test.server-info */
const ServerInfo = Schema.Struct({ name: Schema.String });

/** @hime5 cc-jev-pruner.jevgrep-server-test.greeting */
const Greeting = Schema.Struct({ result: Schema.Struct({ serverInfo: ServerInfo }) });

const decodeGreeting = Schema.decodeEffect(Schema.fromJsonString(Greeting));

const encodeRequest = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

layer(nodeServices)("the jevgrep server", (it) => {
  it.effect("starts under plain Node.js and introduces itself", () =>
    Effect.gen(function* starts() {
      const path = yield* Path.Path;
      const request = yield* encodeRequest(INITIALIZE);
      const server = yield* ChildProcess.make(
        process.execPath,
        [path.join(import.meta.dirname, "server.ts")],
        { stdin: Stream.make(new TextEncoder().encode(`${request}\n`)), extendEnv: true },
      );
      const line = yield* server.stdout.pipe(
        Stream.decodeText(),
        Stream.splitLines,
        Stream.runHead,
        Effect.flatMap(Effect.fromOption),
      );
      const greeting = yield* decodeGreeting(line);

      expect(greeting.result.serverInfo.name).toBe("jevgrep");
    }),
  );
});
