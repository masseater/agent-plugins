import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { localStore } from "@r_masseater/node-repo/local-state";
import { Duration, Effect, FileSystem, Option } from "effect";
import { TestClock } from "effect/testing";

import { makeCache } from "./cache.ts";

/** @hime5 cc-jev-pruner.jevgrep-cache-test.answers */
const ANSWERS = { first: 1, second: 0 };
/** @hime5 cc-jev-pruner.jevgrep-cache-test.past-ttl-days */
const PAST_TTL_DAYS = 8;

layer(nodeServices)("cache", (test) => {
  test.effect("keeps answers by key until they are a week old", () =>
    Effect.gen(function* keeps() {
      const fs = yield* FileSystem.FileSystem;
      const directory = yield* fs.makeTempDirectoryScoped({ prefix: "jevgrep-cache-" });
      const cache = yield* makeCache(localStore({ in: directory, name: "cache" }));
      yield* cache.put("query", ANSWERS);
      const kept = yield* cache.get("query");
      const other = yield* cache.get("other");
      yield* TestClock.adjust(Duration.days(PAST_TTL_DAYS));
      const expired = yield* cache.get("query");
      const issues = yield* cache.issues;

      expect({ kept, other, expired, issues }).toStrictEqual({
        kept: Option.some(ANSWERS),
        other: Option.none(),
        expired: Option.none(),
        issues: [],
      });
    }),
  );
});
