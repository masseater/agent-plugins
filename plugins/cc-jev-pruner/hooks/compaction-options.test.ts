import { expect, test } from "claude-code/testing";

import { resolveOptions } from "./compaction-options.js";

test("options fill in defaults and ignore non-finite values", () => {
  const defaults = resolveOptions({});

  expect(defaults).toEqual({
    goal: "",
    keepThreshold: 0.5,
    preserveRecentMessages: 6,
    maxStateTokens: 15_000,
    maxRequestTokens: 30_000,
    truncateHeadChars: 300,
  });
  expect(
    resolveOptions({
      keepThreshold: Number.NaN,
      preserveRecentMessages: 2.7,
      truncateHeadChars: -1.2,
    }),
  ).toEqual({ ...defaults, preserveRecentMessages: 2, truncateHeadChars: 0 });
});
