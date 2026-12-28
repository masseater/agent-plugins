import { Effect } from "effect";
import type { FileSystem, Path } from "effect";
import type { Digest } from "effect/crypto";
import type { HttpClient } from "effect/http";
import type { KeyValueStore } from "effect/persistence";
import type { ChildProcessSpawner } from "effect/process";
import type { SqlClient } from "effect/sql";

import { readVisionOp, transcribeAudioOp } from "./ops-media.ts";
import {
  checkAuthOp,
  displayModeOp,
  guardCheckOp,
  rerankCandidatesOp,
  translateMarkdownOp,
} from "./ops-text.ts";
import { SarashinaTools } from "./tools.ts";
import type {
  DisplayModeArgs,
  GuardCheckArgs,
  ReadVisionArgs,
  RerankCandidatesArgs,
  TranscribeAudioArgs,
  TranslateMarkdownArgs,
} from "./tools.ts";

/** @hime5 sarashina-equipment.mcp-handlers.needs */
type Needs =
  | FileSystem.FileSystem
  | Path.Path
  | Digest.Digest
  | HttpClient.HttpClient
  | KeyValueStore.KeyValueStore
  | ChildProcessSpawner.ChildProcessSpawner
  | SqlClient.SqlClient;

/**
 * @hime5 sarashina-equipment.mcp-handlers.handlers
 * @internal
 */
export const Handlers = SarashinaTools.toLayer(
  Effect.gen(function* handlers() {
    const context = yield* Effect.context<Needs>();
    return {
      check_auth: (): Effect.Effect<string, string> =>
        checkAuthOp().pipe(Effect.provideContext(context)),
      display_mode: (args: DisplayModeArgs): Effect.Effect<string, string> =>
        displayModeOp(args).pipe(Effect.provideContext(context)),
      translate_markdown: (args: TranslateMarkdownArgs): Effect.Effect<string, string> =>
        translateMarkdownOp(args).pipe(Effect.provideContext(context)),
      rerank_candidates: (args: RerankCandidatesArgs): Effect.Effect<string, string> =>
        rerankCandidatesOp(args).pipe(Effect.provideContext(context)),
      read_vision: (args: ReadVisionArgs): Effect.Effect<string, string> =>
        readVisionOp(args).pipe(Effect.provideContext(context)),
      guard_check: (args: GuardCheckArgs): Effect.Effect<string, string> =>
        guardCheckOp(args).pipe(Effect.provideContext(context)),
      transcribe_audio: (args: TranscribeAudioArgs): Effect.Effect<string, string> =>
        transcribeAudioOp(args).pipe(Effect.provideContext(context)),
    };
  }),
);
