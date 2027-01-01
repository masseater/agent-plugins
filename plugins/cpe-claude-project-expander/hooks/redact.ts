import { betterleaks } from "@r_masseater/h56m-rules";
import { chosenIn, makeDetector } from "@r_masseater/h56m/detector";
import {
  Array as Arr,
  Boolean as Bool,
  Effect,
  Number as Num,
  Option,
  Order,
  Predicate,
  Redacted,
  String as Str,
  pipe,
} from "effect";

import type { Bytes, Files } from "./lib/index.ts";
import { edgedViews, joinedLines, spanOf, withoutEdges } from "./views.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact.not-hidden */
const NOT_HIDDEN = "（鍵を伏せきれなかったので、この行は残していない）";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact.first-line */
const FIRST_LINE = 1;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact.start */
const START = 0;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact.joined */
type Joined = ReturnType<typeof joinedLines>[number];
type Detector = Effect.Success<ReturnType<typeof makeDetector>>;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact.hit */
interface Hit {
  readonly rule: string;
  readonly secret: string;
  readonly line: number;
  readonly endLine: number;
}

const scanned = Effect.fn(function* scanned(detector: Detector, path: string, text: string) {
  const findings = yield* detector.scanText({ path, text });
  return pipe(
    findings,
    Arr.map(({ rule, secret, line, endLine }): Hit => ({
      rule,
      line,
      endLine,
      secret: pipe(Redacted.value(secret), withoutEdges),
    })),
    Arr.filter(({ secret }) => Str.isNonEmpty(secret)),
  );
});

const scannedAll = Effect.fn(function* scannedAll(
  detector: Detector,
  path: string,
  views: readonly string[],
) {
  const hits = yield* Effect.forEach(views, (view) => scanned(detector, path, view), {
    concurrency: 1,
  });
  return Arr.flatten(hits);
});

const linesBefore = (text: string, index: number): number =>
  pipe(text, Str.slice(START, index), Str.split("\n"), Arr.length);

const brokenHit =
  (text: string, joined: readonly Joined[]) =>
  (hit: Hit): Option.Option<Hit> =>
    pipe(
      Arr.get(joined, hit.line - FIRST_LINE),
      Option.flatMap((one) => spanOf(one, hit.secret)),
      Option.map(([start, end]) => ({
        rule: hit.rule,
        secret: Str.slice(start, end)(text),
        line: linesBefore(text, start),
        endLine: linesBefore(text, end),
      })),
      Option.filter(({ secret }) => hit.line === hit.endLine && secret !== hit.secret),
    );

const brokenIn = Effect.fn(function* brokenIn(detector: Detector, path: string, text: string) {
  const joined = joinedLines(text);
  const lines = pipe(
    joined,
    Arr.map((one) => one.text),
    Arr.join("\n"),
  );
  const hits = yield* scannedAll(detector, path, edgedViews(lines));
  return pipe(hits, Arr.map(brokenHit(text, joined)), Arr.getSomes);
});

const longestFirst = Order.mapInput(Order.flip(Order.Number), ({ secret }: Hit) => secret.length);

const hitsIn = Effect.fn(function* hitsIn(detector: Detector, path: string, text: string) {
  const whole = yield* scannedAll(detector, path, [text, ...edgedViews(text)]);
  const broken = yield* brokenIn(detector, path, text);
  return pipe([...whole, ...broken], Arr.sortBy(longestFirst));
});

const hidden = (text: string, hits: readonly Hit[]): string => {
  let masked = text;
  for (const { secret, rule } of hits) {
    masked = Str.replaceAll(secret, `（伏せた: ${rule}）`)(masked);
  }
  return masked;
};

const isIn =
  (hits: readonly Hit[]) =>
  (index: number): boolean =>
    pipe(
      hits,
      Arr.some(({ line, endLine }) =>
        Num.between(index + FIRST_LINE, { minimum: line, maximum: endLine }),
      ),
    );

const withoutLines = (text: string, hits: readonly Hit[]): string =>
  pipe(
    Str.split("\n")(text),
    Arr.map((line, index) =>
      Bool.match(isIn(hits)(index), { onTrue: () => NOT_HIDDEN, onFalse: () => line }),
    ),
    Arr.join("\n"),
  );

const makeRedactor = Effect.fn(function* makeRedactor() {
  const detector = yield* makeDetector({ rules: chosenIn("betterleaks", betterleaks()) });
  return Effect.fn(function* redacted(path: string, text: string) {
    const found = yield* hitsIn(detector, path, text);
    if (Arr.isReadonlyArrayEmpty(found)) {
      return text;
    }
    const masked = hidden(text, found);
    const left = yield* hitsIn(detector, path, masked);
    return withoutLines(masked, left);
  });
});

type Redactor = Effect.Success<ReturnType<typeof makeRedactor>>;

const decodeUtf8 = Option.liftThrowable((bytes: Uint8Array) =>
  new TextDecoder("utf-8", { fatal: true }).decode(bytes),
);

const textOf = (bytes: Bytes): Option.Option<string> => {
  if (Predicate.isString(bytes)) {
    return Option.some(bytes);
  }
  return decodeUtf8(bytes);
};

const redactedFiles = Effect.fn(function* redactedFiles(files: Files, redact: Redactor) {
  const entries = yield* Effect.forEach(
    Arr.fromIterable(files),
    ([name, content]) =>
      Option.match(pipe(content, Option.flatMap(textOf)), {
        onNone: () => Effect.succeed([name, content] as const),
        onSome: (text) =>
          Effect.map(redact(name, text), (safe) => [name, Option.some<Bytes>(safe)] as const),
      }),
    { concurrency: 4 },
  );
  return new Map(entries);
});

/** @internal */
export const redactSecrets = Effect.fn(function* redactSecrets(files: Files) {
  const redact = yield* makeRedactor();
  return yield* redactedFiles(files, redact);
});
