import { Array as Arr, Config, Effect, Option, Record as Rec, String as Str, pipe } from "effect";

/** @hime5 cc-jev-teacher.hooks-lib-backend.attribution-headers */
const ATTRIBUTION_HEADERS = {
  "HTTP-Referer": "https://github.com/masseater/cc-jev-teacher",
  "X-OpenRouter-Title": "cc-jev-teacher",
};

/** @hime5 cc-jev-teacher.hooks-lib-backend.default-model */
const DEFAULT_MODEL = "respan/span-01-lite";

/** @hime5 cc-jev-teacher.hooks-lib-backend.text-state-prefix */
const TEXT_STATE_PREFIX = "respan/";

/** @hime5 cc-jev-teacher.hooks-lib-backend.origin */
interface Origin {
  readonly project: string;
  readonly hook: string;
  readonly sessionId: string;
}

/** @hime5 cc-jev-teacher.hooks-lib-backend.jev-state */
export type JevState = Readonly<Record<string, string>>;

/** @hime5 cc-jev-teacher.hooks-lib-backend.jev-backend */
export interface JevBackend {
  readonly apiKey: string;
  readonly baseURL: string;
  readonly model: string;
  readonly extra: Readonly<Record<string, unknown>>;
  readonly headers: Readonly<Record<string, string>>;
  readonly textState: boolean;
}

const text = (name: string): Config.Config<string> =>
  Config.String(name).pipe(Config.withDefault(""));

const isOne = (name: string, on: string): Config.Config<boolean> =>
  text(name).pipe(Config.map((value) => value === on));

const firstOf = (values: readonly string[]): string =>
  Option.getOrElse(Arr.findFirst(values, Str.isNonEmpty), () => "");

/** @hime5 cc-jev-teacher.hooks-lib-backend.place */
const place = Config.all([
  isOne("GITHUB_ACTIONS", "true"),
  isOne("CLAUDE_CODE_REMOTE", "true"),
]).pipe(
  Config.map(([inActions, inCloud]) => {
    if (inActions) {
      return "ci";
    }
    if (inCloud) {
      return "cloud";
    }
    return "local";
  }),
);

/** @hime5 cc-jev-teacher.hooks-lib-backend.data-collection */
const dataCollection = isOne("CC_JEV_TEACHER_ALLOW_TRAINING", "1").pipe(
  Config.map((isAllowed) => {
    if (isAllowed) {
      return "allow";
    }
    return "deny";
  }),
);

const sessionOf = (sessionId: string): Readonly<{ session_id?: string }> => {
  if (Str.isEmpty(sessionId)) {
    return {};
  }
  return { session_id: sessionId };
};

/** @internal */
export const configBackend = Effect.fn(function* configBackend(origin: Origin) {
  const keys = yield* Config.all([
    text("CLAUDE_PLUGIN_OPTION_OPENROUTER_API_KEY"),
    text("OPENROUTER_API_KEY"),
  ]);
  const models = yield* Config.all([
    text("CLAUDE_PLUGIN_OPTION_OPENROUTER_MODEL"),
    text("OPENROUTER_MODEL"),
  ]);
  const model = firstOf([...models, DEFAULT_MODEL]);
  return {
    apiKey: firstOf(keys),
    baseURL: "https://openrouter.ai/api",
    model,
    extra: {
      provider: { data_collection: yield* dataCollection },
      user: `${yield* place}:${origin.project}:${origin.hook}`,
      ...sessionOf(origin.sessionId),
    },
    headers: ATTRIBUTION_HEADERS,
    textState: Str.startsWith(TEXT_STATE_PREFIX)(model),
  } satisfies JevBackend;
});

const sectionOf = ([key, value]: readonly [string, string]): string => `## ${key}\n${value}`;

export const stateFor = (backend: JevBackend, state: JevState): JevState | string => {
  if (!backend.textState) {
    return state;
  }
  return pipe(Rec.toEntries(state), Arr.map(sectionOf), Arr.join("\n\n"));
};
