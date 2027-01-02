import { Database } from "@alchemy.run/cloudflare/D1";
import type { DatabaseProps } from "@alchemy.run/cloudflare/D1";
import { Stack } from "alchemy";
import { Stage } from "alchemy/Stage";
import { inMemoryState } from "alchemy/State";
import { Array as Arr, Effect, Layer, Record as Rec, Redacted, Schema, pipe } from "effect";

import { holonMigrations } from "#/deploy/files.ts";
import { holon } from "#/deploy/holon.ts";

import { APP_NAME, PREFIX, requireAppPrefix } from "./app-name.ts";

/** @hime5 holon.deploy.test.planned.sign-in */
export const SIGN_IN = { teamDomain: "team.example.com", audience: "audience" };

/** @hime5 holon.deploy.test.planned.wake */
export const WAKE = {
  url: "https://wake.example.com/holon",
  secret: `whsec_${btoa("wake secret for tests")}`,
};

/** @hime5 holon.deploy.test.planned.worker */
export const Worker = Schema.Struct({
  main: Schema.String,
  compatibility: Schema.Struct({ date: Schema.String, flags: Schema.Array(Schema.String) }),
  domain: Schema.String,
  workersDev: Schema.Boolean,
  env: Schema.Struct({
    ACCESS_TEAM_DOMAIN: Schema.String,
    ACCESS_AUDIENCE: Schema.String,
    WAKE_URL: Schema.optionalKey(Schema.String),
  }),
});

/** @hime5 holon.deploy.test.planned.database-worker */
const DatabaseWorker = Schema.Struct({ name: Schema.String, migrations: Schema.String });

/** @hime5 holon.deploy.test.planned.declared */
const Declared = Schema.Struct({ Holon: Worker, HolonData: DatabaseWorker });

/** @hime5 holon.deploy.test.planned.migrated */
const Migrated = Schema.Struct({ migrations: Schema.String });

const planOf = Effect.fn(function* planOf(declare: ReturnType<typeof holon>) {
  const settings = { providers: Layer.empty, state: inMemoryState() };
  const stack = Stack(
    APP_NAME,
    settings,
    Effect.gen(function* stack() {
      yield* declare;
      const { resources } = yield* Stack;
      yield* requireAppPrefix;
      return resources;
    }),
  );
  const { output } = yield* stack.pipe(Effect.provideService(Stage, "test"), Effect.scoped);
  return pipe(
    output,
    Rec.map(({ Props }): unknown => Props),
  );
});

/** @hime5 holon.deploy.test.planned.props */
const PROPS = { name: `${PREFIX}holon`, domain: "holon.example.com", signIn: SIGN_IN };

/** @hime5 holon.deploy.test.planned.plan */
export const plan = planOf(
  holon({ ...PROPS, wake: { ...WAKE, secret: Redacted.make(WAKE.secret) } }),
).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Declared)));

/** @hime5 holon.deploy.test.planned.requests */
const REQUESTS = { name: `${PREFIX}requests` };

const withDatabase = Effect.fn(function* withDatabase(props: DatabaseProps) {
  const database = yield* Database("Requests", props);
  return yield* holon({ ...PROPS, database });
});

/** @hime5 holon.deploy.test.planned.database-solutions */
export const DATABASE_SOLUTIONS = {
  correct: withDatabase({ ...REQUESTS, migrations: holonMigrations() }),
  withoutTables: withDatabase(REQUESTS),
};

export const migrationsOf = Effect.fn(function* migrationsOf(solution: ReturnType<typeof holon>) {
  const output = yield* planOf(solution);
  return pipe(
    Rec.values(output),
    Arr.filter(Schema.is(Migrated)),
    Arr.map(({ migrations }) => migrations),
  );
});
