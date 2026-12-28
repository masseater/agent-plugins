import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { ArtifactView } from "./artifact-view.ts";
import { REQUESTS } from "./requests.ts";

/** @stability experimental */
export class ViewArtifact extends queryService<ViewArtifact>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  args: { slug: Schema.String, version: Schema.NullOr(Schema.Finite) },
  success: Schema.NullOr(ArtifactView),
  staleTime: 0,
}) {}
