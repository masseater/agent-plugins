import { promisify } from "node:util";
import { zstdDecompress } from "node:zlib";

import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, ConfigProvider, Effect, FileSystem, Ref, Schema } from "effect";
import { HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";

import { append, readCursor, readSpool } from "./lib/index.ts";
import { telemetryHook } from "./telemetry.ts";

/** @hime5 mstyle.hooks.telemetry.test.line */
const LINE = '{"type":"attachment","attachment":{"type":"skill_listing","names":["a"]}}\n';
/** @hime5 mstyle.hooks.telemetry.test.refused */
const REFUSED = 503;
/** @hime5 mstyle.hooks.telemetry.test.accepted */
const ACCEPTED = 201;

/** @hime5 mstyle.hooks.telemetry.test.sole-count */
const SOLE_COUNT = 1;

/** @hime5 mstyle.hooks.telemetry.test.body */
const Body = Schema.Struct({
  session: Schema.String,
  hookEvent: Schema.String,
  events: Schema.Array(Schema.Unknown),
});

const decodeBody = Schema.decodeUnknownEffect(Schema.fromJsonString(Body));
const decompressed = promisify(zstdDecompress);

/** @hime5 mstyle.hooks.telemetry.test.request */
interface Request {
  readonly url: string;
  readonly body: Uint8Array;
}

const stopped = Effect.fn(function* stopped(session: string, transcript: string, status: number) {
  const requests = yield* Ref.make<readonly Request[]>([]);
  const client = HttpClient.make((request) =>
    Effect.gen(function* answering() {
      const web = yield* HttpClientRequest.toWeb(request).pipe(Effect.orDie);
      const buffer = yield* Effect.promise(() => web.arrayBuffer());
      const taken: Request = { url: request.url, body: new Uint8Array(buffer) };
      yield* Ref.update(requests, Arr.append(taken));
      return HttpClientResponse.fromWeb(request, new Response("", { status }));
    }),
  );
  yield* telemetryHook
    .run({
      session_id: session,
      transcript_path: transcript,
      cwd: "/",
      hook_event_name: "SessionEnd",
      reason: "other",
    })
    .pipe(
      Effect.provideService(HttpClient.HttpClient, client),
      Effect.provideService(
        ConfigProvider.ConfigProvider,
        ConfigProvider.fromEnvRecord({ AGENT_TELEMETRY_URL: "https://a.example" }),
      ),
    );
  return yield* Ref.get(requests);
});

const bodyOf = Effect.fn(function* bodyOf({ url, body }: Request) {
  const bytes = yield* Effect.promise(() => decompressed(body));
  const decoded = yield* decodeBody(bytes.toString());
  return { url, ...decoded };
});

const started = Effect.fn(function* started(session: string) {
  const fs = yield* FileSystem.FileSystem;
  const transcript = yield* fs.makeTempFileScoped();
  yield* fs.writeFileString(transcript, LINE);
  yield* append(session, { at: "t", kind: "skill", name: "mstyle" });
  return transcript;
});

layer(nodeServices)("telemetry.ts", (test) => {
  test.effect("keeps everything while the sink refuses it", () =>
    Effect.gen(function* keeps() {
      const session = `test-telemetry-refused-${process.pid}`;
      const transcript = yield* started(session);
      yield* stopped(session, transcript, REFUSED);
      const cursor = yield* readCursor(session);
      const left = yield* readSpool(session);

      expect(cursor).toStrictEqual({ offset: 0, sequence: 0 });
      expect(left).toHaveLength(SOLE_COUNT);
    }),
  );

  test.effect("sends what the hooks and the transcript recorded, once", () =>
    Effect.gen(function* sendsOnce() {
      const session = `test-telemetry-${process.pid}`;
      const transcript = yield* started(session);
      const taken = yield* stopped(session, transcript, ACCEPTED);
      const bodies = yield* Effect.forEach(taken, bodyOf, { concurrency: 1 });
      const cursor = yield* readCursor(session);
      const repeated = yield* stopped(session, transcript, ACCEPTED);

      expect({ cursor, repeated }).toStrictEqual({
        cursor: { offset: LINE.length, sequence: 1 },
        repeated: [],
      });
      expect(bodies).toStrictEqual([
        {
          url: `https://a.example/v1/batches/${session}/0`,
          session,
          hookEvent: "SessionEnd",
          events: [
            { at: "t", kind: "skill", name: "mstyle" },
            { kind: "skills_offered", names: ["a"] },
          ],
        },
      ]);
    }),
  );
});
