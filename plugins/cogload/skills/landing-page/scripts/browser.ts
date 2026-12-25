import { createRequire } from "node:module";

import { Config, Effect, FileSystem, Option, Path, Predicate, Schema } from "effect";

/** @hime5 cogload.landing-page.browser.viewport */
export interface Viewport {
  readonly width: number;
  readonly height: number;
}

/** @hime5 cogload.landing-page.browser.eval-child-node */
export interface EvalChildNode {
  readonly nodeType: number;
  readonly textContent: string | null;
}

/** @hime5 cogload.landing-page.browser.eval-rect */
export interface EvalRect {
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

/** @hime5 cogload.landing-page.browser.eval-computed-style */
export interface EvalComputedStyle {
  readonly display: string;
  readonly visibility: string;
  readonly opacity: string;
  readonly fontFamily: string;
  readonly fontSize: string;
  readonly fontWeight: string;
  readonly color: string;
  readonly backgroundColor: string;
  readonly backgroundImage: string;
  readonly backdropFilter: string;
  readonly borderTopWidth: string;
  readonly borderRightWidth: string;
  readonly borderBottomWidth: string;
  readonly borderLeftWidth: string;
  readonly borderTopColor: string;
  readonly borderLeftColor: string;
}

/** @hime5 cogload.landing-page.browser.eval-element */
export interface EvalElement {
  readonly tagName: string;
  readonly id: string;
  readonly textContent: string | null;
  readonly scrollWidth: number;
  readonly parentElement: EvalElement | null;
  readonly dataset: Readonly<Record<string, string | undefined>>;
  readonly children: Iterable<EvalElement>;
  readonly childNodes: Iterable<EvalChildNode>;
  readonly getAttribute: (name: string) => string | null;
  readonly getBoundingClientRect: () => EvalRect;
  readonly ownerDocument: {
    readonly body: EvalElement;
    readonly defaultView: {
      readonly getComputedStyle: (el: EvalElement) => EvalComputedStyle;
    } | null;
    readonly querySelector: (selector: string) => EvalElement | null;
    readonly querySelectorAll: (selector: string) => Iterable<EvalElement>;
  };
}

/** @hime5 cogload.landing-page.browser.browser-locator */
export interface BrowserLocator {
  readonly evaluate: <Result, Arg>(
    fn: (element: EvalElement, arg: Arg) => Result,
    arg: Arg,
  ) => Promise<Result>;
}

/** @hime5 cogload.landing-page.browser.browser-page */
export interface BrowserPage {
  readonly goto: (url: string, options: { readonly waitUntil: "networkidle" }) => Promise<unknown>;
  readonly evaluate: (expression: string) => Promise<unknown>;
  readonly locator: (selector: string) => BrowserLocator;
  readonly setViewportSize: (size: Viewport) => Promise<void>;
  readonly screenshot: (options: {
    readonly path: string;
    readonly fullPage: boolean;
  }) => Promise<unknown>;
}

/** @hime5 cogload.landing-page.browser.browser */
interface Browser {
  readonly newPage: (options: { readonly viewport?: Viewport }) => Promise<BrowserPage>;
  readonly close: () => Promise<void>;
}

/** @hime5 cogload.landing-page.browser.launch-options */
interface LaunchOptions {
  readonly executablePath?: string;
}

/** @hime5 cogload.landing-page.browser.playwright */
interface Playwright {
  readonly chromium: { readonly launch: (options: LaunchOptions) => Promise<Browser> };
}

/** @hime5 cogload.landing-page.browser.browsers-path */
const browsersPath = Config.option(Config.String("PLAYWRIGHT_BROWSERS_PATH"));

const taggedError = Schema.TaggedError;

export class BrowserFailed extends taggedError<BrowserFailed, { readonly brand: unique symbol }>()(
  "BrowserFailed",
  { reason: Schema.String },
) {}

const isPlaywright = (value: unknown): value is Playwright =>
  Predicate.hasProperty(value, "chromium") && Predicate.hasProperty(value.chromium, "launch");

export const browserCall = <Value>(
  run: () => Promise<Value>,
): Effect.Effect<Value, BrowserFailed> =>
  Effect.tryPromise({
    try: run,
    catch: (failure) => BrowserFailed.make({ reason: String(failure) }),
  });

const playwright = Effect.fn(function* playwright() {
  const loaded = yield* Effect.try({
    try: (): unknown => createRequire(import.meta.url)("playwright"),
    catch: (failure) => BrowserFailed.make({ reason: String(failure) }),
  });
  if (!isPlaywright(loaded)) {
    return yield* BrowserFailed.make({ reason: "playwright does not export chromium" });
  }
  return loaded;
});

const launchOptions = Effect.fn(function* launchOptions() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const folder = yield* browsersPath;
  if (Option.isNone(folder)) {
    return {} satisfies LaunchOptions;
  }
  const executablePath = path.join(folder.value, "chromium");
  const installed = yield* fs.exists(executablePath);
  if (installed) {
    return { executablePath } satisfies LaunchOptions;
  }
  return {} satisfies LaunchOptions;
});

/** @internal */
export const pageScoped = Effect.fn(function* pageScoped(viewport: Viewport) {
  const { chromium } = yield* playwright();
  const options = yield* launchOptions();
  const browser = yield* Effect.acquireRelease(
    browserCall(() => chromium.launch(options)),
    (opened) => browserCall(() => opened.close()).pipe(Effect.ignore()),
  );
  return yield* browserCall(() => browser.newPage({ viewport }));
});
