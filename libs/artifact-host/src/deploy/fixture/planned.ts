import { Application } from "@alchemy.run/cloudflare/Access";
import { Stack } from "alchemy";
import { Stage } from "alchemy/Stage";
import { inMemoryState } from "alchemy/State";
import { Array as Arr, Effect, Layer, Record as Rec, Redacted, Schema, pipe } from "effect";

import { artifactHost } from "#/deploy/index.ts";

import { APP_NAME, PREFIX, requireAppPrefix } from "./app-name.ts";

/** @hime5 artifact-host.deploy.fixture.planned.origin */
export const ORIGIN = "https://pages.example.com";

/** @hime5 artifact-host.deploy.fixture.planned.token */
export const TOKEN = "test-owner-token";

/** @hime5 artifact-host.deploy.fixture.planned.worker */
export const Worker = Schema.Struct({
  main: Schema.String,
  compatibility: Schema.Struct({ date: Schema.String, flags: Schema.Array(Schema.String) }),
  assets: Schema.Struct({ directory: Schema.String, runWorkerFirst: Schema.Array(Schema.String) }),
  domain: Schema.String,
  routes: Schema.Array(Schema.Struct({ pattern: Schema.String })),
  env: Schema.Struct({
    APP_URL: Schema.String,
    CONTENT_DOMAIN: Schema.String,
    OWNER_EMAILS: Schema.Redacted(Schema.String),
  }),
});

/** @hime5 artifact-host.deploy.fixture.planned.database */
const Database = Schema.Struct({ migrations: Schema.String });

/** @hime5 artifact-host.deploy.fixture.planned.sign-in */
const SignIn = Schema.Struct({
  domain: Schema.String,
  destinations: Schema.Array(Schema.Struct({ uri: Schema.String })),
});

/** @hime5 artifact-host.deploy.fixture.planned.registration */
const Registration = Schema.Struct({ allowedUris: Schema.Array(Schema.String) });

/** @hime5 artifact-host.deploy.fixture.planned.agent-sign-in */
const AgentSignIn = Schema.Struct({
  domain: Schema.String,
  policies: Schema.Array(Schema.Struct({ include: Schema.Unknown })),
  oauthConfiguration: Schema.Struct({
    enabled: Schema.Boolean,
    dynamicClientRegistration: Registration,
  }),
});

/** @hime5 artifact-host.deploy.fixture.planned.covering */
const Covering = Schema.Struct({ type: Schema.Literal("self_hosted"), domain: Schema.String });

/** @hime5 artifact-host.deploy.fixture.planned.declared */
const Declared = Schema.Struct({
  ArtifactHost: Worker,
  ArtifactHostData: Database,
  ArtifactHostViewerState: Database,
  ArtifactHostSignIn: SignIn,
  ArtifactHostAgentSignIn: AgentSignIn,
});

const planOf = Effect.fn(function* planOf(declare: ReturnType<typeof artifactHost>) {
  const { output } = yield* Stack(
    APP_NAME,
    { providers: Layer.empty, state: inMemoryState() },
    Effect.gen(function* stack() {
      yield* declare;
      const { resources } = yield* Stack;
      yield* requireAppPrefix;
      return pipe(
        resources,
        Rec.map(({ Props }): unknown => Props),
      );
    }),
  ).pipe(Effect.provideService(Stage, "test"), Effect.scoped);
  return output;
});

/** @hime5 artifact-host.deploy.fixture.planned.host */
const HOST = {
  name: `${PREFIX}host`,
  domain: "pages.example.com",
  owners: ["owner@example.com", "second@example.com"],
  signIn: { teamDomain: "team.example.com" },
};

/** @hime5 artifact-host.deploy.fixture.planned.plan */
export const plan = planOf(
  artifactHost({
    ...HOST,
    ownerToken: Redacted.make(TOKEN),
    contentDomain: { name: "content.example.net", zoneId: "zone" },
  }),
).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Declared)));

/** @hime5 artifact-host.deploy.fixture.planned.sign-in-solutions */
export const SIGN_IN_SOLUTIONS = {
  correct: artifactHost(HOST),
  coversTheWholeHost: Effect.gen(function* coversTheWholeHost() {
    const { domain, signIn } = HOST;
    const { aud } = yield* Application("SignIn", {
      name: `${PREFIX}sign-in`,
      type: "self_hosted",
      domain,
    });
    return yield* artifactHost({ ...HOST, signIn: { ...signIn, audience: aud } });
  }),
};

export const coveredPages = Effect.fn(function* coveredPages(
  solution: ReturnType<typeof artifactHost>,
) {
  const output = yield* planOf(solution);
  return pipe(
    Rec.values(output),
    Arr.filter(Schema.is(Covering)),
    Arr.map(({ domain }) => domain),
  );
});
