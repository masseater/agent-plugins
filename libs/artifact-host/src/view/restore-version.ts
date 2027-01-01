import { commandService, publicAccess } from "@r_masseater/plover";
import { Schema } from "effect";

import { ArtifactSlug } from "#/contract/index.ts";

import { REQUESTS } from "./requests.ts";
import { ViewArtifact } from "./view-artifact.ts";

/** @stability experimental */
export class RestoreVersion extends commandService<RestoreVersion>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "reversible",
  args: { slug: ArtifactSlug, revision: Schema.Finite },
  invalidates: () => [ViewArtifact],
  optimistic: false,
  notice: { success: "none" },
}) {}
