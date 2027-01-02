import { commandService, publicAccess } from "@r_masseater/plover";

import { DecideReviewInput } from "#/contract/index.ts";

import { REQUESTS } from "./requests.ts";
import { ViewArtifact } from "./view-artifact.ts";

/** @stability experimental */
export class DecideReview extends commandService<DecideReview>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "reversible",
  args: DecideReviewInput.fields,
  invalidates: () => [ViewArtifact],
  optimistic: false,
  notice: { success: "none" },
}) {}
