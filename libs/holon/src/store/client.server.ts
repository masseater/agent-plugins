import type { D1Database } from "@cloudflare/workers-types";
import { drizzleD1Layer } from "@r_masseater/tarnivel";
import type { EffectDrizzleQueryError } from "drizzle-orm/effect-core";
import { Clock, Context, Effect } from "effect";
import type { Layer } from "effect";

type Store = Context.Service.Shape<Parameters<typeof drizzleD1Layer<never>>[0]>;

export type Statement = Parameters<Store["atomically"]>[0][0];

export class Database extends Context.Service<Database, Store>()(
  "@r_masseater/holon/store/client.server/Database",
) {}

export const databaseOf = (binding: D1Database): Layer.Layer<Database> =>
  drizzleD1Layer(Database, binding, {});

export const query = Effect.fn(function* query<Row>(
  run: (db: Store["db"]) => Effect.Effect<Row, EffectDrizzleQueryError>,
) {
  const { db } = yield* Database;
  return yield* run(db).pipe(Effect.orDie);
});

/** @hime5 holon.store.client.now */
export const now: Effect.Effect<number> = Clock.currentTimeMillis;
