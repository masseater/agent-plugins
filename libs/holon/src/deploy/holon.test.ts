import { layer as fileSystem } from "@effect/platform-node/NodeFileSystem";
import { Array as Arr, Effect, FileSystem, pipe } from "effect";
import { describe, expect, test } from "vite-plus/test";

import { holonMigrations } from "./files.ts";
import { DATABASE_SOLUTIONS, migrationsOf, plan } from "./fixture/index.ts";

test("serves on the given domain only and carries the migrations it names", () =>
  Effect.gen(function* declared() {
    const { Holon, HolonData } = yield* plan;
    const fs = yield* FileSystem.FileSystem;
    const migrations = yield* fs.readDirectory(HolonData.migrations);

    expect(Holon).toMatchObject({
      domain: "holon.example.com",
      workersDev: false,
      env: { ACCESS_AUDIENCE: "audience", WAKE_URL: "https://wake.example.com/holon" },
    });
    expect(HolonData.name).toBe("relay-holon-data");
    expect(pipe(migrations, Arr.join(" "))).toContain("_init");
  }).pipe(Effect.provide(fileSystem), Effect.runPromise));

describe("skill task: deploy-holon", () => {
  test("applies the migrations of the package to the database it is given", () =>
    Effect.gen(function* applies() {
      const correct = yield* migrationsOf(DATABASE_SOLUTIONS.correct);
      const mistaken = yield* migrationsOf(DATABASE_SOLUTIONS.withoutTables);

      expect(correct).toStrictEqual([holonMigrations()]);
      expect(mistaken).toStrictEqual([]);
    }).pipe(Effect.runPromise));
});
