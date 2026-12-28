import { betterleaks } from "@r_masseater/h56m-rules";
import { chosenIn, makeDetector } from "@r_masseater/h56m/detector";
import {
  Array as Arr,
  Boolean as Bool,
  Effect,
  Number as Num,
  Option,
  Predicate,
  Redacted,
  String as Str,
  pipe,
} from "effect";

import type { Bytes, Files } from "./lib/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact.not-hidden */
const NOT_HIDDEN = "（鍵を伏せきれなかったので、この行は残していない）";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact.first-line */
const FIRST_LINE = 1;

type Detector = Effect.Success<ReturnType<typeof makeDetector>>;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact.findings */
type Findings = Effect.Success<ReturnType<Detector["scanText"]>>;

const hidden = (text: string, findings: Findings): string => {
  let masked = text;
  const secrets = pipe(
    findings,
    Arr.map(({ secret, rule }) => ({ rule, secret: Redacted.value(secret) })),
    Arr.filter(({ secret }) => Str.isNonEmpty(secret)),
  );
  for (const { secret, rule } of secrets) {
    masked = Str.replaceAll(secret, `（伏せた: ${rule}）`)(masked);
  }
  return masked;
};

const isIn =
  (findings: Findings) =>
  (index: number): boolean =>
    pipe(
      findings,
      Arr.some(({ line, endLine }) =>
        Num.between(index + FIRST_LINE, { minimum: line, maximum: endLine }),
      ),
    );

const withoutLines = (text: string, findings: Findings): string =>
  pipe(
    Str.split("\n")(text),
    Arr.map((line, index) =>
      Bool.match(isIn(findings)(index), { onTrue: () => NOT_HIDDEN, onFalse: () => line }),
    ),
    Arr.join("\n"),
  );

const makeRedactor = Effect.fn(function* makeRedactor() {
  const detector = yield* makeDetector({ rules: chosenIn("betterleaks", betterleaks()) });
  return Effect.fn(function* redacted(path: string, text: string) {
    const found = yield* detector.scanText({ path, text });
    if (Arr.isReadonlyArrayEmpty(found)) {
      return text;
    }
    const masked = hidden(text, found);
    const left = yield* detector.scanText({ path, text: masked });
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
