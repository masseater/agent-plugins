import { createRequire } from "node:module";

import { Effect, Path, Predicate, Schema } from "effect";
import type { BrowserType } from "playwright";

import { attempt, failWith } from "#/render-error/index.ts";

/** @hime5 agent-visualize.slides.browser.playwright */
interface Playwright {
  readonly chromium: BrowserType;
}

const isPlaywright = Schema.is(
  Schema.declare(
    (value): value is Playwright =>
      Predicate.hasProperty(value, "chromium") && Predicate.hasProperty(value.chromium, "launch"),
  ),
);

/** @hime5 agent-visualize.slides.browser.chromium */
const chromium = Effect.try({
  try: (): unknown => createRequire(import.meta.url)("playwright"),
  catch: failWith,
}).pipe(
  Effect.filterOrFail(isPlaywright, () => failWith("playwright does not export chromium")),
  Effect.map((loaded) => loaded.chromium),
);

/** @hime5 agent-visualize.slides.browser.slide */
export const SLIDE = { width: 1920, height: 1080 } as const;

/** @internal */
export const printedDeck = Effect.fn(function* printedDeck(htmlPath: string) {
  const path = yield* Path.Path;
  const url = yield* path.toFileUrl(htmlPath);
  const launcher = yield* chromium;
  const browser = yield* Effect.acquireRelease(
    attempt(() => launcher.launch()),
    (opened) => attempt(() => opened.close()).pipe(Effect.ignore()),
  );
  const page = yield* attempt(() => browser.newPage({ viewport: SLIDE }));
  yield* attempt(() => page.goto(url.href, { waitUntil: "networkidle" }));
  yield* attempt(() => page.emulateMedia({ media: "print" }));
  return page;
});
