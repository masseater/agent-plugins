import { Array as Arr, Number as Num, Option, String as Str, pipe } from "effect";

/** @hime5 cogload.landing-page.color.rgba */
export interface Rgba {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
  readonly alpha: number;
}

/** @hime5 cogload.landing-page.color.no-length */
const NO_LENGTH = 0;

/** @hime5 cogload.landing-page.color.start-offset */
const START_OFFSET = 0;

/** @hime5 cogload.landing-page.color.red-index */
const RED_INDEX = 0;

/** @hime5 cogload.landing-page.color.darkest */
const DARKEST = 0;

/** @hime5 cogload.landing-page.color.transparent */
const TRANSPARENT = 0;
/** @hime5 cogload.landing-page.color.opaque */
const OPAQUE = 1;

/** @hime5 cogload.landing-page.color.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 cogload.landing-page.color.green-index */
const GREEN_INDEX = 1;
/** @hime5 cogload.landing-page.color.blue-index */
const BLUE_INDEX = 2;

/** @hime5 cogload.landing-page.color.hex-digits */
const HEX_DIGITS = 2;
/** @hime5 cogload.landing-page.color.color-channels */
const COLOR_CHANNELS = 3;

/** @hime5 cogload.landing-page.color.alpha-index */
const ALPHA_INDEX = 3;
/** @hime5 cogload.landing-page.color.hex-radix */
const HEX_RADIX = 16;
/** @hime5 cogload.landing-page.color.percent */
const PERCENT = 100;
/** @hime5 cogload.landing-page.color.max-byte */
const MAX_BYTE = 255;
/** @hime5 cogload.landing-page.color.srgb-threshold */
const SRGB_THRESHOLD = 0.03928;
/** @hime5 cogload.landing-page.color.srgb-low-div */
const SRGB_LOW_DIV = 12.92;
/** @hime5 cogload.landing-page.color.srgb-offset */
const SRGB_OFFSET = 0.055;
/** @hime5 cogload.landing-page.color.srgb-scale */
const SRGB_SCALE = 1.055;
/** @hime5 cogload.landing-page.color.srgb-gamma */
const SRGB_GAMMA = 2.4;
/** @hime5 cogload.landing-page.color.lum-r */
const LUM_R = 0.2126;
/** @hime5 cogload.landing-page.color.lum-g */
const LUM_G = 0.7152;
/** @hime5 cogload.landing-page.color.lum-b */
const LUM_B = 0.0722;
/** @hime5 cogload.landing-page.color.lum-offset */
const LUM_OFFSET = 0.05;

/** @hime5 cogload.landing-page.color.white */
export const WHITE: Rgba = { red: MAX_BYTE, green: MAX_BYTE, blue: MAX_BYTE, alpha: OPAQUE };

export const cssPx = (raw: string, fallback = NO_LENGTH): number => {
  const cleaned = pipe(raw, Str.trim, Str.toLowerCase, Str.replace("px", ""), Str.trim);
  if (Str.isEmpty(cleaned)) {
    return fallback;
  }
  return Option.getOrElse(Num.parse(cleaned), () => fallback);
};

const parseAlpha = (raw: Option.Option<string>): Option.Option<number> =>
  Option.match(raw, {
    onNone: () => Option.some(OPAQUE),
    onSome: (text) => {
      if (Str.endsWith("%")(text)) {
        const body = Str.trim(Str.replace("%", "")(text));
        return Option.map(Num.parse(body), (pct) => pct / PERCENT);
      }
      return Num.parse(text);
    },
  });

const parseChannel = (parts: readonly string[], index: number): Option.Option<number> =>
  Option.flatMap(Arr.get(parts, index), Num.parse);

const rgbPartsOf = (raw: string): Option.Option<readonly string[]> => {
  const open = Str.indexOf("(")(raw);
  const close = Str.lastIndexOf(")")(raw);
  if (Option.isNone(open) || Option.isNone(close) || close.value <= open.value) {
    return Option.none();
  }
  const prefix = pipe(Str.slice(START_OFFSET, open.value)(raw), Str.trim, Str.toLowerCase);
  if (prefix !== "rgb" && prefix !== "rgba") {
    return Option.none();
  }
  const tokens = pipe(
    Str.slice(open.value + ADJACENT_OFFSET, close.value)(raw),
    Str.replaceAll("/", ","),
    Str.split(","),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
  );
  return Option.liftPredicate(tokens, (list) => list.length >= COLOR_CHANNELS);
};

export const parseRgba = (raw: string): Option.Option<Rgba> =>
  pipe(
    rgbPartsOf(raw),
    Option.flatMap((parts) =>
      Option.all({
        red: parseChannel(parts, RED_INDEX),
        green: parseChannel(parts, GREEN_INDEX),
        blue: parseChannel(parts, BLUE_INDEX),
        alpha: parseAlpha(Arr.get(parts, ALPHA_INDEX)),
      }),
    ),
  );

const hexByte = (channel: number): string => {
  const clamped = Num.clamp(Math.round(channel), { minimum: DARKEST, maximum: MAX_BYTE });
  return Str.padStart(HEX_DIGITS, "0")(clamped.toString(HEX_RADIX));
};

export const toHex = (color: Rgba): string =>
  `#${hexByte(color.red)}${hexByte(color.green)}${hexByte(color.blue)}`;

export const blendRgba = (fg: Rgba, bg: Rgba): Rgba => {
  const alpha = fg.alpha + bg.alpha * (OPAQUE - fg.alpha);
  if (alpha <= TRANSPARENT) {
    return WHITE;
  }
  const keep = bg.alpha * (OPAQUE - fg.alpha);
  return {
    red: (fg.red * fg.alpha + bg.red * keep) / alpha,
    green: (fg.green * fg.alpha + bg.green * keep) / alpha,
    blue: (fg.blue * fg.alpha + bg.blue * keep) / alpha,
    alpha,
  };
};

export const compositeLayers = (topToBottom: readonly Rgba[]): Rgba => {
  let acc = WHITE;
  for (const layer of Arr.reverse(topToBottom)) {
    acc = blendRgba(layer, acc);
  }
  return acc;
};

const linearChannel = (channel: number): number => {
  const scaled = channel / MAX_BYTE;
  if (scaled <= SRGB_THRESHOLD) {
    return scaled / SRGB_LOW_DIV;
  }
  return ((scaled + SRGB_OFFSET) / SRGB_SCALE) ** SRGB_GAMMA;
};

const luminance = (color: Rgba): number =>
  LUM_R * linearChannel(color.red) +
  LUM_G * linearChannel(color.green) +
  LUM_B * linearChannel(color.blue);

export const contrastRatio = (fg: Rgba, bg: Rgba): number => {
  const composited = blendRgba(fg, bg);
  const lum1 = luminance(composited);
  const lum2 = luminance(bg);
  return (Math.max(lum1, lum2) + LUM_OFFSET) / (Math.min(lum1, lum2) + LUM_OFFSET);
};
