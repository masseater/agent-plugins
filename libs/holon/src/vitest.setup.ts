import { makeD1 } from "@r_masseater/kelvorin";
import { Array as Arr, Effect, Layer, MutableRef } from "effect";

import type { WakeNotice } from "#/contract/index.ts";
import { databaseOf } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";
import { Waker } from "#/wake/index.server.ts";

type Notice = typeof WakeNotice.Type;

/** @hime5 holon.vitest-setup.test-d1 */
const testD1 = makeD1({
  migrations: new URL("../drizzle/", import.meta.url).href,
  tables: ["outputs", "entries", "attempts", "requests", "member_roles", "roles", "members"],
});

/** @hime5 holon.vitest-setup.notices */
const notices = MutableRef.make<readonly Notice[]>([]);

/** @hime5 holon.vitest-setup.recording-waker */
const recordingWaker = Layer.succeed(Waker, {
  wake: (notice) =>
    Effect.sync(() => {
      MutableRef.update(notices, Arr.append(notice));
    }),
});

/** @hime5 holon.vitest-setup.layer */
const layer: Layer.Layer<Database | Waker> = Layer.unwrap(
  testD1.database.pipe(
    Effect.map((database) => Layer.mergeAll(databaseOf(database), recordingWaker)),
  ),
);

/** @hime5 holon.vitest-setup.environment */
const environment = {
  layer,
  notices: Effect.sync(() => MutableRef.getAndSet(notices, [])),
  reset: testD1.resetDatabase.pipe(
    Effect.andThen(
      Effect.sync(() => {
        MutableRef.set(notices, []);
      }),
    ),
  ),
} as const;

declare global {
  var holonTest: typeof environment;
}

globalThis.holonTest = environment;
