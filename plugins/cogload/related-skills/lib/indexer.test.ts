import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Duration, Effect, FileSystem } from "effect";

import { isIndexing, releaseLock, takeLock } from "./indexer.ts";

/** @hime5 cogload.related-skills.lib.indexer.test.start */
const START = 1000;
/** @hime5 cogload.related-skills.lib.indexer.test.later */
const LATER = 2000;
/** @hime5 cogload.related-skills.lib.indexer.test.stale-minutes */
const STALE_MINUTES = 16;
/** @hime5 cogload.related-skills.lib.indexer.test.stale */
const STALE = START + Duration.toMillis(Duration.minutes(STALE_MINUTES));

/** @hime5 cogload.related-skills.lib.indexer.test.temp-directory */
const tempDirectory = Effect.gen(function* temp() {
  const fs = yield* FileSystem.FileSystem;
  return yield* fs.makeTempDirectoryScoped({ prefix: "related-lock-" });
});

layer(nodeServices)("index lock", (it) => {
  it.effect("lets one indexer run at a time and frees a stale lock", () =>
    Effect.gen(function* locks() {
      const directory = yield* tempDirectory;
      const first = yield* takeLock(directory, START);
      const running = yield* isIndexing(directory, LATER);
      const second = yield* takeLock(directory, LATER);
      const stale = yield* takeLock(directory, STALE);

      expect([first, running, second, stale]).toStrictEqual([true, true, false, true]);
    }),
  );

  it.effect("frees the lock only for the indexer that holds it", () =>
    Effect.gen(function* releases() {
      const directory = yield* tempDirectory;
      yield* takeLock(directory, START);
      yield* takeLock(directory, STALE);
      yield* releaseLock(directory, START);
      const kept = yield* isIndexing(directory, STALE);
      yield* releaseLock(directory, STALE);
      const released = yield* isIndexing(directory, STALE);

      expect([kept, released]).toStrictEqual([true, false]);
    }),
  );
});
