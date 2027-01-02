import { addContext, defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { leaveRunning } from "@r_masseater/node-repo/process";
import { Array as Arr, Effect, Layer, Option, Schema, String as Str, pipe } from "effect";
import { Digest } from "effect/crypto";

import { embeddingServer } from "./embeddings/index.ts";
import { INDEXER } from "./indexer/index.ts";
import type { Hit, Listed, Query, RelatedInput, SessionView, Keyed } from "./lib/index.ts";
import {
  findSkills,
  listedName,
  matchListing,
  skillRoots,
  readShown,
  recordShown,
  relatedStore,
  RelatedInputSchema,
  contextOf,
  pick,
  queryOf,
  readSessionFile,
  keyed,
  missing,
  pickSemantic,
  readVectors,
} from "./lib/index.ts";

/** @hime5 cogload.related-skills.related-skills.answer-limit */
const ANSWER_LIMIT = "3 seconds";
/** @hime5 cogload.related-skills.related-skills.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 cogload.related-skills.related-skills.search */
interface Search {
  readonly skills: readonly Listed[];
  readonly keyed: readonly Keyed<Listed>[];
  readonly query: Query;
  readonly skip: (skill: Listed) => boolean;
}

type Vectors = Effect.Success<ReturnType<typeof readVectors>>;

const readyFor = (search: Search, vectors: Vectors): boolean =>
  vectors.size > EMPTY_SIZE && Arr.isReadonlyArrayEmpty(missing(search.keyed, vectors));

const semantic = Effect.fn(function* semantic(search: Search) {
  const vectors = yield* readVectors();
  if (!readyFor(search, vectors)) {
    return Option.none<readonly Hit<Listed>[]>();
  }
  const embedded = yield* embeddingServer.ask(
    (client) => client.EmbedQuery({ query: search.query.text }),
    { within: ANSWER_LIMIT },
  );
  return embedded.pipe(
    Option.map((vector) => pickSemantic(search.keyed, vectors, { vector, skip: search.skip })),
  );
});

const listedSkills = Effect.fn(function* listedSkills(cwd: string, view: SessionView) {
  const roots = yield* skillRoots(cwd);
  const all = yield* findSkills(roots);
  const found = pipe(
    all,
    Arr.filter((skill) => skill.invocable),
  );
  if (Arr.isReadonlyArrayNonEmpty(view.listed)) {
    return matchListing(found, view.listed);
  }
  return pipe(
    found,
    Arr.map((skill): Listed => ({ ...skill, listed: listedName(skill) })),
  );
});

const hitsFor = Effect.fn(function* hitsFor(search: Search) {
  const found = yield* semantic(search).pipe(Effect.orElseSucceed(() => Option.none()));
  return Option.getOrElse(found, () => pick(search.skills, search.query, search.skip));
});

const orDefault = (value: string, fallback: string): string =>
  pipe(
    Option.liftPredicate(value, Str.isNonEmpty),
    Option.getOrElse(() => fallback),
  );

/** @hime5 cogload.related-skills.related-skills.session-state */
interface SessionState {
  readonly cwd: string;
  readonly session: string;
  readonly view: SessionView;
  readonly skills: readonly Listed[];
  readonly keyed: readonly Keyed<Listed>[];
  readonly shown: ReadonlySet<string>;
}

const sessionOf = Effect.fn(function* sessionOf(input: RelatedInput) {
  const cwd = orDefault(input.cwd, process.cwd());
  const session = orDefault(input.session_id, "unknown");
  const view = yield* readSessionFile(input.transcript_path);
  const skills = yield* listedSkills(cwd, view);
  const shown = yield* readShown(session);
  const keyedSkills = yield* keyed(skills);
  return {
    cwd,
    session,
    view,
    skills,
    keyed: keyedSkills,
    shown,
  } satisfies SessionState;
});

const indexMissing = Effect.fn(function* indexMissing(state: SessionState) {
  const vectors = yield* readVectors();
  if (Arr.isReadonlyArrayNonEmpty(missing(state.keyed, vectors))) {
    yield* leaveRunning(INDEXER, [state.cwd]);
  }
});

const suggested = Effect.fn(function* suggested(input: RelatedInput, query: Query) {
  const state = yield* sessionOf(input);
  yield* indexMissing(state);
  const skip = (skill: Listed): boolean =>
    state.shown.has(skill.listed) ||
    state.view.used.has(skill.listed) ||
    state.view.used.has(skill.name);
  const hits = yield* hitsFor({
    skills: state.skills,
    keyed: state.keyed,
    query,
    skip,
  });
  if (Arr.isReadonlyArrayEmpty(hits)) {
    return Option.none<string>();
  }
  const names = pipe(
    hits,
    Arr.map((hit) => hit.item.listed),
  );
  yield* recordShown(state.session, new Set([...state.shown, ...names]));
  return Option.some(contextOf(hits, state.view.described));
});

/** @hime5 cogload.related-skills.related-skills.on */
const ON = {
  SessionStart: {},
  UserPromptSubmit: {},
} as const;

type Input = Parameters<ReturnType<typeof defineHook<typeof ON>>["run"]>[0];

const decodeRelated = Schema.decodeUnknownEffect(RelatedInputSchema);

const answer = Effect.fn(function* answer(hook: Input) {
  const input = yield* decodeRelated(hook);
  if (hook.hook_event_name === "SessionStart") {
    yield* leaveRunning(INDEXER, [orDefault(input.cwd, process.cwd())]);
    return {};
  }
  const context = yield* Option.match(queryOf(input), {
    onNone: () => Effect.succeed(Option.none<string>()),
    onSome: (query) => suggested(input, query),
  });
  return Option.match(context, {
    onNone: () => ({}),
    onSome: (text) => addContext(hook.hook_event_name, text),
  });
});

/**
 * @hime5 cogload.related-skills.related-skills.related-skills-hook
 * @internal
 */
export const relatedSkillsHook = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/related-skills.js"],
  on: ON,
  run: (input) =>
    answer(input).pipe(
      Effect.tapError(Effect.logDebug),
      Effect.orElseSucceed(() => ({})),
    ),
});

if (import.meta.main) {
  runHookWithServices(relatedSkillsHook, {
    serviceName: "cogload",
    services: Layer.mergeAll(Digest.layerWebCrypto, relatedStore),
  });
}
