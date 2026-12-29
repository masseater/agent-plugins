import { layer as fileSystem } from "@effect/platform-node/NodeFileSystem";
import { Effect, Layer, Schema } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";
import type { HttpClientError } from "effect/http";
import { expect, test } from "vite-plus/test";

import { commentOn, openedByOwner, published } from "./fixture/index.ts";

/** @hime5 artifact-host.deploy.served-test.provided */
const provided = Layer.merge(fileSystem, FetchHttpClient.layer);

/** @hime5 artifact-host.deploy.served-test.not-found */
const NOT_FOUND = 404;

const opened = (
  path: string,
  url: URL,
): Effect.Effect<
  readonly [number, string],
  HttpClientError.HttpClientError,
  HttpClient.HttpClient
> =>
  HttpClient.get(new URL(path, url)).pipe(
    Effect.flatMap((response) =>
      response.text.pipe(Effect.map((body) => [response.status, body] as const)),
    ),
  );

test("starts from the published files and shows a page to people only after it is shared", () =>
  Effect.gen(function* served() {
    const draft = { slug: "plan", title: "Plan", content: "<p>Plan</p>" };
    const { url, agent } = yield* published(draft);
    const [hidden] = yield* opened("/a/plan", url);
    const policy = { slug: "plan", visibility: "unlisted" };
    yield* Effect.promise(() => agent.callTool({ name: "artifact_set_policy", arguments: policy }));
    const [, page] = yield* opened("/a/plan", url);

    expect(hidden).toBe(NOT_FOUND);
    expect(page).toContain("<iframe");
  }).pipe(Effect.scoped, Effect.provide(provided), Effect.runPromise));

/** @hime5 artifact-host.deploy.served-test.threads */
const Threads = Schema.Struct({ threads: Schema.Unknown });

/** @hime5 artifact-host.deploy.served-test.feedback */
const Feedback = Schema.Tuple([Schema.Struct({ text: Schema.fromJsonString(Threads) })]);

/** @hime5 artifact-host.deploy.served-test.steps */
const STEPS = "<ul><li><b>Choose a color</b></li><li>Paint the wall</li></ul>";

test("lets the owner comment on the text they select, without another mode first", () =>
  Effect.gen(function* commented() {
    const draft = { slug: "steps", title: "Steps", content: STEPS };
    const { miniflare, agent } = yield* published(draft);
    const page = yield* openedByOwner(miniflare, "/a/steps");
    yield* commentOn(page, "Choose a color", "Which one?");
    const { content } = yield* Effect.promise(() =>
      agent.callTool({ name: "artifact_read_feedback", arguments: { slug: "steps" } }),
    );

    const [{ text }] = yield* Schema.decodeUnknownEffect(Feedback)(content);

    expect(text.threads).toMatchObject([
      {
        anchor: {
          quote: "Choose a color",
          selector: "body > ul:nth-of-type(1) > li:nth-of-type(1) > b:nth-of-type(1)",
        },
        comments: [{ body: "Which one?" }],
      },
    ]);
  }).pipe(Effect.scoped, Effect.provide(provided), Effect.runPromise));
