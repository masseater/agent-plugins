import { Effect } from "effect";
import type { FileSystem, Path } from "effect";
import type { Digest } from "effect/crypto";
import type { HttpClient } from "effect/http";

import type { Parsers } from "./parsers.ts";
import { renderResult } from "./render.ts";
import { files } from "./search-env.ts";
import type { FilesArgs } from "./search-env.ts";
import { search } from "./search.ts";
import type { SearchArgs } from "./search.ts";
import type { TypeScriptParser } from "./source/index.ts";
import { JevgrepTools } from "./tools.ts";

/** @hime5 cc-jev-pruner.jevgrep-handlers.needs */
type Needs =
  | FileSystem.FileSystem
  | Path.Path
  | Digest.Digest
  | HttpClient.HttpClient
  | Parsers
  | TypeScriptParser;

/**
 * @hime5 cc-jev-pruner.jevgrep-handlers.handlers
 * @internal
 */
export const Handlers = JevgrepTools.toLayer(
  Effect.gen(function* handlers() {
    const context = yield* Effect.context<Needs>();
    return {
      search: (args: SearchArgs): Effect.Effect<string, string> =>
        search(args).pipe(Effect.map(renderResult), Effect.provideContext(context)),
      files: (args: FilesArgs): Effect.Effect<string, string> =>
        files(args).pipe(Effect.provideContext(context)),
    };
  }),
);
