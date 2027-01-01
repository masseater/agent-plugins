import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, Path } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

/** @hime5 mstyle.npm-web-auth.npm-web-test.timeout */
const TIMEOUT = 60_000;

layer(nodeServices)("npm-web.ts", (test) => {
  test.effect(
    "lists its commands",
    () =>
      Effect.gen(function* lists() {
        const path = yield* Path.Path;
        const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
        const help = yield* spawner.string(
          ChildProcess.make(process.execPath, [
            path.join(import.meta.dirname, "npm-web.ts"),
            "--help",
          ]),
        );

        expect(help).toMatch(/login[\s\S]*claim[\s\S]*trust[\s\S]*deprecate/u);
      }),
    TIMEOUT,
  );
});
