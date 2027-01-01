import { commandService, publicAccess } from "@r_masseater/plover";

import { ResolveInput } from "#/contract/index.ts";

import { REQUESTS } from "./requests.ts";
import { ViewArtifact } from "./view-artifact.ts";

/** @stability experimental */
export class ResolveThread extends commandService<ResolveThread>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "reversible",
  args: ResolveInput.fields,
  invalidates: () => [ViewArtifact],
  optimistic: false,
  notice: { success: "none" },
}) {}
