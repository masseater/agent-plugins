import { Array as Arr, Effect, FileSystem, Number as Num, Option, Path, pipe } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

import { inputError } from "./schema.ts";
import type { SarashinaError } from "./schema.ts";

/** @hime5 sarashina-equipment.hooks.lib.image-prep.min-pixels */
export const MIN_IMAGE_PIXELS = 50_176;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.max-pixels */
export const MAX_IMAGE_PIXELS = 2_304_000;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.max-aspect-ratio */
export const MAX_ASPECT_RATIO = 200;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.max-raw-bytes */
export const MAX_RAW_IMAGE_BYTES = 5_500_000;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.signature-at */
const SIGNATURE_AT = 0;

/** @hime5 sarashina-equipment.hooks.lib.image-prep.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 sarashina-equipment.hooks.lib.image-prep.success-code */
const SUCCESS_CODE = 0;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.adjacent-byte */
const ADJACENT_BYTE = 1;

/** @hime5 sarashina-equipment.hooks.lib.image-prep.smallest-side */
const SMALLEST_SIDE = 1;

/** @hime5 sarashina-equipment.hooks.lib.image-prep.shrink-step */
const SHRINK_STEP = 1;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.marker-size */
const MARKER_SIZE = 2;

/** @hime5 sarashina-equipment.hooks.lib.image-prep.shortest-segment */
const SHORTEST_SEGMENT = 2;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.segment-length-end */
const SEGMENT_LENGTH_END = 3;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.smallest-jpeg */
const SMALLEST_JPEG = 4;

/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-quality */
const JPEG_QUALITY = 4;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.height-at */
const HEIGHT_AT = 5;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.width-at */
const WIDTH_AT = 7;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.frame-header-size */
const FRAME_HEADER_SIZE = 9;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.png-min-header */
const PNG_MIN_HEADER = 24;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.ihdr-offset */
const IHDR_OFFSET = 12;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.png-width-offset */
const PNG_WIDTH_OFFSET = 16;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.png-height-offset */
const PNG_HEIGHT_OFFSET = 20;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-prefix */
const JPEG_PREFIX = 255;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-soi */
const JPEG_SOI = 216;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-eoi */
const JPEG_EOI = 217;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-sos */
const JPEG_SOS = 218;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-tem */
const JPEG_TEM = 0x01;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-rst-min */
const JPEG_RST_MIN = 208;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-rst-max */
const JPEG_RST_MAX = 216;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-sof0 */
const JPEG_SOF0 = 192;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-sof1 */
const JPEG_SOF1 = 193;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-sof2 */
const JPEG_SOF2 = 194;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-sof3 */
const JPEG_SOF3 = 195;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.png-sig */
const PNG_SIG: readonly number[] = [...new Uint8Array(Buffer.from("89504e470d0a1a0a", "hex"))];
/** @hime5 sarashina-equipment.hooks.lib.image-prep.ihdr-bytes */
const IHDR_BYTES: readonly number[] = [...new TextEncoder().encode("IHDR")];
/** @hime5 sarashina-equipment.hooks.lib.image-prep.jpeg-sof-markers */
const JPEG_SOF_MARKERS: ReadonlySet<number> = new Set([JPEG_SOF0, JPEG_SOF1, JPEG_SOF2, JPEG_SOF3]);

const inPixelBounds = Num.between({ minimum: MIN_IMAGE_PIXELS, maximum: MAX_IMAGE_PIXELS });
const inRestartBounds = Num.between({ minimum: JPEG_RST_MIN, maximum: JPEG_RST_MAX });

/** @hime5 sarashina-equipment.hooks.lib.image-prep.image-format */
export type ImageFormat = "png" | "jpeg";

/** @hime5 sarashina-equipment.hooks.lib.image-prep.image-info */
export interface ImageInfo {
  readonly format: ImageFormat;
  readonly width: number;
  readonly height: number;
  readonly pixels: number;
  readonly bytes: number;
}

/** @hime5 sarashina-equipment.hooks.lib.image-prep.image-evaluation */
export type ImageEvaluation =
  | { readonly kind: "ok"; readonly info: ImageInfo }
  | { readonly kind: "needs_resize"; readonly info: ImageInfo; readonly reason: string }
  | { readonly kind: "needs_convert"; readonly reason: string }
  | { readonly kind: "invalid"; readonly reason: string };

const matchesBytes = (bytes: Uint8Array, offset: number, expected: readonly number[]): boolean =>
  pipe(
    expected,
    Arr.every((value, idx) => bytes[offset + idx] === value),
  );

const isPng = (bytes: Uint8Array): boolean =>
  bytes.byteLength >= PNG_MIN_HEADER && matchesBytes(bytes, SIGNATURE_AT, PNG_SIG);

const readPngInfo = (bytes: Uint8Array): Option.Option<ImageInfo> => {
  if (!isPng(bytes) || !matchesBytes(bytes, IHDR_OFFSET, IHDR_BYTES)) {
    return Option.none();
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(PNG_WIDTH_OFFSET, false);
  const height = view.getUint32(PNG_HEIGHT_OFFSET, false);
  if (width === EMPTY_SIZE || height === EMPTY_SIZE) {
    return Option.none();
  }
  return Option.some({
    format: "png",
    width,
    height,
    pixels: width * height,
    bytes: bytes.byteLength,
  });
};

const isStandaloneMarker = (marker: number): boolean =>
  marker === JPEG_TEM || inRestartBounds(marker);

const nextJpegMarker = (
  bytes: Uint8Array,
  start: number,
): Option.Option<{ readonly offset: number; readonly marker: number }> => {
  let offset = start;
  while (offset + ADJACENT_BYTE < bytes.byteLength && bytes[offset] !== JPEG_PREFIX) {
    offset += ADJACENT_BYTE;
  }
  while (
    offset + ADJACENT_BYTE < bytes.byteLength &&
    bytes[offset + ADJACENT_BYTE] === JPEG_PREFIX
  ) {
    offset += ADJACENT_BYTE;
  }
  const markerOpt = Option.fromUndefinedOr(bytes[offset + ADJACENT_BYTE]);
  if (Option.isNone(markerOpt) || markerOpt.value === JPEG_EOI || markerOpt.value === JPEG_SOS) {
    return Option.none();
  }
  return Option.some({ offset, marker: markerOpt.value });
};

const readSofDimensions = (
  bytes: Uint8Array,
  view: DataView,
  offset: number,
): Option.Option<ImageInfo> => {
  if (offset + FRAME_HEADER_SIZE > bytes.byteLength) {
    return Option.none();
  }
  const height = view.getUint16(offset + HEIGHT_AT, false);
  const width = view.getUint16(offset + WIDTH_AT, false);
  if (width === EMPTY_SIZE || height === EMPTY_SIZE) {
    return Option.none();
  }
  return Option.some({
    format: "jpeg",
    width,
    height,
    pixels: width * height,
    bytes: bytes.byteLength,
  });
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.image-prep.jpeg-scan-step */
type JpegScanStep =
  | { readonly kind: "found"; readonly info: ImageInfo }
  | { readonly kind: "next"; readonly offset: number }
  | { readonly kind: "stop" };

const parseSizedSegment = (
  bytes: Uint8Array,
  view: DataView,
  markerInfo: Readonly<{ readonly offset: number; readonly marker: number }>,
): JpegScanStep => {
  if (markerInfo.offset + SEGMENT_LENGTH_END >= bytes.byteLength) {
    return { kind: "stop" };
  }
  const segLen = view.getUint16(markerInfo.offset + MARKER_SIZE, false);
  if (segLen < SHORTEST_SEGMENT) {
    return { kind: "stop" };
  }
  if (JPEG_SOF_MARKERS.has(markerInfo.marker)) {
    return Option.match(readSofDimensions(bytes, view, markerInfo.offset), {
      onNone: (): JpegScanStep => ({ kind: "stop" }),
      onSome: (info): JpegScanStep => ({ kind: "found", info }),
    });
  }
  return { kind: "next", offset: markerInfo.offset + MARKER_SIZE + segLen };
};

const stepJpegSegment = (bytes: Uint8Array, view: DataView, start: number): JpegScanStep => {
  const nextOpt = nextJpegMarker(bytes, start);
  if (Option.isNone(nextOpt)) {
    return { kind: "stop" };
  }
  if (isStandaloneMarker(nextOpt.value.marker)) {
    return { kind: "next", offset: nextOpt.value.offset + MARKER_SIZE };
  }
  return parseSizedSegment(bytes, view, nextOpt.value);
};

const isJpegHeader = (bytes: Uint8Array): boolean =>
  bytes.byteLength >= SMALLEST_JPEG &&
  bytes[SIGNATURE_AT] === JPEG_PREFIX &&
  bytes[ADJACENT_BYTE] === JPEG_SOI;

const scanJpegLoop = (bytes: Uint8Array, view: DataView): Option.Option<ImageInfo> => {
  let offset = MARKER_SIZE;
  while (offset + ADJACENT_BYTE < bytes.byteLength) {
    const step = stepJpegSegment(bytes, view, offset);
    if (step.kind === "found") {
      return Option.some(step.info);
    }
    if (step.kind === "stop") {
      return Option.none();
    }
    ({ offset } = step);
  }
  return Option.none();
};

const readJpegInfo = (bytes: Uint8Array): Option.Option<ImageInfo> => {
  if (!isJpegHeader(bytes)) {
    return Option.none();
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return scanJpegLoop(bytes, view);
};

/** @internal */
export const aspectRatioOf = (width: number, height: number): number =>
  Num.max(width / height, height / width);

const shrinkIntoMaxPixels = (
  initialWidth: number,
  initialHeight: number,
): { readonly width: number; readonly height: number } => {
  let targetW = initialWidth;
  let targetH = initialHeight;
  while (
    targetW * targetH > MAX_IMAGE_PIXELS &&
    (targetW > SMALLEST_SIDE || targetH > SMALLEST_SIDE)
  ) {
    if (targetW >= targetH && targetW > SMALLEST_SIDE) {
      targetW -= SHRINK_STEP;
    } else if (targetH > SMALLEST_SIDE) {
      targetH -= SHRINK_STEP;
    }
  }
  return { width: targetW, height: targetH };
};

const scaledDimensions = (
  width: number,
  height: number,
  pixels: number,
): { readonly width: number; readonly height: number } => {
  if (pixels < MIN_IMAGE_PIXELS) {
    const scaleUp = Math.sqrt(MIN_IMAGE_PIXELS / pixels);
    return {
      width: Num.max(SMALLEST_SIDE, Math.ceil(width * scaleUp)),
      height: Num.max(SMALLEST_SIDE, Math.ceil(height * scaleUp)),
    };
  }
  const scaleDown = Math.sqrt(MAX_IMAGE_PIXELS / pixels);
  return {
    width: Num.max(SMALLEST_SIDE, Math.floor(width * scaleDown)),
    height: Num.max(SMALLEST_SIDE, Math.floor(height * scaleDown)),
  };
};

const isFittedValid = (fitted: { readonly width: number; readonly height: number }): boolean =>
  inPixelBounds(fitted.width * fitted.height) &&
  aspectRatioOf(fitted.width, fitted.height) <= MAX_ASPECT_RATIO;

/** @internal */
export const computeTargetDimensions = (
  width: number,
  height: number,
): Option.Option<{ readonly width: number; readonly height: number }> => {
  if (
    width <= EMPTY_SIZE ||
    height <= EMPTY_SIZE ||
    aspectRatioOf(width, height) > MAX_ASPECT_RATIO
  ) {
    return Option.none();
  }
  const pixels = width * height;
  if (inPixelBounds(pixels)) {
    return Option.some({ width, height });
  }
  const scaled = scaledDimensions(width, height, pixels);
  const fitted = shrinkIntoMaxPixels(scaled.width, scaled.height);
  if (!isFittedValid(fitted)) {
    return Option.none();
  }
  return Option.some(fitted);
};

const resizeReasonOf = (info: ImageInfo): Option.Option<string> => {
  if (info.pixels < MIN_IMAGE_PIXELS) {
    return Option.some(`Pixel count ${info.pixels} is below minimum ${MIN_IMAGE_PIXELS}`);
  }
  if (info.pixels > MAX_IMAGE_PIXELS) {
    return Option.some(`Pixel count ${info.pixels} exceeds maximum ${MAX_IMAGE_PIXELS}`);
  }
  if (info.bytes > MAX_RAW_IMAGE_BYTES) {
    return Option.some(`Byte size ${info.bytes} exceeds safe raw limit ${MAX_RAW_IMAGE_BYTES}`);
  }
  return Option.none();
};

/** @internal */
export const evaluateImage = (bytes: Uint8Array): ImageEvaluation => {
  const infoOpt = Option.orElse(readPngInfo(bytes), () => readJpegInfo(bytes));
  if (Option.isNone(infoOpt)) {
    return { kind: "needs_convert", reason: "Image is not a compliant PNG or JPEG" };
  }
  const info = infoOpt.value;
  if (aspectRatioOf(info.width, info.height) > MAX_ASPECT_RATIO) {
    return {
      kind: "invalid",
      reason: `Aspect ratio ${info.width}:${info.height} exceeds ${MAX_ASPECT_RATIO}:1 limit`,
    };
  }
  return Option.match(resizeReasonOf(info), {
    onNone: (): ImageEvaluation => ({ kind: "ok", info }),
    onSome: (reason): ImageEvaluation => ({ kind: "needs_resize", info, reason }),
  });
};

const toDataUrl = (format: ImageFormat, bytes: Uint8Array): string => {
  const base64 = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("base64");
  return `data:image/${format};base64,${base64}`;
};

const ffmpegArgsFor = (
  inputPath: string,
  outPath: string,
  targetSize: Option.Option<{ readonly width: number; readonly height: number }>,
): readonly string[] => {
  const base = ["-y", "-i", inputPath];
  const scale = Option.match(targetSize, {
    onNone: (): readonly string[] => [],
    onSome: (size) => ["-vf", `scale=${size.width}:${size.height}`],
  });
  return [...base, ...scale, "-q:v", String(JPEG_QUALITY), outPath];
};

const readAndCheckPrepared = Effect.fn(function* readAndCheckPrepared(outPath: string) {
  const fs = yield* FileSystem.FileSystem;
  const bytes = yield* fs
    .readFile(outPath)
    .pipe(Effect.mapError((cause) => inputError(`Failed to read resized image: ${String(cause)}`)));
  const recheck = evaluateImage(bytes);
  if (recheck.kind !== "ok") {
    return yield* inputError(`Prepared image still violates constraints: ${recheck.reason}`);
  }
  return toDataUrl(recheck.info.format, bytes);
});

const convertWithFfmpeg = Effect.fn(function* convertWithFfmpeg(
  inputPath: string,
  targetSize: Option.Option<{ readonly width: number; readonly height: number }>,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const tempDir = yield* fs.makeTempDirectoryScoped({ prefix: "sarashina-img-" });
  const outPath = path.join(tempDir, "prepared.jpg");
  const exit = yield* spawner
    .exitCode(ChildProcess.make("ffmpeg", ffmpegArgsFor(inputPath, outPath, targetSize)))
    .pipe(
      Effect.mapError((cause) =>
        inputError(`ffmpeg is required to resize or convert this image: ${String(cause)}`),
      ),
    );
  if (exit !== SUCCESS_CODE) {
    return yield* inputError(`ffmpeg failed with exit code ${exit}`);
  }
  return yield* readAndCheckPrepared(outPath);
});

const resolveTargetSize = (
  evaluation: ImageEvaluation,
): Effect.Effect<
  Option.Option<{ readonly width: number; readonly height: number }>,
  SarashinaError
> => {
  if (evaluation.kind === "needs_resize") {
    const size = computeTargetDimensions(evaluation.info.width, evaluation.info.height);
    if (Option.isNone(size)) {
      return Effect.fail(
        inputError(
          `Cannot resize image ${evaluation.info.width}x${evaluation.info.height} into API constraints`,
        ),
      );
    }
    return Effect.succeed(size);
  }
  return Effect.succeed(Option.none<{ readonly width: number; readonly height: number }>());
};

/** @internal */
export const prepareImageDataUrl = Effect.fn(function* prepareImageDataUrl(filePath: string) {
  const fs = yield* FileSystem.FileSystem;
  const bytes = yield* fs
    .readFile(filePath)
    .pipe(
      Effect.mapError((cause) => inputError(`Cannot read image ${filePath}: ${String(cause)}`)),
    );
  const evaluation = evaluateImage(bytes);
  if (evaluation.kind === "ok") {
    return toDataUrl(evaluation.info.format, bytes);
  }
  if (evaluation.kind === "invalid") {
    return yield* inputError(evaluation.reason);
  }
  const targetSize = yield* resolveTargetSize(evaluation);
  return yield* convertWithFfmpeg(filePath, targetSize);
}, Effect.scoped);
