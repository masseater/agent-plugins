import { makeD1 } from "@r_masseater/kelvorin";
import { Array as Arr, Effect, Layer, MutableRef } from "effect";

import { ROLE_KIND } from "./contract/index.ts";
import type { WakeNotice } from "./contract/index.ts";
import { saveMember, saveRole, sendRequest, takeRequest } from "./requests/index.server.ts";
import { databaseOf } from "./store/index.server.ts";
import type { Database } from "./store/index.server.ts";
import { Waker } from "./wake/index.server.ts";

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

/** @hime5 holon.vitest-setup.reset */
const reset = testD1.resetDatabase.pipe(
  Effect.andThen(
    Effect.sync(() => {
      MutableRef.set(notices, []);
    }),
  ),
);

/** @hime5 holon.vitest-setup.source */
const SOURCE = { verifiedSender: "owner@example.com", client: "client/1" };

/** @hime5 holon.vitest-setup.initial-attempt */
const INITIAL_ATTEMPT = 1;

/** @hime5 holon.vitest-setup.prepared */
const prepared = Effect.gen(function* prepare() {
  yield* reset;
  yield* saveRole({ name: "director", kind: ROLE_KIND.director, takes: "Asks" });
  yield* saveRole({ name: "triage", kind: ROLE_KIND.worker, takes: "Anything", isDefault: true });
  yield* saveRole({ name: "code", kind: ROLE_KIND.worker, takes: "Code" });
  yield* saveRole({ name: "music", kind: ROLE_KIND.worker, takes: "Music" });
  yield* saveMember({ name: "boss", roles: ["director"] });
  yield* saveMember({ name: "one", roles: ["triage", "code"] });
  yield* saveMember({ name: "two", roles: ["triage"] });
});

const send = (
  extra: Partial<Parameters<typeof sendRequest>[0]> = {},
): ReturnType<typeof sendRequest> => sendRequest({ as: "boss", text: "Do it", ...extra }, SOURCE);

/** @hime5 holon.vitest-setup.taken */
const taken = Effect.gen(function* takeOne() {
  yield* prepared;
  const { id } = yield* send();
  yield* takeRequest({ as: "one", id });
  return { as: "one", id, attempt: INITIAL_ATTEMPT, state: "working" } as const;
});

/** @hime5 holon.vitest-setup.environment */
const environment = {
  layer,
  notices: Effect.sync(() => MutableRef.getAndSet(notices, [])),
  reset,
  prepared,
  send,
  taken,
} as const;

declare global {
  var holonTest: typeof environment;
}

globalThis.holonTest = environment;
