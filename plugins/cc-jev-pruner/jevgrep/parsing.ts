import { Layer } from "effect";

import { ParsersLive } from "#jevgrep/tree.ts";
import { TypeScriptParserLive } from "#jevgrep/typescript-parser-live.ts";

/** @hime5 cc-jev-pruner.jevgrep-parsing.live */
export const ParsingLive = Layer.mergeAll(ParsersLive, TypeScriptParserLive);
