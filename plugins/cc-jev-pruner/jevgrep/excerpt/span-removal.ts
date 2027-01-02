import { Array as Arr, pipe } from "effect";

import type { ByteSpan } from "#jevgrep/types.ts";

export const withoutSpan = (spans: readonly ByteSpan[], cut: ByteSpan): readonly ByteSpan[] =>
  pipe(
    spans,
    Arr.flatMap((span) => {
      if (span.end <= cut.start || span.start >= cut.end) {
        return [span];
      }
      return pipe(
        [
          { start: span.start, end: cut.start },
          { start: cut.end, end: span.end },
        ],
        Arr.filter(({ start, end }) => start < end),
      );
    }),
  );
