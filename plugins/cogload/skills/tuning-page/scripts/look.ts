import { Array as Arr, Effect, Path, Schema, pipe } from "effect";

import type { BrowserPage, Viewport } from "#/skills/landing-page/scripts/browser.ts";
import { browserCall } from "#/skills/landing-page/scripts/browser.ts";

/** @hime5 cogload.tuning-page.look.desktop */
export const DESKTOP: Viewport = { width: 1440, height: 900 };
/** @hime5 cogload.tuning-page.look.narrow */
const NARROW: readonly { readonly name: string; readonly size: Viewport }[] = [
  { name: "tablet", size: { width: 768, height: 1024 } },
  { name: "phone", size: { width: 390, height: 844 } },
];

/** @hime5 cogload.tuning-page.look.about */
const About = Schema.Struct({
  title: Schema.String,
  summary: Schema.String,
  omit: Schema.Array(Schema.String),
  groups: Schema.NonEmptyArray(Schema.String),
  targets: Schema.NonEmptyArray(Schema.String),
});
export type PageAbout = typeof About.Type;
/** @hime5 cogload.tuning-page.look.checked */
const Checked = Schema.Struct({ findings: Schema.Array(Schema.String), rows: Schema.Unknown });
/** @hime5 cogload.tuning-page.look.sentences */
const Sentences = Schema.Array(Schema.String);

/** @hime5 cogload.tuning-page.look.one-by-one */
const ONE_BY_ONE = { concurrency: 1 };

/** @hime5 cogload.tuning-page.look.look */
interface Look {
  readonly picture: string;
  readonly findings: readonly string[];
}

const taggedError = Schema.TaggedError;

export class PageStopped extends taggedError<PageStopped, { readonly brand: unique symbol }>()(
  "PageStopped",
  { reason: Schema.String },
) {}

const quoted = Schema.encodeEffect(Schema.fromJsonString(Schema.String));

const ask = Effect.fn(function* ask<Value>(
  page: BrowserPage,
  expression: string,
  schema: Schema.Codec<Value>,
) {
  const answer = yield* browserCall(() => page.evaluate(expression));
  return yield* Schema.decodeUnknownEffect(schema)(answer);
});

const stopped = Effect.fn(function* stopped(page: BrowserPage) {
  const troubles = yield* ask(page, "globalThis.troubles", Sentences);
  return yield* PageStopped.make({ reason: Arr.join(troubles, "\n") });
});

export const askAbout = Effect.fn(function* askAbout(page: BrowserPage) {
  const started = yield* ask(page, "globalThis.tuning ? [tuning.about] : []", Schema.Array(About));
  return yield* Effect.fromOption(Arr.head(started)).pipe(Effect.catch(() => stopped(page)));
});

export const askCheck = Effect.fn(function* askCheck(page: BrowserPage) {
  return yield* ask(page, "tuning.check()", Checked);
});

const shoot = Effect.fn(function* shoot(page: BrowserPage, picture: string) {
  yield* Effect.sleep("2 seconds");
  yield* browserCall(() => page.screenshot({ path: picture, fullPage: false }));
  return yield* ask(page, "tuning.spill()", Sentences);
});

const open = Effect.fn(function* open(page: BrowserPage, group: string, target: string) {
  const [first, second] = yield* Effect.all([quoted(group), quoted(target)], ONE_BY_ONE);
  return yield* ask(page, `tuning.open(${first}, ${second})`, Sentences);
});

const lookWide = Effect.fn(function* lookWide(
  page: BrowserPage,
  { groups, targets: [target] }: PageAbout,
  outDir: string,
) {
  const path = yield* Path.Path;
  return yield* Effect.forEach(
    groups,
    Effect.fn(function* lookAtGroup(group) {
      const troubles = yield* open(page, group, target);
      const picture = path.join(outDir, `desktop-${group}.png`);
      const spilled = yield* shoot(page, picture);
      return { picture, findings: Arr.appendAll(troubles, spilled) } satisfies Look;
    }),
    ONE_BY_ONE,
  );
});

const lookNarrow = Effect.fn(function* lookNarrow(page: BrowserPage, outDir: string) {
  const path = yield* Path.Path;
  return yield* Effect.forEach(
    NARROW,
    Effect.fn(function* lookAtSize({ name, size }) {
      yield* browserCall(() => page.setViewportSize(size));
      const picture = path.join(outDir, `${name}.png`);
      const spilled = yield* shoot(page, picture);
      const findings = pipe(
        spilled,
        Arr.map((what) => `${name}: ${what}`),
      );
      return { picture, findings } satisfies Look;
    }),
    ONE_BY_ONE,
  );
});

/** @internal */
export const takePictures = Effect.fn(function* takePictures(
  page: BrowserPage,
  about: PageAbout,
  outDir: string,
) {
  const wide = yield* lookWide(page, about, outDir);
  const [group] = about.groups;
  const troubles = yield* open(page, group, Arr.lastNonEmpty(about.targets));
  const narrow = yield* lookNarrow(page, outDir);
  const looks: readonly Look[] = Arr.appendAll(wide, narrow);
  const seen = pipe(
    looks,
    Arr.flatMap(({ findings }) => findings),
  );
  const pictures = pipe(
    looks,
    Arr.map(({ picture }) => picture),
  );
  return { pictures, findings: Arr.appendAll(troubles, seen) };
});
