import { expect, layer } from "@effect/vitest";
import { Effect, Option, String as Str, pipe } from "effect";

import {
  commitFiles,
  createRepository,
  mainHash,
  openRepository,
  restoreCommit,
} from "./repository.server.ts";

/** @hime5 artifact-host.git.repository.test.note */
const NOTE = { repository: "versions", author: "session:1 <x>", message: "first" } as const;

/** @hime5 artifact-host.git.repository.test.long-length */
const LONG_LENGTH = 10_000;

/** @hime5 artifact-host.git.repository.test.long-text */
const LONG_TEXT = pipe("二", Str.repeat(LONG_LENGTH));

const fileOf = (text: string): Option.Option<Uint8Array> =>
  Option.some(new TextEncoder().encode(text));

const readText = Effect.fn(function* readText(ref: string, path: string) {
  const repository = yield* openRepository(NOTE.repository);
  const file = yield* Effect.promise(() => repository.readFile({ ref, path }));
  return yield* Effect.fromNullishOr(file).pipe(
    Effect.flatMap((found) => Effect.promise(() => found.text())),
  );
});

layer(artifactHost.layerOf({}))("git", (it) => {
  it.effect("Worker が作ったコミットを本物の git サーバーが受け取り、版ごとに読める", () =>
    Effect.gen(function* versions() {
      yield* createRepository(NOTE.repository);
      const first = yield* commitFiles(NOTE, {
        "index.html": fileOf("一"),
        "data.json": fileOf("{}"),
      });
      const second = yield* commitFiles(NOTE, { "index.html": fileOf(LONG_TEXT) });
      const restored = yield* restoreCommit(NOTE, first);

      const main = yield* mainHash(NOTE.repository);
      const texts = yield* Effect.all(
        [
          readText(first, "index.html"),
          readText(second, "index.html"),
          readText(second, "data.json"),
          readText(restored, "index.html"),
        ],
        { concurrency: 1 },
      );

      expect(main).toStrictEqual(Option.some(restored));
      expect(texts).toStrictEqual(["一", LONG_TEXT, "{}", "一"]);
    }),
  );
});
