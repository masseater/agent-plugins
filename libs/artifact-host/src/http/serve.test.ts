import { expect, layer } from "@effect/vitest";
import { Effect, Schema } from "effect";

import { putArtifact, setPolicy } from "#/artifact/index.server.ts";

import { OWNER, PAGE, called, connected, fetched, textOf } from "./fixture/index.ts";

/** @hime5 artifact-host.http.serve-test.not-found */
const NOT_FOUND = 404;

/** @hime5 artifact-host.http.serve-test.ok */
const OK = 200;

layer(artifactHost.layerOf({}))("raw pages", (it) => {
  it.effect("answers 404 to people without access and serves the owner a sandboxed page", () =>
    Effect.gen(function* rawPages() {
      yield* putArtifact({ slug: "raw", content: PAGE, data: { end: "</script>" } }, "a");
      const guest = yield* fetched("/raw/raw/latest/", {});
      const nothing = yield* fetched("/raw/nothing/latest/", {});
      const owner = yield* fetched("/raw/raw/latest/", { headers: OWNER });
      const body = yield* textOf(owner);

      expect([guest.status, nothing.status, owner.status]).toStrictEqual([
        NOT_FOUND,
        NOT_FOUND,
        OK,
      ]);
      expect(owner.headers.get("content-security-policy")).toContain("sandbox allow-scripts");
      expect(owner.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      expect(body).toContain(
        String.raw`<!doctype html><script src="https://app.example.com/bridge.js"></script><script>window.ARTIFACT_DATA={"end":"\u003c/script>"}</script><title>`,
      );
    }),
  );

  it.effect("lets anyone with the link open an unlisted page", () =>
    Effect.gen(function* unlisted() {
      yield* putArtifact({ slug: "shared", content: PAGE }, "a");
      yield* setPolicy({ slug: "shared", visibility: "unlisted" });
      const guest = yield* fetched("/raw/shared/1/", {});

      expect(guest.status).toBe(OK);
    }),
  );
});

/** @hime5 artifact-host.http.serve-test.blob-grant */
const BlobGrant = Schema.fromJsonString(
  Schema.Struct({ transferUrl: Schema.String, fileUrl: Schema.String }),
);

/** @hime5 artifact-host.http.serve-test.issued-token */
const IssuedToken = Schema.fromJsonString(Schema.Struct({ token: Schema.String }));

layer(artifactHost.layerOf({}))("mcp", (it) => {
  it.effect("publishes, reads and searches through the tools", () =>
    Effect.gen(function* tools() {
      const client = yield* connected(OWNER, "/api/mcp");
      const put = yield* called(client, "artifact_put", { slug: "tool", content: PAGE });
      const got = yield* called(client, "artifact_get", { slug: "tool" });
      const file = yield* called(client, "artifact_read_file", { slug: "tool" });
      const refusal = yield* called(client, "artifact_put", { content: '<img src="//x.test/a">' });

      expect(put).toContain('"url":"https://app.example.com/a/tool"');
      expect(got).toContain('"files":[{"path":"index.html"}]');
      expect(file).toContain("<p>Plan</p>");
      expect(refusal).toContain("line 1");
    }),
  );

  it.effect("takes a file by a signed URL and serves it at a fixed one", () =>
    Effect.gen(function* blobs() {
      const client = yield* connected(OWNER, "/api/mcp");
      const minted = yield* called(client, "artifact_mint_blob", { fileName: "a.txt" });
      const { transferUrl, fileUrl } = yield* Schema.decodeEffect(BlobGrant)(minted);
      const sent = yield* fetched(transferUrl, { method: "PUT", body: "hello" });
      const read = yield* fetched(fileUrl, { headers: OWNER });
      const text = yield* textOf(read);

      expect(sent.status).toBe(OK);
      expect(text).toBe("hello");
    }),
  );
});

layer(artifactHost.layerOf({}))("tokens", (it) => {
  it.effect("keeps an agent token from sharing an artifact and a wrong token out", () =>
    Effect.gen(function* tokens() {
      const issued = yield* fetched("/api/tokens", {
        method: "POST",
        headers: OWNER,
        body: '{"name":"agent","scope":"agent"}',
      });
      const { token } = yield* textOf(issued).pipe(
        Effect.flatMap(Schema.decodeEffect(IssuedToken)),
      );
      const client = yield* connected({ authorization: `Bearer ${token}` }, "/api/mcp");
      yield* called(client, "artifact_put", { slug: "mine", content: PAGE });
      const policy = { slug: "mine", visibility: "unlisted" };
      const shared = yield* called(client, "artifact_set_policy", policy);
      const wrong = yield* fetched("/mcp", { headers: { authorization: "Bearer wrong" } });

      expect(shared).toContain("Only the owner can");
      expect(wrong.ok).toBe(false);
    }),
  );
});
