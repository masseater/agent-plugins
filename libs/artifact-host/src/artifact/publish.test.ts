import { layer } from "@effect/vitest";
import { Array as Arr, Effect, Option, Struct, pipe } from "effect";
import { expect } from "vite-plus/test";

import { pollInbox } from "#/inbox/index.server.ts";

import { fileOf } from "./artifact-files.server.ts";
import { findArtifact, findRevision, searchArtifacts } from "./find-artifact.server.ts";
import { putArtifact, putArtifactData, rollBack } from "./publish.server.ts";

/** @hime5 artifact-host.artifact.publish-test.author */
const AUTHOR = "project:one/thread:a";

/** @hime5 artifact-host.artifact.publish-test.reader */
const READER = "project:one/thread:b";

/** @hime5 artifact-host.artifact.publish-test.oldest-revision */
const OLDEST_REVISION = 1;

/** @hime5 artifact-host.artifact.publish-test.newer-revision */
const NEWER_REVISION = 2;

/** @hime5 artifact-host.artifact.publish-test.restored-revision */
const RESTORED_REVISION = 3;

const page = (body: string): string => `<!doctype html><title>Report</title><p>${body}</p>`;

const textAt = Effect.fn(function* textAt(slug: string, number: number, path: string) {
  const artifact = yield* findArtifact(slug);
  const revision = yield* findRevision(artifact, number);
  const file = yield* fileOf(revision, path);
  return file.pipe(Option.map(({ bytes }) => new TextDecoder().decode(bytes)));
});

layer(artifactHost.layerOf({}))("publish", (it) => {
  it.effect("keeps one URL while versions add up, and restores an old version", () =>
    Effect.gen(function* versions() {
      const first = yield* putArtifact({ slug: "report", content: page("one") }, AUTHOR);
      const second = yield* putArtifact({ slug: "report", content: page("two") }, AUTHOR);
      const third = yield* rollBack({ slug: "report", revision: 1 }, AUTHOR);
      const old = yield* textAt("report", NEWER_REVISION, "index.html");
      const restored = yield* textAt("report", RESTORED_REVISION, "index.html");

      expect([first.title, first.url, first.revision]).toStrictEqual([
        "Report",
        "https://app.example.com/a/report",
        OLDEST_REVISION,
      ]);
      expect([second.url, second.revisionUrl]).toStrictEqual([
        first.url,
        "https://app.example.com/a/report/v/2",
      ]);
      expect(third.revision).toBe(RESTORED_REVISION);
      expect([old, restored]).toStrictEqual([Option.some(page("two")), Option.some(page("one"))]);
    }),
  );

  it.effect("changes only the data and keeps the page", () =>
    Effect.gen(function* dataOnly() {
      yield* putArtifact({ slug: "chart", content: page("chart"), data: { total: 1 } }, AUTHOR);
      yield* putArtifactData({ slug: "chart", data: { total: 2 } }, AUTHOR);
      const html = yield* textAt("chart", NEWER_REVISION, "index.html");
      const data = yield* textAt("chart", NEWER_REVISION, "data.json");

      expect(html).toStrictEqual(Option.some(page("chart")));
      expect(data).toStrictEqual(Option.some('{"total":2}'));
    }),
  );
});

layer(artifactHost.layerOf({}))("publish checks and finding", (it) => {
  it.effect("refuses a page that loads from the network and leaves nothing behind", () =>
    Effect.gen(function* publishRemote() {
      const content = page('<img src="https://example.com/a.png">');
      const refusal = yield* putArtifact({ slug: "remote", content }, AUTHOR).pipe(Effect.flip);
      const found = yield* findArtifact("remote").pipe(Effect.option);
      const allowed = yield* putArtifact({ slug: "remote", content, cspMode: "landing" }, AUTHOR);

      expect(refusal.message).toContain("https://example.com/a.png");
      expect(found).toStrictEqual(Option.none());
      expect(allowed.revision).toBe(OLDEST_REVISION);
    }),
  );

  it.effect("finds an artifact by its text and tells the other watchers what changed", () =>
    Effect.gen(function* finding() {
      const markdown = { slug: "notes", format: "markdown", title: "Notes" } as const;
      yield* putArtifact({ ...markdown, content: "# 売上の一覧", project: "p1" }, AUTHOR);
      yield* putArtifactData({ slug: "notes", data: 1, consumerId: READER }, AUTHOR);
      yield* putArtifact({ ...markdown, content: "# 利益の一覧", summary: "Profit" }, AUTHOR);
      const found = yield* searchArtifacts({ text: "利益の", project: "p1" });
      const { events } = yield* pollInbox({ consumerId: READER });
      const slugs = pipe(found, Arr.map(Struct.get("slug")));
      const payloads = pipe(events, Arr.map(Struct.get("payload")));

      expect(slugs).toStrictEqual(["notes"]);
      expect(payloads).toMatchObject([
        { kind: "file_pushed", revision: 2, changedPaths: ["data.json"] },
        {
          kind: "file_pushed",
          revision: 3,
          changedPaths: ["index.html", "index.md"],
          sanitizedSummary: "Profit",
        },
      ]);
    }),
  );
});
