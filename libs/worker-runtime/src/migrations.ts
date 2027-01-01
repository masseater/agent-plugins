import { Array as Arr, Effect, FileSystem, Path, Record as Rec, String as Str, pipe } from "effect";

/** @hime5 worker-runtime.migrations.breakpoint */
const BREAKPOINT = "--> statement-breakpoint";

/** @hime5 worker-runtime.migrations.migrator */
export const MIGRATOR = `export default {
  async fetch(request, env) {
    for (const [binding, statements] of Object.entries(await request.json())) {
      const database = env[binding];
      await database.batch(statements.map((sql) => database.prepare(sql)));
    }
    return new Response(null, { status: 204 });
  },
};`;

const statementsIn = Effect.fn(function* statementsIn(folder: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const names = yield* fs.readDirectory(folder, { recursive: true });
  const files = pipe(names, Arr.filter(Str.endsWith(".sql")), Arr.sortBy(Str.Order));
  const scripts = yield* Effect.forEach(
    files,
    (file) => fs.readFileString(path.join(folder, file)),
    { concurrency: 1 },
  );
  return pipe(
    scripts,
    Arr.flatMap(Str.split(BREAKPOINT)),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
  );
});

/** @stability experimental */
export const migrationsOf = Effect.fn(function* migrationsOf(
  databases: Readonly<Record<string, string>>,
) {
  return yield* Effect.all(pipe(databases, Rec.map(statementsIn)), { concurrency: 1 });
});
