import { Array as Arr, Effect, Option, Schema, pipe } from "effect";

import type { Conflict } from "./folder.ts";
import { layOutOthers } from "./others.ts";
import { INCOMING_FOLDER, inHome, pretty, readText, writeText } from "./place.ts";
import type { Home } from "./place.ts";
import { readThreads } from "./project-pages/index.ts";
import type { Incoming } from "./project-pages/index.ts";
import { isShared, readState } from "./storage/index.ts";
import type { Draft } from "./storage/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.incoming.file */
const FILE = "incoming.json";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.incoming.arrival-schema */
const ArrivalSchema = Schema.Struct({
  key: Schema.String,
  version: Schema.String,
  kind: Schema.Literals(["page", "file"]),
  file: Schema.String,
  gone: Schema.Boolean,
  known: Schema.Boolean,
  ours: Schema.String,
});
export type Arrival = typeof ArrivalSchema.Type;

const decodeArrivals = Schema.decodeEffect(Schema.fromJsonString(Schema.Array(ArrivalSchema)));

const putPage = Effect.fn(function* putPage({ key, version, text, known }: Incoming) {
  const file = yield* inHome(INCOMING_FOLDER, key);
  if (Option.isSome(text)) {
    yield* writeText(file, text.value);
  }
  return {
    key,
    version,
    kind: "page",
    file,
    gone: Option.isNone(text),
    known,
    ours: "",
  } satisfies Arrival;
});

const layOutIncoming = Effect.fn(function* layOutIncoming(
  pages: readonly Incoming[],
  conflicts: readonly Conflict[],
) {
  const arrived = yield* Effect.forEach(pages, putPage, { concurrency: 8 });
  const clashed = pipe(
    conflicts,
    Arr.map(({ key, version, theirs, ours = "" }): Arrival => ({
      key,
      version,
      kind: "file",
      file: theirs,
      gone: false,
      known: true,
      ours,
    })),
  );
  const file = yield* inHome(FILE);
  yield* writeText(file, pretty([...arrived, ...clashed]));
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.incoming.arriving */
export interface Arriving {
  readonly pages: readonly Incoming[];
  readonly conflicts: readonly Conflict[];
}

/** @internal */
export const layOut = Effect.fn(function* layOut(draft: Draft, home: Home, arriving: Arriving) {
  yield* layOutIncoming(arriving.pages, arriving.conflicts);
  const state = yield* readState(draft);
  if (isShared(state, home)) {
    const threads = yield* readThreads(draft);
    yield* layOutOthers(draft.tree, home, threads);
  }
});

/** @internal */
export const readIncoming = Effect.fn(function* readIncoming() {
  const file = yield* inHome(FILE);
  const text = yield* readText(file);
  const none: readonly Arrival[] = [];
  if (Option.isNone(text)) {
    return none;
  }
  return yield* decodeArrivals(text.value).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => none),
  );
});
