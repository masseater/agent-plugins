import { Effect } from "effect";

import { actorIdOf, isOwner, requireWriter } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import { putArtifact, putArtifactData, rollBack, setPolicy } from "#/artifact/index.server.ts";
import type { Publishing } from "#/artifact/index.server.ts";
import {
  MintBlobInput,
  MintGitInput,
  PutDataInput,
  PutInput,
  RollbackInput,
  SetPolicyInput,
} from "#/contract/index.ts";
import { refused } from "#/host/index.server.ts";
import { mintBlob, mintGit } from "#/transfer/index.server.ts";

import { tool } from "./tool.server.ts";

/** @hime5 artifact-host.mcp.publishing-tools.authored */
type Authored = Readonly<{ consumerId?: string }>;

const written =
  <Input extends Authored, Output>(
    run: (input: Input, actorId: string) => Publishing<Output>,
  ): ((input: Input, actor: Actor) => Publishing<Output>) =>
  (input, actor) => {
    const actorId = input.consumerId ?? actorIdOf(actor);
    return requireWriter(actor).pipe(Effect.andThen(run(input, actorId)));
  };

const changePolicy = (input: typeof SetPolicyInput.Type, actor: Actor): Publishing<unknown> =>
  Effect.gen(function* change() {
    const owns = yield* isOwner(actor);
    if (!owns) {
      return yield* refused(
        "Only the owner can change who sees an artifact or delete it. The owner does both on its page.",
      );
    }
    return yield* setPolicy(input);
  });

/** @hime5 artifact-host.mcp.publishing-tools.publishing-tools */
export const publishingTools = [
  tool({
    name: "artifact_put",
    description:
      "Publishes one HTML or Markdown page and returns its fixed URL. The same slug adds a version and keeps the URL. New artifacts are private to the owner. The page must hold everything it needs: scripts, styles and images from other sites are refused unless cspMode allows them. Read artifact_guide before writing a page that saves state or asks a question.",
    input: PutInput,
    readOnly: false,
    run: written(putArtifact),
  }),
  tool({
    name: "artifact_put_data",
    description:
      "Replaces only the JSON that the page reads from window.ARTIFACT_DATA and keeps the page as it is.",
    input: PutDataInput,
    readOnly: false,
    run: written(putArtifactData),
  }),
  tool({
    name: "artifact_rollback",
    description: "Publishes the files of an older version again as a new version.",
    input: RollbackInput,
    readOnly: false,
    run: written(rollBack),
  }),
  tool({
    name: "artifact_mint_git",
    description:
      "Returns a git remote with a short-lived password, for pages made of several files. Creates the artifact when the slug is new, or copies another one with forkFrom. Push to the branch main; every push becomes a version.",
    input: MintGitInput,
    readOnly: false,
    run: mintGit,
  }),
  tool({
    name: "artifact_mint_blob",
    description:
      "Returns a signed URL to send (HTTP PUT) or read (access: read) one file of up to 25 MiB without passing it through the model. fileUrl stays the same for every version.",
    input: MintBlobInput,
    readOnly: false,
    run: mintBlob,
  }),
  tool({
    name: "artifact_set_policy",
    description:
      "Owner only. Changes who can see an artifact (private, allowlist, unlisted), the version that people with the link see, who can change its state, or deletes and restores it.",
    input: SetPolicyInput,
    readOnly: false,
    run: changePolicy,
  }),
] as const;
