import { commandService, publicAccess } from "@r_masseater/plover";
import { Schema } from "effect";

import { SetStateInput } from "#/contract/index.ts";

import { REQUESTS } from "./requests.ts";

/** @stability experimental */
export class SetPageState extends commandService<SetPageState>()({
  access: publicAccess(),
  limits: { rateLimit: REQUESTS },
  impact: "reversible",
  mode: "queue",
  args: {
    slug: SetStateInput.fields.slug,
    values: Schema.Record(SetStateInput.fields.key, SetStateInput.fields.value),
  },
  invalidates: () => [],
  optimistic: false,
  notice: { success: "none" },
}) {}
