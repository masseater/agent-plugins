import { commandService, publicAccess } from "@r_masseater/plover";
import { Schema } from "effect";

import { NewTokenInput } from "#/contract/index.ts";

import { ListKeys } from "./list-keys.ts";
import { REQUESTS } from "./requests.ts";

/** @stability experimental */
export class IssueKey extends commandService<IssueKey>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "reversible",
  args: NewTokenInput.fields,
  success: Schema.String,
  invalidates: () => [ListKeys],
  optimistic: false,
  notice: { success: "none" },
}) {}
