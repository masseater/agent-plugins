import { Array as Arr, Config, Effect, Option, Schema, String as Str, pipe } from "effect";

/** @hime5 cc-jev-teacher.hooks-lib-backend.model */
const MODEL = "clef-flash";

/** @hime5 cc-jev-teacher.hooks-lib-backend.default-gateway */
const DEFAULT_GATEWAY = "default";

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
  readonly url: string;
  readonly token: string;
  readonly model: string;
  readonly headers: Readonly<Record<string, string>>;
}

const encodeMetadata = Schema.encodeEffect(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.String)),
);

const filled = (name: string): Config.Config<Option.Option<string>> =>
  Config.String(name).pipe(
    Config.withDefault(""),
    Config.map((value) => Option.liftPredicate(Str.trim(value), Str.isNonEmpty)),
  );

const firstOf = (names: readonly string[]): Config.Config<Option.Option<string>> =>
  Config.all(pipe(names, Arr.map(filled))).pipe(Config.map(Option.firstSomeOf));

const isOn = (name: string): Config.Config<boolean> =>
  filled(name).pipe(Config.map((value) => Option.contains(value, "true")));

/** @hime5 cc-jev-teacher.hooks-lib-backend.place */
const place = Config.all([isOn("GITHUB_ACTIONS"), isOn("CLAUDE_CODE_REMOTE")]).pipe(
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

/** @hime5 cc-jev-teacher.hooks-lib-backend.gateway */
const gateway = Config.all({
  account: firstOf([
    "CLAUDE_PLUGIN_OPTION_CLOUDFLARE_ACCOUNT_ID",
    "CLOUDFLARE_ACCOUNT_ID",
    "CF_PERSONAL_ACCOUNT_ID",
  ]),
  token: firstOf([
    "CLAUDE_PLUGIN_OPTION_CLOUDFLARE_API_TOKEN",
    "CLOUDFLARE_API_TOKEN",
    "CF_PERSONAL_API_TOKEN",
  ]),
  id: firstOf(["CLAUDE_PLUGIN_OPTION_CLOUDFLARE_AI_GATEWAY", "CLOUDFLARE_AI_GATEWAY"]).pipe(
    Config.map((id) => Option.orElseSome(id, () => DEFAULT_GATEWAY)),
  ),
}).pipe(Config.map(Option.all));

const sessionOf = (sessionId: string): Readonly<{ session?: string }> => {
  if (Str.isEmpty(sessionId)) {
    return {};
  }
  return { session: sessionId };
};

/** @internal */
export const configBackend = Effect.fn(function* configBackend(origin: Origin) {
  const found = yield* gateway;
  const metadata = yield* encodeMetadata({
    tool: "cc-jev-teacher",
    hook: origin.hook,
    project: origin.project,
    place: yield* place,
    ...sessionOf(origin.sessionId),
  }).pipe(Effect.orDie);
  return pipe(
    found,
    Option.map(({ account, token, id }): JevBackend => ({
      url: `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/cloudflare/${MODEL}`,
      token,
      model: MODEL,
      headers: { "cf-aig-gateway-id": id, "cf-aig-metadata": metadata },
    })),
  );
});
