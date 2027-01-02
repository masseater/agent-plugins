import { commandService, confirmationSchema, publicAccess } from "@r_masseater/plover";

import { ShortName } from "#/contract/index.ts";

import { ListKeys } from "./list-keys.ts";
import { REQUESTS } from "./requests.ts";

/** @stability experimental */
export class RevokeKey extends commandService<RevokeKey>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "destructive",
  args: { id: ShortName, confirmation: confirmationSchema() },
  invalidates: () => [ListKeys],
  optimistic: false,
  notice: { success: "none" },
}) {}
