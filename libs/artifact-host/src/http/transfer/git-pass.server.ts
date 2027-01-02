import { Effect, Option, Result, Schema, String as Str, pipe } from "effect";
import { Base64 } from "effect/encoding";

import { GitAccess } from "#/contract/index.ts";
import { refused, sealing } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";

/** @hime5 artifact-host.transfer.git-pass.git-pass-content */
const GitPassContent = Schema.Struct({
  slug: Schema.String,
  access: GitAccess,
  actorId: Schema.String,
});

/** @hime5 artifact-host.transfer.git-pass.git-pass */
export const gitPass = sealing("git", GitPassContent);

/** @hime5 artifact-host.transfer.git-pass.basic */
const BASIC = "Basic ";

/** @hime5 artifact-host.transfer.git-pass.no-password */
const noPassword = refused("Give the token from artifact_mint_git as the password.");

const passwordIn = (headers: Headers): Option.Option<string> => {
  const authorization = headers.get("authorization") ?? "";
  const credentials = pipe(authorization, Str.slice(BASIC.length), Base64.decodeString);
  if (!pipe(authorization, Str.startsWith(BASIC)) || Result.isFailure(credentials)) {
    return Option.none();
  }
  const [, password = ""] = pipe(credentials.success, Str.split(":"));
  return Option.some(password);
};

export const passOf = (
  headers: Headers,
): Effect.Effect<typeof GitPassContent.Type, HostError, Host> =>
  Option.match(passwordIn(headers), {
    onNone: () => Effect.fail(noPassword),
    onSome: gitPass.unseal,
  });
