import { expect, it } from "@effect/vitest";
import { toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";

import { addMapMethods } from "./map-methods.ts";
import { redactSecrets } from "./redact.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact-test.body */
const BODY = "aB3dE5fG7hJ9kL1mN2pQ4rS6tU8vW0xY2zA4cD5eF6gH7jK8";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact-test.cut */
const CUT = 30;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact-test.npm-length */
const NPM_LENGTH = 36;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact-test.google-length */
const GOOGLE_LENGTH = 35;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact-test.after */
const AFTER = "次の発言";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact-test.secrets */
const SECRETS = [
  ["sk", "ant", "oat01", `${BODY}${BODY}`].join("-"),
  ["npm", Str.takeLeft(NPM_LENGTH)(BODY)].join("_"),
  ["AI", "za", Str.takeLeft(GOOGLE_LENGTH)(BODY)].join(""),
];

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact-test.shapes */
const SHAPES = [
  ["after a line break", "鍵\n{whole}\n終わり"],
  ["after a tab", "鍵\t{whole}"],
  ["between Japanese words", "鍵は{whole}です"],
  ["before a tag", "<b>{whole}</b>"],
  ["before punctuation", "[{whole}], {whole}, {whole}."],
  ["inside a URL", "https://example.com/{whole}/a?key={whole}&b=1"],
  ["in colour", "\u{1B}[32m{whole}\u{1B}[0m"],
  ["broken over two lines", "鍵は{start}\n{end}です"],
  ["broken over indented lines", "鍵 {start}\r\n  {end}\n終わり"],
] as const;

const startOf = Str.takeLeft(CUT);
const endOf = (secret: string): string => Str.takeRight(secret.length - CUT)(secret);

const fill = (shape: string, secret: string): string =>
  pipe(
    shape,
    Str.replaceAll("{whole}", secret),
    Str.replaceAll("{start}", startOf(secret)),
    Str.replaceAll("{end}", endOf(secret)),
  );

const saved = Effect.fn(function* saved(text: string) {
  yield* addMapMethods;
  const files = yield* redactSecrets(new Map([["a", Option.some(text)]]));
  return pipe(
    Option.fromUndefinedOr(files.get("a")),
    Option.flatten,
    Option.getOrElse(() => ""),
    String,
  );
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.redact-test.line */
const Line = Schema.Struct({ text: Schema.String });
const decodeLines = pipe(Schema.fromJsonString(Line), Schema.Array, Schema.decodeUnknownEffect);

it.effect.each(
  pipe(
    SHAPES,
    Arr.flatMap(([name, shape]) =>
      pipe(
        SECRETS,
        Arr.map((secret) => ({ name, shape, secret })),
      ),
    ),
  ),
)("hides a secret $name", ({ shape, secret }) =>
  Effect.gen(function* hides() {
    const text = fill(shape, secret);
    const inner = toJson({ text });
    const page = yield* saved(text);
    const turns = yield* saved(
      Arr.join([toJson({ text }), toJson({ text: inner }), toJson({ text: AFTER })], "\n"),
    );
    const lines = yield* decodeLines(Str.split("\n")(turns));

    expect(`${page}${turns}`).not.toContain(startOf(secret));
    expect(`${page}${turns}`).not.toContain(endOf(secret));
    expect(Arr.last(lines)).toStrictEqual(Option.some({ text: AFTER }));
  }),
);

it.effect("leaves text without a secret as it is", () =>
  Effect.gen(function* keeps() {
    const text = toJson({ text: "libs/h56m-rules/src\nbetterleaks.ts\nC:\\new\\table、終わり" });
    const page = yield* saved(text);

    expect(page).toBe(text);
  }),
);
