import { expect, layer } from "@effect/vitest";
import type { Client } from "@modelcontextprotocol/client";
import { Effect, Schema } from "effect";

import { PAGE, called, connected, fetched, textOf } from "./served.ts";
import { OWNER_EMAIL, gated, signedIn } from "./signed-in.ts";

/** @hime5 artifact-host.http.sign-in-test.unauthorized */
const UNAUTHORIZED = 401;

/** @hime5 artifact-host.http.sign-in-test.listening */
const Listening = Schema.fromJsonString(
  Schema.Struct({ listening: Schema.Struct({ key: Schema.String }) }),
);

/** @hime5 artifact-host.http.sign-in-test.agent */
const agent = signedIn(OWNER_EMAIL, "agents").pipe(
  Effect.flatMap((headers) => connected(headers, "/mcp")),
);

const statusFor = (
  headers: Readonly<Record<string, string>>,
  path: string,
): Effect.Effect<number, never, Effect.Services<ReturnType<typeof fetched>>> =>
  fetched(path, { method: "POST", headers, body: "{}" }).pipe(Effect.map(({ status }) => status));

const listeningTo = Effect.fn(function* listeningTo(client: Client, slug: string) {
  const given = { consumerId: "one", slugs: [slug] };
  const { listening } = yield* called(client, "artifact_listen", given).pipe(
    Effect.flatMap(Schema.decodeEffect(Listening)),
  );
  return { authorization: `Bearer ${listening.key}` };
});

layer(gated)("an agent that an owner signed in", (it) => {
  it.effect("publishes without a key, and cannot share", () =>
    Effect.gen(function* publishes() {
      const client = yield* agent;
      const put = yield* called(client, "artifact_put", { slug: "signed", content: PAGE });
      const policy = { slug: "signed", visibility: "unlisted" };
      const shared = yield* called(client, "artifact_set_policy", policy);

      expect(put).toContain("/a/signed");
      expect(shared).toContain("Only the owner can");
    }),
  );

  it.effect("is refused when somebody else signed in, or on the viewer's sign-in", () =>
    Effect.gen(function* refuses() {
      const stranger = yield* signedIn("reader@example.com", "agents");
      const viewer = yield* signedIn(OWNER_EMAIL, "people");
      const strangerStatus = yield* statusFor(stranger, "/mcp");
      const viewerStatus = yield* statusFor(viewer, "/mcp");

      expect([strangerStatus, viewerStatus]).toStrictEqual([UNAUTHORIZED, UNAUTHORIZED]);
    }),
  );

  it.effect("gets a key that reads its own inbox and nothing else", () =>
    Effect.gen(function* listens() {
      const client = yield* agent;
      yield* called(client, "artifact_put", { slug: "heard", content: PAGE });
      const headers = yield* listeningTo(client, "heard");
      yield* called(client, "artifact_comment", { slug: "heard", body: "Why 14%?" });
      const asked = { method: "POST", headers, body: '{"consumerId":"two"}' };
      const polled = yield* fetched("/api/inbox/poll", asked).pipe(Effect.flatMap(textOf));
      const elsewhere = yield* statusFor(headers, "/api/mcp");

      expect(polled).toContain("Why 14%?");
      expect(elsewhere).toBe(UNAUTHORIZED);
    }),
  );
});
