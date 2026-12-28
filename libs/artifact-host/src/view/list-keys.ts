import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { ListedKey } from "./artifact-view.ts";
import { REQUESTS } from "./requests.ts";

/** @stability experimental */
export class ListKeys extends queryService<ListKeys>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  success: ListedKey.pipe(Schema.Array, Schema.NullOr),
  staleTime: 0,
}) {}
