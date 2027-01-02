import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Option, String as Str } from "effect";

import {
  MAX_KEYWORDS,
  MAX_KEYWORD_CODEPOINTS,
  inspectWavHeader,
  parseKeywordList,
  validateKeywordsAndReadings,
} from "./audio-prep.ts";

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.riff-mark-at */
const RIFF_MARK_AT = 0;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.head-index */
const HEAD_INDEX = 0;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.unusable-threshold */
const UNUSABLE_THRESHOLD = 0;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.pcm-format */
const PCM_FORMAT = 1;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.mono */
const MONO = 1;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.unit-amount */
const UNIT_AMOUNT = 1;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.excess */
const EXCESS = 1;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.stereo */
const STEREO = 2;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.float-format */
const FLOAT_FORMAT = 3;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.riff-size-at */
const RIFF_SIZE_AT = 4;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.bits-per-byte */
const BITS_PER_BYTE = 8;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.wave-mark-at */
const WAVE_MARK_AT = 8;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.truncated-size */
const TRUNCATED_SIZE = 10;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.twelve */
const TWELVE = 12;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.sixteen */
const SIXTEEN = 16;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.twenty */
const TWENTY = 20;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.twenty-two */
const TWENTY_TWO = 22;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.twenty-four */
const TWENTY_FOUR = 24;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.twenty-eight */
const TWENTY_EIGHT = 28;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.thirty-two */
const THIRTY_TWO = 32;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.thirty-four */
const THIRTY_FOUR = 34;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.thirty-six */
const THIRTY_SIX = 36;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.forty */
const FORTY = 40;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.header-size */
const HEADER_SIZE = 44;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.sample-rate-16k */
const SAMPLE_RATE_16K = 16_000;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.sample-rate-44k */
const SAMPLE_RATE_44K = 44_100;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.data-min-ok */
const DATA_MIN_OK = 3200;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.data-min-bad */
const DATA_MIN_BAD = 3198;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.data-default */
const DATA_DEFAULT = 32_000;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.data-max-ok */
const DATA_MAX_OK = 1_920_000;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.data-max-bad */
const DATA_MAX_BAD = 1_920_002;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.threshold-half */
const THRESHOLD_HALF = 0.5;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.threshold-quarter */
const THRESHOLD_QUARTER = 0.25;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.test.threshold-over */
const THRESHOLD_OVER = 1.1;

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.audio-prep-test.wav-options */
interface WavOptions {
  readonly format?: number;
  readonly channels?: number;
  readonly sampleRate?: number;
  readonly bitsPerSample?: number;
  readonly dataBytes?: number;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.audio-prep-test.resolved-fmt */
interface ResolvedFmt {
  readonly format: number;
  readonly channels: number;
  readonly sampleRate: number;
  readonly bitsPerSample: number;
}

const resolveFmt = (options: WavOptions): ResolvedFmt => ({
  format: Option.getOrElse(Option.fromUndefinedOr(options.format), () => PCM_FORMAT),
  channels: Option.getOrElse(Option.fromUndefinedOr(options.channels), () => MONO),
  sampleRate: Option.getOrElse(Option.fromUndefinedOr(options.sampleRate), () => SAMPLE_RATE_16K),
  bitsPerSample: Option.getOrElse(Option.fromUndefinedOr(options.bitsPerSample), () => SIXTEEN),
});

const writeFmtFields = (view: DataView, options: WavOptions): void => {
  const fmt = resolveFmt(options);
  const byteWidth = fmt.bitsPerSample / BITS_PER_BYTE;
  view.setUint32(SIXTEEN, SIXTEEN, true);
  view.setUint16(TWENTY, fmt.format, true);
  view.setUint16(TWENTY_TWO, fmt.channels, true);
  view.setUint32(TWENTY_FOUR, fmt.sampleRate, true);
  view.setUint32(TWENTY_EIGHT, fmt.sampleRate * fmt.channels * byteWidth, true);
  view.setUint16(THIRTY_TWO, fmt.channels * byteWidth, true);
  view.setUint16(THIRTY_FOUR, fmt.bitsPerSample, true);
};

const writeRiffChunks = (bytes: Uint8Array, view: DataView, dataBytes: number): void => {
  const encoder = new TextEncoder();
  bytes.set(encoder.encode("RIFF"), RIFF_MARK_AT);
  view.setUint32(RIFF_SIZE_AT, THIRTY_SIX + dataBytes, true);
  bytes.set(encoder.encode("WAVE"), WAVE_MARK_AT);
  bytes.set(encoder.encode("fmt "), TWELVE);
  bytes.set(encoder.encode("data"), THIRTY_SIX);
  view.setUint32(FORTY, dataBytes, true);
};

const makeWav = (options: WavOptions): Uint8Array => {
  const dataBytes = Option.getOrElse(Option.fromUndefinedOr(options.dataBytes), () => DATA_DEFAULT);
  const bytes = new Uint8Array(HEADER_SIZE + dataBytes);
  const view = new DataView(bytes.buffer);
  writeRiffChunks(bytes, view, dataBytes);
  writeFmtFields(view, options);
  return bytes;
};

describe("audio-prep WAV inspection", () => {
  it("accepts 16kHz mono 16bit PCM WAV within 0.1s..60s and rejects invalid ones", () => {
    expect(inspectWavHeader(makeWav({ dataBytes: DATA_MIN_OK })).valid).toBe(true);
    expect(inspectWavHeader(makeWav({ dataBytes: DATA_MIN_BAD })).valid).toBe(false);
    expect(inspectWavHeader(makeWav({ dataBytes: DATA_MAX_OK })).valid).toBe(true);
    expect(inspectWavHeader(makeWav({ dataBytes: DATA_MAX_BAD })).valid).toBe(false);
    expect(inspectWavHeader(makeWav({ channels: STEREO })).valid).toBe(false);
    expect(inspectWavHeader(makeWav({ sampleRate: SAMPLE_RATE_44K })).valid).toBe(false);
    expect(inspectWavHeader(makeWav({ format: FLOAT_FORMAT })).valid).toBe(false);
    expect(inspectWavHeader(new Uint8Array(TRUNCATED_SIZE)).valid).toBe(false);
  });
});

describe("audio-prep keyword parsing and count bounds", () => {
  it("parses JSON arrays and comma/newline lists", () => {
    expect(parseKeywordList('["Sarashina", "音声認識"]')).toStrictEqual(["Sarashina", "音声認識"]);
    expect(parseKeywordList("a, b\nc")).toStrictEqual(["a", "b", "c"]);
  });

  it.effect("enforces 200 keywords and 64 code point bounds", () =>
    Effect.gen(function* keywordBounds() {
      const ok = yield* validateKeywordsAndReadings(
        Arr.makeBy(MAX_KEYWORDS, (idx) => `k${idx}`),
        [],
        UNIT_AMOUNT,
      );
      const tooMany = yield* Effect.flip(
        validateKeywordsAndReadings(
          Arr.makeBy(MAX_KEYWORDS + EXCESS, (idx) => `k${idx}`),
          [],
          THRESHOLD_HALF,
        ),
      );
      const okLen = yield* validateKeywordsAndReadings(
        [Str.repeat(MAX_KEYWORD_CODEPOINTS)("a")],
        [],
        THRESHOLD_HALF,
      );
      const firstLen = Option.map(Arr.get(okLen.keywords, HEAD_INDEX), (item) => item.length);
      const tooLong = yield* Effect.flip(
        validateKeywordsAndReadings(
          [Str.repeat(MAX_KEYWORD_CODEPOINTS + EXCESS)("a")],
          [],
          THRESHOLD_HALF,
        ),
      );

      expect(ok.keywords).toHaveLength(MAX_KEYWORDS);
      expect(tooMany.kind).toBe("input");
      expect(firstLen).toStrictEqual(Option.some(MAX_KEYWORD_CODEPOINTS));
      expect(tooLong.kind).toBe("input");
    }),
  );
});

describe("audio-prep readings and thresholds", () => {
  it.effect("enforces katakana readings, count match, and threshold (0, 1]", () =>
    Effect.gen(function* readingBounds() {
      const validReadings = yield* validateKeywordsAndReadings(
        ["Sarashina", "音声認識"],
        ["サラシナ", "オンセイ・ニンシキ ー"],
        THRESHOLD_QUARTER,
      );
      const badReading = yield* Effect.flip(
        validateKeywordsAndReadings(["Sarashina"], ["さらしな"], THRESHOLD_HALF),
      );
      const mismatch = yield* Effect.flip(
        validateKeywordsAndReadings(["a", "b"], ["ア"], THRESHOLD_HALF),
      );
      const zeroThreshold = yield* Effect.flip(
        validateKeywordsAndReadings(["a"], [], UNUSABLE_THRESHOLD),
      );
      const overThreshold = yield* Effect.flip(
        validateKeywordsAndReadings(["a"], [], THRESHOLD_OVER),
      );

      expect(validReadings.keywordReadings).toStrictEqual(["サラシナ", "オンセイ・ニンシキ ー"]);
      expect(badReading.kind).toBe("input");
      expect(mismatch.kind).toBe("input");
      expect(zeroThreshold.kind).toBe("input");
      expect(overThreshold.kind).toBe("input");
    }),
  );
});
