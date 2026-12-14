import { plainText } from "@r_masseater/node-repo/process";
import { sqliteStore } from "@r_masseater/node-repo/sqlite-store";
import { Context, Effect, FileSystem, Layer, Path, Schema } from "effect";
import type { Option } from "effect";
import { ChildProcess } from "effect/process";
import type { ChildProcessSpawner } from "effect/process";
import { SqlClient } from "effect/sql";

/** @hime5 cross-similar-code.hooks-lib-runtime.cache-segments */
export const CACHE_SEGMENTS = ["cross-similar-code"];

/** @hime5 cross-similar-code.hooks-lib-runtime.model-ready */
export const MODEL_READY = /^\s*Ready:\s*yes\s*$/mu;
/** @hime5 cross-similar-code.hooks-lib-runtime.success */
const SUCCESS = 0;

const taggedError = Schema.TaggedError;

export class CommandFailed extends taggedError<CommandFailed, { readonly brand: unique symbol }>()(
  "CommandFailed",
  { command: Schema.String, code: Schema.Finite, output: Schema.String },
) {}

/** @hime5 cross-similar-code.hooks-lib-runtime.fallow-bin */
const FALLOW_BIN = `${import.meta.dirname}/../../node_modules/.bin/fallow`;

const outputOf = Effect.fn("outputOf")(function* outputOf(
  command: string,
  args: readonly string[],
) {
  const handle = yield* ChildProcess.make(command, args, { stdin: "ignore", extendEnv: true });
  const text = yield* plainText(handle.all);
  const exitCode = yield* handle.exitCode;
  return { code: Number(exitCode), text };
}, Effect.scoped);

const succeeded = Effect.fn("succeeded")(function* succeeded(
  command: string,
  args: readonly string[],
) {
  const { code, text } = yield* outputOf(command, args);
  if (code !== SUCCESS) {
    return yield* CommandFailed.make({ command, code, output: text });
  }
  return text;
});

const modelReady = (
  bin: string,
): Effect.Effect<boolean, never, ChildProcessSpawner.ChildProcessSpawner> =>
  succeeded(bin, ["similar-code", "status"]).pipe(
    Effect.map((status) => MODEL_READY.test(status)),
    Effect.orElseSucceed(() => false),
  );

const missing = <Failure, Needs>(
  present: Effect.Effect<boolean, Failure, Needs>,
): Effect.Effect<boolean, Failure, Needs> => present.pipe(Effect.map((found) => !found));

/** @internal */
export const ensureRuntime = Effect.fn("ensureRuntime")(function* ensureRuntime() {
  yield* Effect.when(
    succeeded(FALLOW_BIN, ["similar-code", "setup", "--local", "--yes"]),
    missing(modelReady(FALLOW_BIN)),
  );
  return FALLOW_BIN;
});

const claimed = (sql: SqlClient.SqlClient): Effect.Effect<boolean> =>
  sql`PRAGMA busy_timeout = 0`.pipe(
    Effect.andThen(sql`BEGIN IMMEDIATE`),
    Effect.as(true),
    Effect.orElseSucceed(() => false),
  );

const installLock = Effect.fn("installLock")(function* installLock(root: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* fs.makeDirectory(root, { recursive: true });
  const services = yield* Layer.build(sqliteStore({ file: path.join(root, "install.db") }));
  const sql = Context.get(services, SqlClient.SqlClient);
  return yield* Effect.acquireRelease(claimed(sql), (held) =>
    sql`ROLLBACK`.pipe(Effect.ignore, Effect.when(Effect.succeed(held))),
  );
});

/** @internal */
export const withInstallLock = <Success, Failure, Needs>(
  root: string,
  work: Effect.Effect<Success, Failure, Needs>,
): Effect.Effect<
  Option.Option<Success>,
  Failure | Effect.Error<ReturnType<typeof installLock>>,
  Needs | FileSystem.FileSystem | Path.Path
> =>
  installLock(root).pipe(
    Effect.flatMap((held) => {
      if (held) {
        return Effect.asSome(work);
      }
      return Effect.succeedNone;
    }),
    Effect.scoped,
  );
