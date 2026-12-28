import { commandService, confirmationSchema, publicAccess } from "@r_masseater/plover";
import { Schema } from "effect";

import { ListKeys } from "./list-keys.ts";
import { REQUESTS } from "./requests.ts";

/** @stability experimental */
export class RevokeKey extends commandService<RevokeKey>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "destructive",
  args: { id: Schema.String, confirmation: confirmationSchema() },
  invalidates: () => [ListKeys],
}) {}
