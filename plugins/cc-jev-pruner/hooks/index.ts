import {
  Array as Arr,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-index.place */
type Place = "ci" | "cloud" | "local";

/** @hime5 cc-jev-pruner.hooks-index.origin */
interface Origin {
  readonly project: string;
  readonly hook: string;
  readonly sessionId: string;
}

/** @hime5 cc-jev-pruner.hooks-index.jev-backend */
export interface JevBackend {
  readonly apiKey: string;
  readonly baseURL: string;
  readonly model: string;
  readonly extra: Readonly<Record<string, unknown>>;
  readonly headers: Readonly<Record<string, string>>;
  readonly textState: boolean;
}

/** @hime5 cc-jev-pruner.hooks-index.backend-env */
export interface BackendEnv {
  readonly OPENROUTER_API_KEY: string;
  readonly OPENROUTER_MODEL: string;
  readonly CC_JEV_TEACHER_ALLOW_TRAINING: string;
  readonly GITHUB_ACTIONS: string;
  readonly CLAUDE_CODE_REMOTE: string;
}

/** @hime5 cc-jev-pruner.hooks-index.system-one-request */
export interface SystemOneRequest {
  readonly url: string;
  readonly method: "POST";
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
}

/** @hime5 cc-jev-pruner.hooks-index.attribution-headers */
const ATTRIBUTION_HEADERS = {
  "HTTP-Referer": "https://github.com/masseater/cc-jev-teacher",
  "X-OpenRouter-Title": "cc-jev-teacher",
};
/** @hime5 cc-jev-pruner.hooks-index.default-openrouter-model */
const DEFAULT_OPENROUTER_MODEL = "respan/span-01-lite";
/** @hime5 cc-jev-pruner.hooks-index.text-state-prefix */
const TEXT_STATE_PREFIX = "respan/";
export const ENV_NAMES: readonly (keyof BackendEnv)[] = [
  "OPENROUTER_API_KEY",
  "OPENROUTER_MODEL",
  "CC_JEV_TEACHER_ALLOW_TRAINING",
  "GITHUB_ACTIONS",
  "CLAUDE_CODE_REMOTE",
];
const encodeJson = Schema.encodeOption(Schema.fromJsonString(Schema.Unknown));

const decodeJson = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Unknown));

export const jsonText = (value: unknown): string => Option.getOrElse(encodeJson(value), () => "");

export const jsonParsed = (text: string): Option.Option<unknown> => decodeJson(text);

const placeOf = (env: Pick<BackendEnv, "GITHUB_ACTIONS" | "CLAUDE_CODE_REMOTE">): Place => {
  if (env.GITHUB_ACTIONS === "true") {
    return "ci";
  }
  if (env.CLAUDE_CODE_REMOTE === "true") {
    return "cloud";
  }
  return "local";
};

const dataCollection = (allowTraining: boolean): string => {
  if (allowTraining) {
    return "allow";
  }
  return "deny";
};

const firstOf = (values: readonly string[]): string =>
  Option.getOrElse(Arr.findFirst(values, Str.isNonEmpty), () => "");

const optionText = (options: Readonly<Record<string, unknown>>, key: string): string =>
  pipe(
    Rec.get(options, key),
    Option.filter((value) => Predicate.isString(value)),
    Option.getOrElse(() => ""),
  );

export const backendFrom = (
  options: Readonly<Record<string, unknown>>,
  env: BackendEnv,
  origin: Origin,
): JevBackend => {
  const model = firstOf([
    optionText(options, "openrouter_model"),
    env.OPENROUTER_MODEL,
    DEFAULT_OPENROUTER_MODEL,
  ]);
  const session = pipe(
    Option.liftPredicate(origin.sessionId, Str.isNonEmpty),
    Option.match({ onNone: () => ({}), onSome: (id) => ({ session_id: id }) }),
  );
  return {
    apiKey: firstOf([optionText(options, "openrouter_api_key"), env.OPENROUTER_API_KEY]),
    baseURL: "https://openrouter.ai/api",
    model,
    extra: {
      provider: { data_collection: dataCollection(env.CC_JEV_TEACHER_ALLOW_TRAINING === "1") },
      user: `${placeOf(env)}:${origin.project}:${origin.hook}`,
      ...session,
    },
    headers: ATTRIBUTION_HEADERS,
    textState: Str.startsWith(TEXT_STATE_PREFIX)(model),
  };
};

const sectionOf = ([key, value]: readonly [string, unknown]): string => {
  const text = pipe(
    Option.liftPredicate(value, Predicate.isString),
    Option.getOrElse(() => jsonText(value)),
  );
  return `## ${key}\n${text}`;
};

export const backendStateOf = (backend: JevBackend, state: object): object | string => {
  if (!backend.textState) {
    return state;
  }
  return pipe(
    Rec.toEntries({ ...state }),
    Arr.map((value) => sectionOf(value)),
    Arr.join("\n\n"),
  );
};

export const systemOneRequest = (
  backend: JevBackend,
  state: object,
  questions: unknown,
): SystemOneRequest => ({
  url: `${backend.baseURL}/v1/systemone`,
  method: "POST",
  headers: {
    ...backend.headers,
    authorization: `Bearer ${backend.apiKey}`,
    "content-type": "application/json",
  },
  body: jsonText({
    ...backend.extra,
    model: backend.model,
    state: backendStateOf(backend, state),
    questions,
  }),
});

export const envFrom = (read: (name: keyof BackendEnv) => string): BackendEnv => ({
  OPENROUTER_API_KEY: read("OPENROUTER_API_KEY"),
  OPENROUTER_MODEL: read("OPENROUTER_MODEL"),
  CC_JEV_TEACHER_ALLOW_TRAINING: read("CC_JEV_TEACHER_ALLOW_TRAINING"),
  GITHUB_ACTIONS: read("GITHUB_ACTIONS"),
  CLAUDE_CODE_REMOTE: read("CLAUDE_CODE_REMOTE"),
});

export const onlyIf = <Value>(condition: boolean, value: Value): readonly Value[] => {
  if (condition) {
    return [value];
  }
  return [];
};

export const choose = <Value>(condition: boolean, whenTrue: Value, whenFalse: Value): Value => {
  if (condition) {
    return whenTrue;
  }
  return whenFalse;
};

export const foldLeft = <Item, State>(
  items: readonly Item[],
  initial: State,
  step: (state: State, item: Item) => State,
): State =>
  pipe(
    items,
    Arr.scan(initial, (state: State, item: Item) => step(state, item)),
    Arr.last,
    Option.getOrElse(() => initial),
  );
