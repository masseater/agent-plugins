import { Schema } from "effect";

import { WakeNotice } from "#/contract/index.ts";

/** @stability experimental */
export const readNotice = Schema.decodeUnknownEffect(Schema.fromJsonString(WakeNotice));
