import { run } from "@r_masseater/node-repo/process";
import { Array as Arr, Effect, FileSystem, Path, Schema, String as Str, pipe } from "effect";
import { Command } from "effect/cli";
import type { ChildProcessSpawner } from "effect/process";

import { assetOf, executableOf, targetOf } from "./target.ts";

const taggedError = Schema.TaggedError;

/** @hime5 mcp2cli.check-release.package-directory */
const PACKAGE = `${import.meta.dirname}/..`;

/** @hime5 mcp2cli.check-release.cli-name */
const CLI = "check-cli";

/** @hime5 mcp2cli.check-release.server-url */
const URL = "https://mcp.example.com/mcp";

/** @hime5 mcp2cli.check-release.server-host */
const HOST = "mcp.example.com";

/** @hime5 mcp2cli.check-release.client-id-variable */
const VARIABLE = "CHECK_CLIENT_ID";

/** @hime5 mcp2cli.check-release.success-code */
const SUCCESS = 0;

/** @hime5 mcp2cli.check-release.missing-env-code */
const MISSING_ENV = 2;

/** @hime5 mcp2cli.check-release.executable-mode */
const EXECUTABLE_MODE = 0o755;

/** @hime5 mcp2cli.check-release.codesign */
const CODESIGN = "/usr/bin/codesign";

class ReleaseCheckFailed extends taggedError<
  ReleaseCheckFailed,
  { readonly brand: unique symbol }
>()("ReleaseCheckFailed", { message: Schema.String }) {}

/** @hime5 mcp2cli.check-release.ran */
interface Ran {
  readonly code: number;
  readonly output: string;
}

const ran = (
  file: string,
  args: readonly string[],
): Effect.Effect<Ran, never, ChildProcessSpawner.ChildProcessSpawner> =>
  run(file, args).pipe(
    Effect.map((output): Ran => ({ code: SUCCESS, output })),
    Effect.catchTag("CommandFailed", ({ code, output }) => Effect.succeed<Ran>({ code, output })),
  );

const problemsOf = ([help, auth, tools]: readonly [Ran, Ran, Ran]): readonly string[] =>
  pipe(
    [
      [help.code === SUCCESS && Str.includes(`${CLI} tools`)(help.output), "--help failed"],
      [
        !Str.includes("mcp2cli")(help.output) && !Str.includes(HOST)(help.output),
        "--help shows the wrapper or the URL",
      ],
      [Str.includes(`${VARIABLE} (missing)`)(auth.output), "auth does not report the variable"],
      [tools.code === MISSING_ENV, `tools without the variable exited ${String(tools.code)}`],
    ] as const,
    Arr.filter(([passed]) => !passed),
    Arr.map(([, problem]) => problem),
  );

const signingProblems = (
  wrapped: string,
): Effect.Effect<readonly string[], never, ChildProcessSpawner.ChildProcessSpawner> =>
  Effect.gen(function* verified() {
    if (process.platform !== "darwin") {
      return [];
    }
    return yield* run(CODESIGN, ["--verify", "--strict", wrapped]).pipe(
      Effect.as<readonly string[]>([]),
      Effect.catchTag("CommandFailed", ({ message }) => Effect.succeed([message])),
    );
  });

/** @hime5 mcp2cli.check-release.host-target */
const hostTarget = Effect.fromOption(targetOf(process.platform, process.arch)).pipe(
  Effect.mapError(() =>
    ReleaseCheckFailed.make({
      message: `no mcp2cli target for ${process.platform}-${process.arch}`,
    }),
  ),
);

const wrapAsset = Effect.fn(function* wrapAsset() {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const target = yield* hostTarget;
  const asset = path.join(PACKAGE, "release-assets", assetOf(target));
  yield* fileSystem.chmod(asset, EXECUTABLE_MODE);
  const directory = yield* fileSystem.makeTempDirectoryScoped({ prefix: "mcp2cli-" });
  const wrapped = path.join(directory, Str.replace("mcp2cli", CLI)(executableOf(target)));
  yield* run(asset, [
    "wrap",
    "--name",
    CLI,
    "--url",
    URL,
    "--auth-header",
    `CF-Access-Client-Id=${VARIABLE}`,
    "--out",
    wrapped,
  ]);
  return wrapped;
});

const checkRelease = Effect.fn(function* checkRelease() {
  const wrapped = yield* wrapAsset();
  const answers = yield* Effect.all(
    [ran(wrapped, ["--help"]), ran(wrapped, ["auth"]), ran(wrapped, ["tools"])],
    { concurrency: 1 },
  );
  const problems = [...problemsOf(answers), ...(yield* signingProblems(wrapped))];
  yield* ReleaseCheckFailed.make({ message: Arr.join(problems, "; ") }).pipe(
    Effect.fail,
    Effect.when(Effect.sync(() => Arr.isReadonlyArrayNonEmpty(problems))),
  );
}, Effect.scoped);

/**
 * @hime5 mcp2cli.check-release.command
 * @internal
 */
export const command = Command.make("mcp2cli-check-release", {}, () => checkRelease()).pipe(
  Command.withDescription("Wraps the release asset of this machine and runs the wrapped CLI"),
);
