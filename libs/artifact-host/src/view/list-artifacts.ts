import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { ShelfItem } from "./artifact-view.ts";
import { REQUESTS } from "./requests.ts";

/** @stability experimental */
export class ListArtifacts extends queryService<ListArtifacts>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  args: { text: Schema.String },
  success: ShelfItem.pipe(Schema.Array, Schema.NullOr),
  staleTime: 0,
}) {}
