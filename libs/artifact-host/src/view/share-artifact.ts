import { commandService, publicAccess } from "@r_masseater/plover";

import { SetPolicyInput } from "#/contract/index.ts";

import { REQUESTS } from "./requests.ts";
import { ViewArtifact } from "./view-artifact.ts";

/** @stability experimental */
export class ShareArtifact extends commandService<ShareArtifact>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "reversible",
  args: SetPolicyInput.fields,
  invalidates: () => [ViewArtifact],
  optimistic: false,
  notice: { success: "none" },
}) {}
