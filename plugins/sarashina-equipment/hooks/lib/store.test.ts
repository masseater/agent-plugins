import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { localStore } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Duration, Effect, FileSystem, Layer, Option, pipe } from "effect";
import { Digest } from "effect/crypto";
import { TestClock } from "effect/testing";

import {
  VECTOR_DIMS,
  cosineSimilarity,
  isDisplayOn,
  markIssued,
  pruneGuardCache,
  pruneMessages,
  pruneRemovedVectors,
  readGuardCache,
  readMessage,
  readVectorsForRoot,
  setDisplayOn,
  truncateVector,
  upsertVector,
  wasIssued,
  writeGuardCache,
  writeMessage,
} from "./store.ts";

/** @hime5 sarashina-equipment.hooks.lib.store.test.off-axis */
const OFF_AXIS = 0;

/** @hime5 sarashina-equipment.hooks.lib.store.test.unrelated */
const UNRELATED = 0;
/** @hime5 sarashina-equipment.hooks.lib.store.test.on-axis */
const ON_AXIS = 1;
/** @hime5 sarashina-equipment.hooks.lib.store.test.stale-days */
const STALE_DAYS = 2;

/** @hime5 sarashina-equipment.hooks.lib.store.test.longer-side */
const LONGER_SIDE = 2;

/** @hime5 sarashina-equipment.hooks.lib.store.test.stored-rows */
const STORED_ROWS = 2;
/** @hime5 sarashina-equipment.hooks.lib.store.test.long-y */
const LONG_Y = 5;
/** @hime5 sarashina-equipment.hooks.lib.store.test.long-x */
const LONG_X = 10;
/** @hime5 sarashina-equipment.hooks.lib.store.test.full-dims */
const FULL_DIMS = 1536;
/** @hime5 sarashina-equipment.hooks.lib.store.test.expire-days */
const EXPIRE_DAYS = Duration.days(STALE_DAYS);
/** @hime5 sarashina-equipment.hooks.lib.store.test.services */
const TEST_SERVICES = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

const freshStore = (name: string): ReturnType<typeof localStore> =>
  Layer.unwrap(
    Effect.gen(function* make() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `sarashina-${name}-` });
      return localStore({ in: dir, name });
    }).pipe(Effect.orDie),
  ).pipe(Layer.provide(nodeServices));

layer(TEST_SERVICES)("store vectors", (it) => {
  it("computes true cosine similarity for unnormalized vectors and truncates to 256 dims", () => {
    const truncated = truncateVector(Arr.makeBy(FULL_DIMS, (idx) => idx));

    expect(
      cosineSimilarity([LONG_X, OFF_AXIS, OFF_AXIS], [ON_AXIS, OFF_AXIS, OFF_AXIS]),
    ).toBeCloseTo(ON_AXIS);
    expect(
      cosineSimilarity([ON_AXIS, OFF_AXIS, OFF_AXIS], [OFF_AXIS, LONG_Y, OFF_AXIS]),
    ).toBeCloseTo(UNRELATED);
    expect(cosineSimilarity([UNRELATED, UNRELATED], [ON_AXIS, LONGER_SIDE])).toBe(UNRELATED);
    expect(truncated).toHaveLength(VECTOR_DIMS);
  });

  it.effect("upserts, reads, and prunes differential workspace vectors", () =>
    Effect.gen(function* vectorOps() {
      yield* upsertVector({
        id: "r:a",
        root: "/r",
        kind: "workspace",
        name: "pkg-a",
        directory: "packages/a",
        description: "desc a",
        hash: "h1",
        vector: [ON_AXIS, OFF_AXIS, OFF_AXIS],
      });
      yield* upsertVector({
        id: "r:b",
        root: "/r",
        kind: "dependency",
        name: "dep-b",
        directory: "node_modules/dep-b",
        description: "desc b",
        hash: "h2",
        vector: [OFF_AXIS, ON_AXIS, OFF_AXIS],
      });
      const before = yield* readVectorsForRoot("/r");
      yield* pruneRemovedVectors("/r", new Set(["r:a"]));
      const after = yield* readVectorsForRoot("/r");

      expect(before).toHaveLength(STORED_ROWS);
      expect(
        pipe(
          after,
          Arr.map((row) => row.id),
        ),
      ).toStrictEqual(["r:a"]);
    }).pipe(Effect.provide([freshStore("vectors")])),
  );
});

layer(TEST_SERVICES)("store guard cache", (it) => {
  it.effect("caches guard verdicts by SHA-256 and expires after TTL", () =>
    Effect.gen(function* guardOps() {
      const missing = yield* readGuardCache("safe text");
      yield* writeGuardCache("safe text", { status: "safe" });
      const cached = yield* readGuardCache("safe text");
      yield* TestClock.adjust(EXPIRE_DAYS);
      const expired = yield* readGuardCache("safe text");
      yield* pruneGuardCache();

      expect(Option.isNone(missing)).toBe(true);
      expect(cached).toStrictEqual(Option.some({ status: "safe" }));
      expect(Option.isNone(expired)).toBe(true);
    }).pipe(Effect.provide([freshStore("guard-cache")])),
  );
});

layer(TEST_SERVICES)("store sessions", (it) => {
  it.effect("persists session display toggle and issued digests", () =>
    Effect.gen(function* sessionOps() {
      const initial = yield* isDisplayOn("s1", false);
      yield* setDisplayOn("s1", true);
      const afterOn = yield* isDisplayOn("s1", false);
      yield* markIssued("s1", ["hello"]);
      const issuedHello = yield* wasIssued("s1", ["hello"]);
      const issuedOther = yield* wasIssued("s1", ["other"]);

      expect(initial).toBe(false);
      expect(afterOn).toBe(true);
      expect(issuedHello).toBe(true);
      expect(issuedOther).toBe(false);
    }).pipe(Effect.provide([freshStore("sessions")])),
  );

  it.effect("persists and prunes expired messages", () =>
    Effect.gen(function* messageOps() {
      yield* writeMessage("m1", { openFence: Option.some("```"), translatedChunks: { "0": "訳" } });
      const saved = yield* readMessage("m1");
      yield* TestClock.adjust(EXPIRE_DAYS);
      yield* pruneMessages();
      const pruned = yield* readMessage("m1");

      expect(saved).toStrictEqual({
        openFence: Option.some("```"),
        translatedChunks: { "0": "訳" },
      });
      expect(pruned).toStrictEqual({ openFence: Option.none(), translatedChunks: {} });
    }).pipe(Effect.provide([freshStore("messages")])),
  );
});
