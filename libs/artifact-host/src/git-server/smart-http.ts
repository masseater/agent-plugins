import {
  Array as Arr,
  Effect,
  MutableHashMap,
  Option,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";
import { Base64 } from "effect/encoding";

import { GIT_ACCESS } from "#/contract/index.ts";

import type { Grant } from "./call.ts";
import { gitOutput } from "./git-command.ts";
import type { Hosted } from "./repository.ts";

/** @hime5 artifact-host.git-server.smart-http.head-end */
const HEAD_END = "\r\n\r\n";

const grantIn = ({ grants }: Hosted, headers: Headers): Option.Option<Grant> =>
  pipe(
    Option.fromNullishOr(headers.get("authorization")),
    Option.flatMap((value) => pipe(value, Str.split(" "), Arr.last)),
    Option.flatMap((encoded) => Option.getSuccess(Base64.decodeString(encoded))),
    Option.flatMap((pair) => pipe(pair, Str.split(":"), Arr.last)),
    Option.flatMap((token) => MutableHashMap.get(grants, token)),
  );

/** @hime5 artifact-host.git-server.smart-http.unauthorized */
const UNAUTHORIZED = 401;

/** @hime5 artifact-host.git-server.smart-http.broken */
const BROKEN = 500;

/** @hime5 artifact-host.git-server.smart-http.receive-pack */
const RECEIVE_PACK = "git-receive-pack";

const refused = (status: number): Response => new Response("", { status });

const responseIn = (output: Uint8Array<ArrayBuffer>): Response => {
  const head = pipe(
    new TextDecoder("latin1").decode(output),
    Str.split(HEAD_END),
    Arr.headNonEmpty,
  );
  const { Status: status = "200", ...headers } = pipe(
    head,
    Str.split("\r\n"),
    Arr.map((line) => {
      const [name, value = ""] = pipe(line, Str.split(": "));
      return [name, value] as const;
    }),
    Rec.fromEntries,
  );
  return new Response(output.subarray(head.length + HEAD_END.length), {
    status: pipe(status, Str.split(" "), Arr.headNonEmpty, Number),
    headers,
  });
};

/** @stability experimental */
export const answeredByGit = Effect.fn(function* answeredByGit(hosted: Hosted, request: Request) {
  const { pathname, searchParams } = new URL(request.url);
  const grant = grantIn(hosted, request.headers);
  const writes =
    pipe(pathname, Str.endsWith(`/${RECEIVE_PACK}`)) ||
    searchParams.get("service") === RECEIVE_PACK;
  const isAllowed = Option.exists(
    grant,
    ({ name, scope }) =>
      pipe(pathname, Str.startsWith(`/${name}.git/`)) && (scope === GIT_ACCESS.write || !writes),
  );
  if (!isAllowed) {
    return refused(UNAUTHORIZED);
  }
  const body = yield* Effect.promise(() => request.arrayBuffer());
  const output = yield* gitOutput({
    args: ["http-backend"],
    env: {
      GIT_PROJECT_ROOT: hosted.root,
      GIT_HTTP_EXPORT_ALL: "1",
      REMOTE_USER: "x",
      REQUEST_METHOD: request.method,
      PATH_INFO: pathname,
      QUERY_STRING: searchParams.toString(),
      CONTENT_TYPE: request.headers.get("content-type") ?? "",
      CONTENT_LENGTH: body.byteLength.toString(),
      HTTP_CONTENT_ENCODING: request.headers.get("content-encoding") ?? "",
      GIT_PROTOCOL: request.headers.get("git-protocol") ?? "",
    },
    input: new Uint8Array(body),
  });
  return Option.match(output, { onNone: () => refused(BROKEN), onSome: responseIn });
});
