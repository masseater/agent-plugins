import { createRequire } from "node:module";

import { Effect, Predicate, Schema } from "effect";

/** @hime5 cogload.gitbook-slides.browser.viewport */
export interface Viewport {
  readonly width: number;
  readonly height: number;
}

/** @hime5 cogload.gitbook-slides.browser.shot */
export interface Shot {
  readonly screenshot: () => Promise<Uint8Array>;
}

/** @hime5 cogload.gitbook-slides.browser.eval-child-node */
export interface EvalChildNode {
  readonly nodeType: number;
  readonly textContent: string | null;
}

/** @hime5 cogload.gitbook-slides.browser.eval-rect */
export interface EvalRect {
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

/** @hime5 cogload.gitbook-slides.browser.eval-computed-style */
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

/** @hime5 cogload.gitbook-slides.browser.eval-element */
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

/** @hime5 cogload.gitbook-slides.browser.browser-locator */
export interface BrowserLocator {
  readonly all: () => Promise<readonly Shot[]>;
  readonly evaluate: <Result, Arg>(
    fn: (element: EvalElement, arg: Arg) => Result,
    arg: Arg,
  ) => Promise<Result>;
}

/** @hime5 cogload.gitbook-slides.browser.browser-page */
export interface BrowserPage {
  readonly goto: (url: string, options: { readonly waitUntil: "networkidle" }) => Promise<unknown>;
  readonly emulateMedia: (options: { readonly media: "print" | "screen" }) => Promise<void>;
  readonly locator: (selector: string) => BrowserLocator;
  readonly setViewportSize: (size: Viewport) => Promise<void>;
  readonly setContent: (html: string) => Promise<void>;
  readonly screenshot: (options: {
    readonly path: string;
    readonly fullPage: boolean;
  }) => Promise<unknown>;
  readonly pdf: (options: {
    readonly path: string;
    readonly width: string;
    readonly height: string;
    readonly printBackground: boolean;
    readonly preferCSSPageSize: boolean;
  }) => Promise<unknown>;
}

/** @hime5 cogload.gitbook-slides.browser.browser */
interface Browser {
  readonly newPage: (options: { readonly viewport?: Viewport }) => Promise<BrowserPage>;
  readonly close: () => Promise<void>;
}

/** @hime5 cogload.gitbook-slides.browser.playwright */
interface Playwright {
  readonly chromium: { readonly launch: () => Promise<Browser> };
}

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

const playwright = Effect.fn("playwright")(function* playwright() {
  const loaded = yield* Effect.try({
    try: (): unknown => createRequire(import.meta.url)("playwright"),
    catch: (failure) => BrowserFailed.make({ reason: String(failure) }),
  });
  if (!isPlaywright(loaded)) {
    return yield* BrowserFailed.make({ reason: "playwright does not export chromium" });
  }
  return loaded;
});

export const pageScoped = Effect.fn("pageScoped")(function* pageScoped(viewport: Viewport) {
  const { chromium } = yield* playwright();
  const browser = yield* Effect.acquireRelease(
    browserCall(() => chromium.launch()),
    (opened) => browserCall(() => opened.close()).pipe(Effect.ignore()),
  );
  return yield* browserCall(() => browser.newPage({ viewport }));
});

/** @hime5 cogload.gitbook-slides.browser.slide */
export const SLIDE = { width: 1920, height: 1080 } as const;

export const printedDeck = Effect.fn("printedDeck")(function* printedDeck(htmlPath: string) {
  const page = yield* pageScoped(SLIDE);
  yield* browserCall(() => page.goto(`file://${htmlPath}`, { waitUntil: "networkidle" }));
  yield* browserCall(() => page.emulateMedia({ media: "print" }));
  return page;
});
