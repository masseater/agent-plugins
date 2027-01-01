import { Engine } from "./engine.js";
import { ENV_NAMES, backendFrom, envFrom } from "./index.js";
import { Array as Arr, Effect, Option, String as Str, pipe } from "./vendor/effect.js";

const projectOf = (root: string): string =>
  pipe(
    Str.split("/")(root),
    Arr.filter((value) => Str.isNonEmpty(value)),
    Arr.last,
    Option.getOrElse(() => ""),
  );

export const backendOf = Effect.fn(function* backendOf(
  options: Readonly<Record<string, unknown>>,
  hook: string,
) {
  const engine = yield* Engine;
  const reads = pipe(
    ENV_NAMES,
    Arr.map((name) =>
      Effect.map(
        Effect.promise(() => engine.env(name)),
        (value) => [name, Option.getOrElse(Option.fromUndefinedOr(value), () => "")] as const,
      ),
    ),
  );
  const values = yield* Effect.all(reads, { concurrency: "unbounded" });
  const read = new Map<string, string>(values);
  const env = envFrom((name) => Option.getOrElse(Option.fromUndefinedOr(read.get(name)), () => ""));
  const root = yield* Effect.promise(() => engine.sessionRoot());
  const sessionId = yield* Effect.promise(() => engine.sessionId());
  return Option.fromUndefinedOr(
    backendFrom(options, env, { project: projectOf(root), hook, sessionId }),
  );
});
