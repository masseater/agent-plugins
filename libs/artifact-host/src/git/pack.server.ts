import { Bytes, Effect } from "effect";

import { sha1Of, textBytes } from "./git-object.server.ts";
import type { GitObject } from "./git-object.server.ts";

/** @hime5 artifact-host.git.pack.type-numbers */
const TYPE_NUMBERS = { commit: 1, tree: 2, blob: 3 } as const;

/** @hime5 artifact-host.git.pack.pack-version */
const PACK_VERSION = 2;

/** @hime5 artifact-host.git.pack.word-bytes */
const WORD_BYTES = 4;

/** @hime5 artifact-host.git.pack.first-size-values */
const FIRST_SIZE_VALUES = 16;

/** @hime5 artifact-host.git.pack.next-size-values */
const NEXT_SIZE_VALUES = 128;

/** @hime5 artifact-host.git.pack.nothing-left */
const NOTHING_LEFT = 0;

const continued = (value: number, rest: number): number => {
  if (rest === NOTHING_LEFT) {
    return value;
  }
  return value + NEXT_SIZE_VALUES;
};

const sizeBytes = (left: number): readonly number[] => {
  if (left === NOTHING_LEFT) {
    return [];
  }
  const rest = Math.floor(left / NEXT_SIZE_VALUES);
  return [continued(left % NEXT_SIZE_VALUES, rest), ...sizeBytes(rest)];
};

const entryHeader = ({ type, content }: GitObject): Uint8Array => {
  const rest = Math.floor(content.length / FIRST_SIZE_VALUES);
  const first = TYPE_NUMBERS[type] * FIRST_SIZE_VALUES + (content.length % FIRST_SIZE_VALUES);
  return Uint8Array.from([continued(first, rest), ...sizeBytes(rest)]);
};

const wordOf = (value: number): Uint8Array => {
  const word = new Uint8Array(WORD_BYTES);
  new DataView(word.buffer).setUint32(NOTHING_LEFT, value);
  return word;
};

const deflated = (content: Uint8Array): Effect.Effect<Uint8Array> =>
  Effect.promise(() => {
    const compressed = new Blob([Uint8Array.from(content)])
      .stream()
      .pipeThrough(new CompressionStream("deflate"));
    return new Response(compressed).bytes();
  });

const entryBytes = (object: GitObject): Effect.Effect<Uint8Array> =>
  deflated(object.content).pipe(Effect.map((body) => Bytes.concat([entryHeader(object), body])));

export const packOf = Effect.fn(function* packOf(objects: readonly GitObject[]) {
  const entries = yield* Effect.forEach(objects, (object) => entryBytes(object), {
    concurrency: 1,
  });
  const header = [textBytes("PACK"), wordOf(PACK_VERSION), wordOf(objects.length)];
  const body = Bytes.concat([...header, ...entries]);
  return Bytes.concat([body, yield* sha1Of(body)]);
});
