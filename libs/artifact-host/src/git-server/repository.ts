import { baseName } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Effect,
  Match,
  MutableHashMap,
  Option,
  Predicate,
  String as Str,
  pipe,
} from "effect";
import type { PlatformError } from "effect";
import { SecureRandom } from "effect/crypto";
import type { ChildProcessSpawner } from "effect/process";

import type { Call, Grant } from "./call.ts";
import { gitOutput } from "./git-command.ts";

/** @hime5 artifact-host.git-server.repository.hosted */
export type Hosted = Readonly<{
  root: string;
  origin: string;
  grants: MutableHashMap.MutableHashMap<string, Grant>;
}>;

/** @hime5 artifact-host.git-server.repository.answer */
type Answer = Effect.Effect<
  unknown,
  PlatformError.PlatformError,
  ChildProcessSpawner.ChildProcessSpawner
>;

const textOf = (bytes: Uint8Array): string => pipe(new TextDecoder().decode(bytes), Str.trim);

const linesIn = (bytes: Uint8Array): readonly (readonly string[])[] =>
  pipe(textOf(bytes), Str.split("\n"), Arr.filter(Str.isNonEmpty), Arr.map(Str.split("\t")));

/** @hime5 artifact-host.git-server.repository.ref */
type Ref = Readonly<{ name: string; hash: string }>;

const refIn = ([hash = "", name = ""]: readonly string[]): Ref => ({ name, hash });

/** @hime5 artifact-host.git-server.repository.entry */
type Entry = Ref & Readonly<{ mode: string; type: string }>;

/** @hime5 artifact-host.git-server.repository.entry-types */
const ENTRY_TYPES: Readonly<Record<string, string>> = {
  "40000": "tree",
  "100644": "blob",
  "100755": "exec",
  "120000": "symlink",
  "160000": "gitlink",
};

const entryIn = ([facts = "", name = ""]: readonly string[]): Entry => {
  const [padded, , hash = ""] = pipe(facts, Str.split(" "));
  const mode = Number(padded).toString();
  return { name, mode, type: ENTRY_TYPES[mode] ?? "blob", hash };
};

const pathIn = (columns: readonly string[]): Entry & Readonly<{ path: string }> => {
  const entry = entryIn(columns);
  return { ...entry, path: entry.name, name: baseName(entry.name) };
};

type Lookup = Extract<typeof Call.Type, Readonly<{ method: "readTree" }>>["args"][number];

/** @hime5 artifact-host.git-server.repository.read */
type Read = (...args: readonly string[]) => ReturnType<typeof gitOutput>;

/** @hime5 artifact-host.git-server.repository.tree */
type Tree = readonly Entry[] | Readonly<{ entries: readonly ReturnType<typeof pathIn>[] }>;

const treeFrom = (
  read: Read,
  lookup: Lookup,
): Effect.Effect<
  Tree | null,
  PlatformError.PlatformError,
  ChildProcessSpawner.ChildProcessSpawner
> => {
  const list = ["-c", "core.quotePath=false", "ls-tree"];
  if (Predicate.isString(lookup)) {
    const entriesIn = Option.map((bytes: Uint8Array) => pipe(linesIn(bytes), Arr.map(entryIn)));
    return read(...list, lookup).pipe(Effect.map(entriesIn), Effect.map(Option.getOrNull));
  }
  return read(...list, "-r", "-t", lookup.ref).pipe(
    Effect.map(Option.map(linesIn)),
    Effect.map(Option.map((lines) => ({ entries: pipe(lines, Arr.map(pathIn)) }))),
    Effect.map(Option.getOrNull),
  );
};

/** @stability experimental */
export const answerTo = (hosted: Hosted, call: typeof Call.Type): Answer => {
  const { name } = call;
  const pathOf = (repository: string): string => `${hosted.root}/${repository}.git`;
  const read: Read = (...args) => gitOutput({ args: ["--git-dir", pathOf(name), ...args] });
  return pipe(
    Match.value(call),
    Match.discriminatorsExhaustive("method")({
      create: ({ args: [{ setDefaultBranch }] }): Answer =>
        gitOutput({
          args: ["init", "--bare", "--quiet", "-b", setDefaultBranch, pathOf(name)],
        }).pipe(Effect.as({ name })),
      exists: (): Answer =>
        read("rev-parse", "--is-bare-repository").pipe(Effect.map(Option.isSome)),
      info: (): Answer => Effect.succeed({ name, remote: `${hosted.origin}/${name}.git` }),
      createToken: ({ args: [scope] }): Answer =>
        Effect.sync(() => {
          const plaintext = SecureRandom.uuidV4Unsafe();
          MutableHashMap.set(hosted.grants, plaintext, { name, scope });
          return { plaintext, scope };
        }),
      listRefs: ({ args: [{ prefix }] }): Answer =>
        read("for-each-ref", "--format=%(objectname)%09%(refname)", prefix).pipe(
          Effect.map(Option.getOrElse(() => new Uint8Array())),
          Effect.map((found) => ({ refs: pipe(linesIn(found), Arr.map(refIn)) })),
        ),
      readTree: ({ args: [lookup] }): Answer => treeFrom(read, lookup),
      readCommit: ({ args: [hash] }): Answer =>
        read("rev-parse", "--verify", "--quiet", `${hash}^{tree}`).pipe(
          Effect.map(Option.map((found) => ({ hash, treeHash: textOf(found) }))),
          Effect.map(Option.getOrNull),
        ),
      readFile: ({ args: [{ ref, path }] }): Answer =>
        read("cat-file", "blob", `${ref}:${path}`).pipe(
          Effect.map(Option.map((found) => new Blob([found]))),
          Effect.map(Option.getOrNull),
        ),
      fork: ({ args: [target] }): Answer =>
        gitOutput({ args: ["clone", "--bare", "--quiet", pathOf(name), pathOf(target)] }).pipe(
          Effect.as({ name: target }),
        ),
    }),
  );
};
