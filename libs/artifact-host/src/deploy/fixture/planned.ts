import { Stack } from "alchemy";
import { Stage } from "alchemy/Stage";
import { inMemoryState } from "alchemy/State";
import { Effect, Layer, Record as Rec, Redacted, Schema, pipe } from "effect";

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
  env: Schema.Struct({ APP_URL: Schema.String, OWNER_EMAILS: Schema.String }),
});

/** @hime5 artifact-host.deploy.fixture.planned.database */
const Database = Schema.Struct({ migrations: Schema.String });

/** @hime5 artifact-host.deploy.fixture.planned.application */
const Application = Schema.Struct({
  domain: Schema.String,
  destinations: Schema.Array(Schema.Struct({ uri: Schema.String })),
});

/** @hime5 artifact-host.deploy.fixture.planned.declared */
const Declared = Schema.Struct({
  ArtifactHost: Worker,
  ArtifactHostData: Database,
  ArtifactHostViewerState: Database,
  ArtifactHostSignIn: Application,
});

/** @hime5 artifact-host.deploy.fixture.planned.plan */
export const plan = Stack(
  APP_NAME,
  { providers: Layer.empty, state: inMemoryState() },
  Effect.gen(function* stack() {
    yield* artifactHost({
      name: `${PREFIX}host`,
      domain: "pages.example.com",
      owners: ["owner@example.com", "second@example.com"],
      signIn: { teamDomain: "team.example.com" },
      ownerToken: Redacted.make(TOKEN),
      contentDomain: { name: "content.example.net", zoneId: "zone" },
    });
    const { resources } = yield* Stack;
    yield* requireAppPrefix;
    return pipe(
      resources,
      Rec.map(({ Props }): unknown => Props),
    );
  }),
).pipe(
  Effect.provideService(Stage, "test"),
  Effect.scoped,
  Effect.flatMap(({ output }) => Schema.decodeUnknownEffect(Declared)(output)),
);
