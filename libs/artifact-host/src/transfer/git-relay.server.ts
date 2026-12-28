import { Array as Arr, Effect, Option, String as Str, Tuple, pipe } from "effect";

import { findArtifact, recordPush } from "#/artifact/index.server.ts";
import { gitAccess } from "#/git/index.server.ts";
import { Host, missing } from "#/host/index.server.ts";
import type { HostError } from "#/host/index.server.ts";
import type { Artifact, Database } from "#/store/index.server.ts";

import { passOf } from "./git-pass.server.ts";

/** @hime5 artifact-host.transfer.git-relay.receive-pack */
const RECEIVE_PACK = "git-receive-pack";

/** @hime5 artifact-host.transfer.git-relay.suffix */
const SUFFIX = ".git";

/** @hime5 artifact-host.transfer.git-relay.operations */
const OPERATIONS = ["info/refs", "git-upload-pack", RECEIVE_PACK] as const;

/** @hime5 artifact-host.transfer.git-relay.forwarded-headers */
const FORWARDED_HEADERS = ["accept", "content-type", "content-encoding", "git-protocol"] as const;

/** @hime5 artifact-host.transfer.git-relay.git-operation */
export type GitOperation = Readonly<{
  slug: string;
  operation: (typeof OPERATIONS)[number];
  writes: boolean;
}>;

export const gitOperationAt = ({ pathname, searchParams }: URL): Option.Option<GitOperation> => {
  const [, mark, repository = "", ...rest] = pipe(pathname, Str.split("/"));
  const path = pipe(rest, Arr.join("/"));
  return pipe(
    OPERATIONS,
    Arr.findFirst((operation) => operation === path && mark === "git"),
    Option.map((operation) => ({
      slug: pipe(repository, Str.split(SUFFIX), Arr.headNonEmpty),
      operation,
      writes: operation === RECEIVE_PACK || searchParams.get("service") === RECEIVE_PACK,
    })),
  );
};

const headersFor = (request: Request, authorization: string): Headers => {
  const forwarded = pipe(
    FORWARDED_HEADERS,
    Arr.map((name) => ({ name, value: request.headers.get(name) ?? "" })),
    Arr.filter(({ value }) => value !== ""),
    Arr.map(({ name, value }) => Tuple.make(name, value)),
  );
  return new Headers([Tuple.make("authorization", authorization), ...forwarded]);
};

const bodyOf = (request: Request): Effect.Effect<Readonly<{ body?: ArrayBuffer }>> => {
  if (request.method === "GET") {
    return Effect.succeed({});
  }
  return Effect.promise(() => request.arrayBuffer()).pipe(Effect.map((body) => ({ body })));
};

const forward = (
  request: Request,
  { id }: Artifact,
  { operation, writes }: GitOperation,
): Effect.Effect<Response, HostError, Host> =>
  Effect.gen(function* forwardRequest() {
    const { send } = yield* Host;
    const scope = pipe(
      Option.some("write" as const),
      Option.filter(() => writes),
      Option.getOrElse(() => "read" as const),
    );
    const { remote, authorization } = yield* gitAccess(id, scope);
    const { search } = new URL(request.url);
    const body = yield* bodyOf(request);
    const { method } = request;
    const headers = headersFor(request, authorization);
    return yield* send(
      new Request(`${remote}/${operation}${search}`, { method, headers, ...body }),
    );
  });

const answered = (response: Response, body: ArrayBuffer): Response => {
  const headers = new Headers({
    "cache-control": "no-cache",
    "content-type": response.headers.get("content-type") ?? "text/plain",
  });
  return new Response(body, { status: response.status, headers });
};

export const relayGit = (
  request: Request,
  operation: GitOperation,
): Effect.Effect<Response, HostError, Database | Host> =>
  Effect.gen(function* relay() {
    const pass = yield* passOf(request.headers);
    if (pass.slug !== operation.slug || (operation.writes && pass.access === "read")) {
      return yield* missing();
    }
    const artifact = yield* findArtifact(operation.slug);
    const response = yield* forward(request, artifact, operation);
    const body = yield* Effect.promise(() => response.arrayBuffer());
    if (operation.operation === RECEIVE_PACK && response.ok) {
      yield* recordPush(artifact, pass.actorId);
    }
    return answered(response, body);
  });
