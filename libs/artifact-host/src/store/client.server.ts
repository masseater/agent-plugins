import type { D1Database } from "@cloudflare/workers-types";
import { drizzleD1Layer } from "@r_masseater/tarnivel";
import type { EffectDrizzleQueryError } from "drizzle-orm/effect-core";
import { Context, DateTime, Effect } from "effect";
import type { Array as Arr, Layer } from "effect";

type D1Drizzle = Context.Service.Shape<Parameters<typeof drizzleD1Layer<never>>[0]>;

export type Statement = Parameters<D1Drizzle["atomically"]>[0][0];

export class Database extends Context.Service<Database, D1Drizzle>()(
  "@r_masseater/artifact-host/store/client.server/Database",
) {}

export const databaseOf = (binding: D1Database): Layer.Layer<Database> =>
  drizzleD1Layer(Database, binding, {});

export const query = <Row>(
  run: (db: D1Drizzle["db"]) => Effect.Effect<Row, EffectDrizzleQueryError>,
): Effect.Effect<Row, never, Database> =>
  Database.pipe(
    Effect.flatMap(({ db }) => run(db)),
    Effect.orDie,
  );

export const atomically = (
  writes: (db: D1Drizzle["db"]) => Arr.NonEmptyReadonlyArray<Statement>,
): Effect.Effect<Arr.NonEmptyReadonlyArray<readonly object[]>, EffectDrizzleQueryError, Database> =>
  Database.pipe(Effect.flatMap((database) => database.atomically(writes(database.db))));

/** @hime5 artifact-host.store.client.now-iso */
export const nowIso: Effect.Effect<string> = DateTime.now.pipe(Effect.map(DateTime.formatIso));
