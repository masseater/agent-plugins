import { commandService, publicAccess } from "@r_masseater/plover";

import { CommentInput } from "#/contract/index.ts";

import { REQUESTS } from "./requests.ts";
import { ViewArtifact } from "./view-artifact.ts";

/** @stability experimental */
export class AddComment extends commandService<AddComment>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "reversible",
  args: CommentInput.fields,
  invalidates: () => [ViewArtifact],
  optimistic: false,
  notice: { success: "none" },
}) {}
