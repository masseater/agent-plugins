import {
  Option,
  Schema,
  Array as Arr,
  Predicate,
  Record as Rec,
  String as Str,
  pipe,
} from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks.request.json */
const Json = Schema.fromJsonString(Schema.Unknown);
const encodeJson = Schema.encodeOption(Json);

export const jsonText = (value: unknown): string => Option.getOrElse(encodeJson(value), () => "");

export const jsonParsed = Schema.decodeUnknownOption(Json);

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
  readonly url: string;
  readonly token: string;
  readonly model: string;
  readonly headers: Readonly<Record<string, string>>;
}

/** @hime5 cc-jev-pruner.hooks-index.backend-env */
export interface BackendEnv {
  readonly CLOUDFLARE_ACCOUNT_ID: string;
  readonly CF_PERSONAL_ACCOUNT_ID: string;
  readonly CLOUDFLARE_API_TOKEN: string;
  readonly CF_PERSONAL_API_TOKEN: string;
  readonly CLOUDFLARE_AI_GATEWAY: string;
  readonly GITHUB_ACTIONS: string;
  readonly CLAUDE_CODE_REMOTE: string;
}

export const ENV_NAMES: readonly (keyof BackendEnv)[] = [
  "CLOUDFLARE_ACCOUNT_ID",
  "CF_PERSONAL_ACCOUNT_ID",
  "CLOUDFLARE_API_TOKEN",
  "CF_PERSONAL_API_TOKEN",
  "CLOUDFLARE_AI_GATEWAY",
  "GITHUB_ACTIONS",
  "CLAUDE_CODE_REMOTE",
];

/** @hime5 cc-jev-pruner.hooks-index.system-one-request */
export interface SystemOneRequest {
  readonly url: string;
  readonly method: "POST";
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
}

/** @hime5 cc-jev-pruner.hooks-index.model */
const MODEL = "clef-flash";
/** @hime5 cc-jev-pruner.hooks-index.default-gateway */
export const DEFAULT_GATEWAY = "default";
/** @hime5 cc-jev-pruner.hooks-index.max-questions */
const MAX_QUESTIONS = 64;
/** @hime5 cc-jev-pruner.hooks.missing-credentials */
export const MISSING_CREDENTIALS =
  "The Cloudflare account ID or API token is missing. Set the plugin's cloudflare_account_id and cloudflare_api_token options, or CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.";

const placeOf = (env: Pick<BackendEnv, "GITHUB_ACTIONS" | "CLAUDE_CODE_REMOTE">): Place => {
  if (env.GITHUB_ACTIONS === "true") {
    return "ci";
  }
  if (env.CLAUDE_CODE_REMOTE === "true") {
    return "cloud";
  }
  return "local";
};

const firstOf = (values: readonly string[]): Option.Option<string> =>
  Arr.findFirst(values, Str.isNonEmpty);

/** @hime5 cc-jev-pruner.hooks-index.backend-options */
export type BackendOptions = Readonly<
  Partial<
    Record<"cloudflare_account_id" | "cloudflare_api_token" | "cloudflare_ai_gateway", unknown>
  >
>;

const optionText = (options: BackendOptions, key: keyof BackendOptions): string =>
  pipe(
    Option.fromNullishOr(options[key]),
    Option.filter((value) => Predicate.isString(value)),
    Option.getOrElse(() => ""),
  );

const metadataOf = (env: BackendEnv, origin: Origin): string => {
  const session = pipe(
    Option.liftPredicate(origin.sessionId, Str.isNonEmpty),
    Option.match({ onNone: () => ({}), onSome: (id) => ({ session: id }) }),
  );
  return jsonText({
    tool: "cc-jev-pruner",
    hook: origin.hook,
    project: origin.project,
    place: placeOf(env),
    ...session,
  });
};

export const backendFrom = (
  options: BackendOptions,
  env: BackendEnv,
  origin: Origin,
): Option.Option<JevBackend> => {
  const account = firstOf([
    optionText(options, "cloudflare_account_id"),
    env.CLOUDFLARE_ACCOUNT_ID,
    env.CF_PERSONAL_ACCOUNT_ID,
  ]);
  const token = firstOf([
    optionText(options, "cloudflare_api_token"),
    env.CLOUDFLARE_API_TOKEN,
    env.CF_PERSONAL_API_TOKEN,
  ]);
  const gateway = Option.getOrElse(
    firstOf([optionText(options, "cloudflare_ai_gateway"), env.CLOUDFLARE_AI_GATEWAY]),
    () => DEFAULT_GATEWAY,
  );
  return pipe(
    Option.all({ account, token }),
    Option.map((found): JevBackend => ({
      url: `https://api.cloudflare.com/client/v4/accounts/${found.account}/ai/run/@cf/cloudflare/${MODEL}`,
      token: found.token,
      model: MODEL,
      headers: { "cf-aig-gateway-id": gateway, "cf-aig-metadata": metadataOf(env, origin) },
    })),
  );
};

export const questionParts = <Question>(
  questions: Readonly<Record<string, Question>>,
): readonly Readonly<Record<string, Question>>[] =>
  pipe(
    Rec.toEntries(questions),
    Arr.chunksOf(MAX_QUESTIONS),
    Arr.map((part) => Rec.fromEntries(part)),
  );

export const systemOneRequest = (
  backend: JevBackend,
  state: object,
  questions: unknown,
): SystemOneRequest => ({
  url: backend.url,
  method: "POST",
  headers: {
    ...backend.headers,
    authorization: `Bearer ${backend.token}`,
    "content-type": "application/json",
  },
  body: jsonText({ model: backend.model, state, questions }),
});

export const envFrom = (read: (name: keyof BackendEnv) => string): BackendEnv => ({
  CLOUDFLARE_ACCOUNT_ID: read("CLOUDFLARE_ACCOUNT_ID"),
  CF_PERSONAL_ACCOUNT_ID: read("CF_PERSONAL_ACCOUNT_ID"),
  CLOUDFLARE_API_TOKEN: read("CLOUDFLARE_API_TOKEN"),
  CF_PERSONAL_API_TOKEN: read("CF_PERSONAL_API_TOKEN"),
  CLOUDFLARE_AI_GATEWAY: read("CLOUDFLARE_AI_GATEWAY"),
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
