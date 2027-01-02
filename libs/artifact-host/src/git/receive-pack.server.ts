import { Array as Arr, Bytes, Effect, Option, String as Str, pipe } from "effect";

import { textBytes } from "./git-object.server.ts";
import type { GitObject } from "./git-object.server.ts";
import { packOf } from "./pack.server.ts";

/** @hime5 artifact-host.git.receive-pack.length-digits */
const LENGTH_DIGITS = 4;

/** @hime5 artifact-host.git.receive-pack.hex-radix */
const HEX_RADIX = 16;

/** @hime5 artifact-host.git.receive-pack.flush */
const FLUSH = "0000";

/** @hime5 artifact-host.git.receive-pack.no-hash */
export const NO_HASH = "0000000000000000000000000000000000000000";

/** @hime5 artifact-host.git.receive-pack.main-ref */
export const MAIN_REF = "refs/heads/main";

/** @hime5 artifact-host.git.receive-pack.ref-update */
export type RefUpdate = Readonly<{
  before: Option.Option<string>;
  after: string;
  objects: readonly GitObject[];
}>;

const packetLine = (text: string): Uint8Array => {
  const body = textBytes(text);
  const length = pipe(
    (body.length + LENGTH_DIGITS).toString(HEX_RADIX),
    Str.padStart(LENGTH_DIGITS, "0"),
  );
  return Bytes.concat([textBytes(length), body]);
};

export const receivePackBody = Effect.fn(function* receivePackBody(update: RefUpdate) {
  const { before, after, objects } = update;
  const old = Option.getOrElse(before, () => NO_HASH);
  const command = packetLine(`${old} ${after} ${MAIN_REF}\0 report-status agent=artifact-host`);
  return Bytes.concat([command, textBytes(FLUSH), yield* packOf(objects)]);
});

const packetLines = (body: string): readonly string[] => {
  const length = Number.parseInt(pipe(body, Str.takeLeft(LENGTH_DIGITS)), HEX_RADIX);
  if (Number.isNaN(length)) {
    return [];
  }
  const end = Math.max(length, LENGTH_DIGITS);
  const line = pipe(body, Str.slice(LENGTH_DIGITS, end), Str.trim);
  return [line, ...packetLines(pipe(body, Str.slice(end)))];
};

export const refusalIn = (body: string): Option.Option<string> => {
  const lines = packetLines(body);
  if (lines.includes("unpack ok") && lines.includes(`ok ${MAIN_REF}`)) {
    return Option.none();
  }
  return Option.some(pipe(lines, Arr.filter(Str.isNonEmpty), Arr.join("; ")));
};
