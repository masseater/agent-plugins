import type { FileSystem, Path } from "effect";
import { Array as Arr, Effect, Predicate, Ref, Schema, Sink, Stdio, Stream } from "effect";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const stdinOf = (text: string): Stdio.Stdio["stdin"] => Stream.make(new TextEncoder().encode(text));

const written = Effect.fn(function* written<Failure>(
  input: object,
  program: Effect.Effect<void, Failure, Stdio.Stdio | FileSystem.FileSystem | Path.Path>,
) {
  const chunks = yield* Ref.make<readonly string[]>([]);
  const record = (parts: readonly (string | Uint8Array)[]): Effect.Effect<void> =>
    Ref.update(chunks, Arr.appendAll(Arr.filter(Predicate.isString)(parts)));
  const text = yield* encodeJson(input);
  const stdio = Stdio.make({
    args: Effect.succeed([]),
    stdout: () => Sink.forEachArray(record),
    stderr: () => Sink.drain,
    stdin: stdinOf(text),
  });
  yield* program.pipe(Effect.provideService(Stdio.Stdio, stdio));
  const all = yield* Ref.get(chunks);
  return Arr.join(all, "");
});

/** @hime5 agent-effect-plugins.vitest-setup.hook-test */
const environment = { written } as const;

declare global {
  var hookTest: typeof environment;
}

globalThis.hookTest = environment;
