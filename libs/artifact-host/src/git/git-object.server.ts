import { Array as Arr, Bytes, Effect, Result, String as Str, pipe } from "effect";
import { Hex } from "effect/encoding";

import { Host } from "#/host/index.server.ts";

/** @hime5 artifact-host.git.git-object.file-mode */
export const FILE_MODE = "100644";

/** @hime5 artifact-host.git.git-object.tree-mode */
const TREE_MODE = "40000";

/** @hime5 artifact-host.git.git-object.git-object */
export type GitObject = Readonly<{
  type: "blob" | "tree" | "commit";
  content: Uint8Array;
  hash: string;
}>;

/** @hime5 artifact-host.git.git-object.tree-entry */
export type TreeEntry = Readonly<{ name: string; mode: string; hash: string }>;

/** @hime5 artifact-host.git.git-object.commit-input */
export type CommitInput = Readonly<{
  tree: string;
  parents: readonly string[];
  author: string;
  message: string;
  seconds: number;
}>;

export const textBytes = (text: string): Uint8Array => new TextEncoder().encode(text);

export const sha1Of = (content: Uint8Array): Effect.Effect<Uint8Array, never, Host> =>
  Host.pipe(Effect.flatMap(({ primitives }) => primitives.sha1(content)));

const objectOf = (
  type: GitObject["type"],
  content: Uint8Array,
): Effect.Effect<GitObject, never, Host> =>
  sha1Of(Bytes.concat([textBytes(`${type} ${content.length}\0`), content])).pipe(
    Effect.map((hash) => ({ type, content, hash: Hex.encode(hash) })),
  );

const sortKey = ({ name, mode }: TreeEntry): Uint8Array => {
  if (mode === TREE_MODE) {
    return textBytes(`${name}/`);
  }
  return textBytes(name);
};

const entryBytes = ({ name, mode, hash }: TreeEntry): readonly Uint8Array[] => [
  textBytes(`${mode} ${name}\0`),
  Result.getOrThrow(Hex.decode(hash)),
];

const signatureOf = ({ author, seconds }: CommitInput): string => {
  const name = pipe(author, Str.replaceAll(/[<>\n]/gu, " "));
  return `${name} <artifact-host@invalid> ${seconds} +0000`;
};

export const blobOf = (content: Uint8Array): Effect.Effect<GitObject, never, Host> =>
  objectOf("blob", content);

export const treeOf = (entries: readonly TreeEntry[]): Effect.Effect<GitObject, never, Host> => {
  const parts = pipe(entries, Arr.sortWith(sortKey, Bytes.Order), Arr.flatMap(entryBytes));
  return objectOf("tree", Bytes.concat(parts));
};

export const commitOf = (input: CommitInput): Effect.Effect<GitObject, never, Host> => {
  const signature = signatureOf(input);
  const parents = pipe(
    input.parents,
    Arr.map((parent) => `parent ${parent}\n`),
    Arr.join(""),
  );
  const people = `author ${signature}\ncommitter ${signature}\n`;
  return objectOf(
    "commit",
    textBytes(`tree ${input.tree}\n${parents}${people}\n${input.message}\n`),
  );
};
