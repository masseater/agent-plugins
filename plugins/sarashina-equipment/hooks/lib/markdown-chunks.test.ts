import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";

import {
  MAX_TRANSLATE_CHARS,
  codePointLength,
  packTranslationBatches,
  splitOversizedText,
  translateMarkdown,
} from "./markdown-chunks.ts";
import { protectInlineTokens, restoreInlineTokens } from "./markdown-syntax.ts";

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.head-index */
const HEAD_INDEX = 0;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.sole-count */
const SOLE_COUNT = 1;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.chunk-count */
const CHUNK_COUNT = 2;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.three-code-points */
const THREE_CODE_POINTS = 3;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.tail-length */
const TAIL_LENGTH = 10;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.part-a-len */
const PART_A_LEN = 3000;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.part-b-fit */
const PART_B_FIT = 1999;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.part-b-over */
const PART_B_OVER = 2000;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.len-4999 */
const LEN_4999 = 4999;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.len-5001 */
const LEN_5001 = 5001;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.prop-seed */
const PROP_SEED = 20_261_227;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.test.prop-runs */
const PROP_RUNS = 50;

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks-test.prose-schema */
const ProseSchema = Schema.String.pipe(Schema.check(Schema.isPattern(/^[a-zA-Z ]{1,24}$/u)));
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks-test.code-schema */
const CodeSchema = Schema.String.pipe(Schema.check(Schema.isPattern(/^[a-z0-9_]{1,12}$/u)));
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks-test.cell-schema */
const CellSchema = Schema.String.pipe(Schema.check(Schema.isPattern(/^[a-z0-9]{1,8}$/u)));

const fakeTranslateLine = (line: string): string =>
  `訳:${pipe(line, Str.replaceAll(/[a-z]+/gu, "語"))}`;

const fakeTranslateBlock = (text: string): Effect.Effect<string> =>
  Effect.succeed(pipe(Str.split(text, "\n"), Arr.map(fakeTranslateLine), Arr.join("\n")));

describe("markdown-chunks code point boundaries", () => {
  it("counts Unicode code points including emoji", () => {
    expect(codePointLength("a😀b")).toBe(THREE_CODE_POINTS);
    expect(codePointLength("日本語")).toBe(THREE_CODE_POINTS);
  });

  it("handles 4999 / 5000 / 5001 code point chunk boundaries", () => {
    const exact4999 = Str.repeat(LEN_4999)("a");
    const exact5000 = Str.repeat(MAX_TRANSLATE_CHARS)("b");
    const exact5001 = Str.repeat(LEN_5001)("😀");
    const split5001 = splitOversizedText(exact5001, MAX_TRANSLATE_CHARS);
    const firstChunk = Option.getOrElse(Arr.get(split5001, HEAD_INDEX), () => "");

    expect(splitOversizedText(exact4999, MAX_TRANSLATE_CHARS)).toStrictEqual([exact4999]);
    expect(splitOversizedText(exact5000, MAX_TRANSLATE_CHARS)).toStrictEqual([exact5000]);
    expect(split5001).toHaveLength(CHUNK_COUNT);
    expect(codePointLength(firstChunk)).toBeLessThanOrEqual(MAX_TRANSLATE_CHARS);
    expect(split5001.join("")).toBe(exact5001);
  });

  it("packs consecutive items up to 5000 code points including newline separator", () => {
    const first = Str.repeat(PART_A_LEN)("x");
    const secondFit = Str.repeat(PART_B_FIT)("y");
    const secondOver = Str.repeat(PART_B_OVER)("y");
    const third = Str.repeat(TAIL_LENGTH)("z");

    expect(packTranslationBatches([first, secondFit, third], MAX_TRANSLATE_CHARS)).toStrictEqual([
      [first, secondFit],
      [third],
    ]);
    expect(packTranslationBatches([first, secondOver], MAX_TRANSLATE_CHARS)).toStrictEqual([
      [first],
      [secondOver],
    ]);
  });
});

describe("markdown-chunks token masking", () => {
  it("avoids collision when input already contains [[SC sentinel", () => {
    const text = "Keep [[SC0]] and run `pnpm test` here.";
    const protectedText = protectInlineTokens(text);

    expect(protectedText.entries).toHaveLength(SOLE_COUNT);
    expect(protectedText.text).toContain("[[SC0]]");
    expect(protectedText.text).not.toContain("`pnpm test`");
    expect(restoreInlineTokens(protectedText.text, protectedText.entries)).toStrictEqual(
      Option.some(text),
    );
  });

  it("rejects restoration if translator drops or duplicates a placeholder", () => {
    const protectedText = protectInlineTokens("Run `vp check` and `vp test`.");
    const firstToken = Option.match(Arr.get(protectedText.entries, HEAD_INDEX), {
      onNone: () => "",
      onSome: (entry) => entry.token,
    });
    const dropped = pipe(protectedText.text, Str.replace(firstToken, ""));
    const duplicated = `${protectedText.text} ${firstToken}`;

    expect(Option.isNone(restoreInlineTokens(dropped, protectedText.entries))).toBe(true);
    expect(Option.isNone(restoreInlineTokens(duplicated, protectedText.entries))).toBe(true);
  });
});

describe("markdown-chunks streaming", () => {
  it.effect("preserves fences across streaming deltas, tables, and inline code", () =>
    Effect.gen(function* streaming() {
      const opened = yield* translateMarkdown(
        "```ts\n",
        { initialFence: Option.none(), direction: "en-to-ja" },
        (chunk) => Effect.succeed(`JA:${chunk}`),
      );
      const closed = yield* translateMarkdown(
        "const x = 1;\n```\n| a | b |\nRun `pnpm test` now.\n",
        { initialFence: opened.fence, direction: "en-to-ja" },
        (chunk) => Effect.succeed(`JA:${chunk}`),
      );

      expect(opened.fence).toStrictEqual(Option.some("```"));
      expect(closed.fence).toStrictEqual(Option.none());
      expect(closed.text).toBe("const x = 1;\n```\n| a | b |\nJA:Run `pnpm test` now.\n");
    }),
  );

  it.effect("falls back to original text when a unit translation fails", () =>
    Effect.gen(function* failureFallback() {
      const result = yield* translateMarkdown(
        "First line.\nSecond line.\n",
        { initialFence: Option.none(), direction: "en-to-ja" },
        (text) => {
          if (Str.includes("\n")(text) || Str.includes("Second")(text)) {
            return Effect.fail("boom");
          }
          return Effect.succeed(`JA(${text})`);
        },
      );

      expect(result.text).toBe("JA(First line.)\nSecond line.\n");
      expect(result.failed).toStrictEqual(["Second line."]);
    }),
  );
});

describe("markdown-chunks properties", () => {
  it.effect.prop(
    "always preserves fenced code blocks, table rows, and inline code spans",
    { prose: ProseSchema, code: CodeSchema, cell: CellSchema },
    ({ prose, code, cell }) =>
      Effect.gen(function* property() {
        const fence = `\`\`\`ts\nconst ${code} = 1;\n\`\`\`\n`;
        const table = `| ${cell} | val |\n`;
        const inlineSpan = `\`fn_${code}()\``;
        const input = `${fence}${table}${prose} ${inlineSpan} end.\n`;
        const result = yield* translateMarkdown(
          input,
          { initialFence: Option.none(), direction: "en-to-ja" },
          fakeTranslateBlock,
        );

        expect(result.text).toContain(fence);
        expect(result.text).toContain(table);
        expect(result.text).toContain(inlineSpan);
        expect(result.failed).toStrictEqual([]);
      }),
    { arbitrary: { seed: PROP_SEED, runs: PROP_RUNS } },
  );
});
