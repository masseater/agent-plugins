import type { servedWorker } from "@r_masseater/kelvorin/worker";
import { Effect, Option, Schedule, pipe } from "effect";
import { HttpBody, HttpClientRequest } from "effect/http";
import { chromium } from "playwright-core";
import type { Page, Request as PageRequest, Route } from "playwright-core";

import { ORIGIN, TOKEN } from "./planned.ts";

/** @hime5 artifact-host.deploy.test.browsed.launched-browser */
const launchedBrowser = Effect.acquireRelease(
  Effect.promise(() => chromium.launch({ channel: "chrome" })),
  (browser) => Effect.promise(() => browser.close()),
);

type ServedWorker = Effect.Success<ReturnType<typeof servedWorker>>;

/** @hime5 artifact-host.deploy.test.browsed.as-owner */
const AS_OWNER = { authorization: `Bearer ${TOKEN}` };

const credentialsFor = (url: string): Partial<typeof AS_OWNER> => {
  if (new URL(url).origin === ORIGIN) {
    return AS_OWNER;
  }
  return {};
};

const requestOf = (request: PageRequest): HttpClientRequest.HttpClientRequest => {
  const url = request.url();
  const body = pipe(
    Option.fromNullOr(request.postDataBuffer()),
    Option.match({
      onNone: () => HttpBody.empty,
      onSome: (bytes) => HttpBody.uint8Array(bytes, request.headers()["content-type"]),
    }),
  );
  return pipe(
    new Request(url, { method: request.method() }),
    HttpClientRequest.fromWeb,
    HttpClientRequest.setHeaders({ ...request.headers(), ...credentialsFor(url) }),
    HttpClientRequest.setBody(body),
  );
};

const answered = Effect.fn(function* answered({ client }: ServedWorker, route: Route) {
  const response = yield* client.execute(requestOf(route.request()));
  const { status, headers } = response;
  const body = yield* response.text;
  yield* Effect.promise(() => route.fulfill({ status, headers, body }));
});

/** @stability experimental */
export const openedByOwner = Effect.fn(function* openedByOwner(served: ServedWorker, path: string) {
  const browser = yield* launchedBrowser;
  const context = yield* Effect.promise(() => browser.newContext({ locale: "en" }));
  const services = yield* Effect.context();
  const runPromise = Effect.runPromiseWith(services);
  yield* Effect.promise(() =>
    context.route("**/*", (route) => runPromise(answered(served, route))),
  );
  const page: Page = yield* Effect.promise(() => context.newPage());
  yield* Effect.promise(() => page.goto(new URL(path, ORIGIN).href));
  return page;
});

/** @hime5 artifact-host.deploy.test.browsed.below */
const BELOW = 24;

/** @hime5 artifact-host.deploy.test.browsed.middle */
const MIDDLE = 2;

const isOffered = (element: Element, [middle, below]: readonly [number, number]): boolean => {
  const { ownerDocument } = element;
  const { x, width, bottom } = element.getBoundingClientRect();
  const found = ownerDocument.elementFromPoint(x + width / middle, bottom + below);
  return found instanceof Element && found.matches("[data-artifact-own] *");
};

export const commentOn = Effect.fn(function* commentOn(page: Page, words: string, comment: string) {
  const text = page.frameLocator("iframe").getByText(words);
  yield* Effect.promise(() => text.click({ clickCount: 3 }));
  yield* Effect.promise(() => text.evaluate(isOffered, [MIDDLE, BELOW] as const)).pipe(
    Effect.repeat({ until: (offered) => offered, schedule: Schedule.spaced("50 millis") }),
  );
  const { x, y, width, height } = yield* Effect.promise(() => text.boundingBox()).pipe(
    Effect.flatMap(Effect.fromNullishOr),
  );
  yield* Effect.promise(() => page.mouse.click(x + width / MIDDLE, y + height + BELOW));
  yield* Effect.promise(() => page.getByRole("dialog").getByRole("textbox").fill(comment));
  yield* Effect.promise(() => page.getByRole("button", { name: "Send", exact: true }).click());
  yield* Effect.promise(() => page.getByRole("dialog").waitFor({ state: "detached" }));
});
