import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Layer,
  Path,
  Record as Rec,
  Ref,
  String as Str,
  pipe,
} from "effect";
import { Digest } from "effect/crypto";

import { jsonText } from "#hooks/index.ts";
import type { Evaluator } from "#jevgrep/evaluation/index.ts";
import { makeReader } from "#jevgrep/files/index.ts";
import { renderResult } from "#jevgrep/render.ts";
import { ParsingLive } from "#jevgrep/source/index.ts";

import { retrieve } from "./retrieve.ts";

/** @hime5 cc-jev-pruner.jevgrep-retrieve-test.strong */
const STRONG = 0.9;
/** @hime5 cc-jev-pruner.jevgrep-retrieve-test.weak */
const WEAK = 0.1;
/** @hime5 cc-jev-pruner.jevgrep-retrieve-test.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 cc-jev-pruner.jevgrep-retrieve-test.start-offset */
const START_OFFSET = 0;
/** @hime5 cc-jev-pruner.jevgrep-retrieve-test.step */
const STEP = 1;
/** @hime5 cc-jev-pruner.jevgrep-retrieve-test.policy */
const POLICY = { hidden: false, noIgnore: false, includeDependencies: false, exclude: [] };

/** @hime5 cc-jev-pruner.jevgrep-retrieve-test.test-services */
const TestServices = Layer.mergeAll(nodeServices, Digest.layerWebCrypto, ParsingLive);

const scoreOf =
  (touches: boolean) =>
  (question: string): number => {
    if (touches && !Str.includes("colors.ts")(question)) {
      return STRONG;
    }
    return WEAK;
  };

const fakeEvaluator = Effect.fn(function* fakeEvaluator() {
  const requests = yield* Ref.make(INITIAL_COUNT);
  const evaluator: Evaluator = {
    evaluate: (request) => {
      const touches = Str.includes("EVENTS")(jsonText(request.state));
      const answers = pipe(request.questions, Rec.map(scoreOf(touches)));
      return Ref.update(requests, (count) => count + STEP).pipe(Effect.as(answers));
    },
    requests: Ref.get(requests),
    cacheHits: Effect.succeed(START_OFFSET),
    cacheIssues: Effect.succeed([]),
  };
  return evaluator;
});

const repository = Effect.fn(function* repository() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "jevgrep-" });
  yield* fs.makeDirectory(path.join(root, "src"));
  yield* fs.writeFileString(
    path.join(root, "src/events.py"),
    "def record_event(event):\n    EVENTS.append(event)\n\n\ndef send_events():\n    post(EVENTS)\n",
  );
  yield* fs.writeFileString(path.join(root, "src/colors.ts"), "export const red = '#f00';\n");
  return yield* makeReader(root, POLICY, []);
});

layer(TestServices)("retrieve", (it) => {
  it.effect("returns the file that implements the behavior with its parsed source", () =>
    Effect.gen(function* found() {
      const reader = yield* repository();
      const evaluator = yield* fakeEvaluator();
      const result = yield* retrieve(reader, "How are events recorded?", evaluator);
      const paths = pipe(
        result.files,
        Arr.map((file) => file.path),
      );

      expect([
        result.status,
        Arr.contains(paths, "src/events.py"),
        Arr.contains(paths, "src/colors.ts"),
      ]).toStrictEqual(["complete", true, false]);
      expect(renderResult(result)).toContain("def record_event(event):");
    }).pipe(Effect.scoped),
  );
});
