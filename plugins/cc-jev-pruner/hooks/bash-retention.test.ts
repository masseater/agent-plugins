import { expect, test } from "claude-code/testing";

import { classifyInformation } from "./bash-retention.js";
import { Array as Arr, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-bash-retention-test.cases */
const CASES = [
  ["reference", "# Dataset usage\nSelect the metadata configuration."],
  ["reference", "Warning: unauthenticated download\n---\nconfigs:\n- config_name: metadata"],
  ["reference", "Usage\n=====\nRead the input before changing it."],
  ["reference", "Help on class LinearGaussianBayesianNetwork:"],
  ["reference", "  401c23:\tucomiss xmm6,xmm2"],
  ["reference", "  401c23:\t0f 2e f2\tucomiss xmm6,xmm2"],
  ["reference", "817\t  401c23:\tucomiss xmm6,xmm2"],
  ["reference", 'src/index.ts:42:export const configuration = { mode: "strict" };'],
  ["reference", "def simulate(samples):\n    return samples"],
  ["reference", "```\nconst total = 1;\n```"],
  ["reference", "#include <stdio.h>"],
  ["reference", "static inline int add (int left, int right)"],
  ["reference", "0000000000401c23 <main>:"],
  ["reference", "main.c:12:3: import os"],
  ["reference", "---\r\nname: pruner\r\n"],
  ["diagnostic", "WARNING: deprecated option"],
  ["diagnostic", "ValueError: bad input"],
  ["result", "Tests: 17 passed, 0 failed"],
  ["result", "Artifact: dist/app.js"],
  ["progress", "INFO cache hit\nDownloading package 1/200"],
  ["unknown", "serial=SN-unique-release"],
  ["unknown", "alpha:beta:gamma"],
  ["unknown", "node_modules/serialize-error/error.js"],
  ["unknown", "int8 values\ninterface notes\n12345 6789"],
  ["unknown", "class\ndouble_char"],
] as const;

/** @hime5 cc-jev-pruner.hooks-bash-retention-test.distinct-texts */
const DISTINCT_TEXTS = 1500;

test("content is classified by what it holds", () => {
  const found = pipe(
    CASES,
    Arr.map(([, content]) => classifyInformation(content)),
  );
  const expected = pipe(
    CASES,
    Arr.map(([category]) => category),
  );

  expect(found).toEqual(expected);
});

test("categories stay the same for repeated and evicted texts", () => {
  const texts = Arr.makeBy(DISTINCT_TEXTS, (index) => `Tests: ${String(index)} passed\n`);
  const first = pipe(
    texts,
    Arr.map((text) => classifyInformation(text)),
  );
  const again = pipe(
    texts,
    Arr.map((text) => classifyInformation(text)),
  );

  expect([first, again]).toEqual([
    Arr.replicate("result", texts.length),
    Arr.replicate("result", texts.length),
  ]);
});
