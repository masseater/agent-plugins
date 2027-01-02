import { Layer } from "effect";

import { ParsersLive } from "#jevgrep/parsers.ts";

import { TypeScriptParserLive } from "./typescript-parser-live.ts";

/** @hime5 cc-jev-pruner.jevgrep-parsing.live */
export const ParsingLive = Layer.mergeAll(ParsersLive, TypeScriptParserLive);
