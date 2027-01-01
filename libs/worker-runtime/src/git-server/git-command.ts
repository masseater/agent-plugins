import { Effect, Option, Stream, pipe } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

/** @hime5 worker-runtime.git-server.git-command.command */
type Command = Readonly<{
  args: readonly string[];
  env?: Readonly<Record<string, string>>;
  input?: Uint8Array;
}>;

/** @hime5 worker-runtime.git-server.git-command.success */
const SUCCESS = 0;

/** @stability experimental */
export const gitOutput = Effect.fn(function* gitOutput({
  args,
  env = {},
  input = new Uint8Array(),
}: Command) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const command = ChildProcess.make("git", [...args], {
    env,
    extendEnv: true,
    stdin: Stream.make(input),
    stderr: "ignore",
  });
  const handle = yield* spawner.spawn(command);
  const output = yield* Stream.mkUint8Array(handle.stdout);
  const code = yield* handle.exitCode;
  return pipe(
    Option.some(output),
    Option.filter(() => code === SUCCESS),
  );
}, Effect.scoped);
