import { Effect, Option, String as Str, pipe } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

/** @internal */
export const gitOutput = Effect.fn(function* gitOutput(cwd: string, args: readonly string[]) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const output = yield* spawner
    .string(ChildProcess.make("git", args, { cwd, stdin: "ignore", stderr: "ignore" }))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  return pipe(output, Option.map(Str.trim), Option.filter(Str.isNonEmpty));
});
