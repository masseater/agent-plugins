import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import {
  Effect,
  FileSystem,
  Layer,
  Number as Num,
  Option,
  Path,
  PlatformError,
  Schema,
  String as Str,
} from "effect";
import { ChildProcessSpawner } from "effect/process";

import {
  MAX_IMAGE_PIXELS,
  MIN_IMAGE_PIXELS,
  computeTargetDimensions,
  evaluateImage,
  prepareImageDataUrl,
} from "./image-prep.ts";
import { SarashinaError } from "./schema.ts";

/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.png-header-size */
const PNG_HEADER_SIZE = 24;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.png-sig */
const PNG_SIG = new Uint8Array(Buffer.from("89504e470d0a1a0a", "hex"));
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.ihdr */
const IHDR = new TextEncoder().encode("IHDR");
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.ihdr-len-offset */
const IHDR_LEN_OFFSET = 8;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.ihdr-len */
const IHDR_LEN = 13;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.ihdr-offset */
const IHDR_OFFSET = 12;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.width-offset */
const WIDTH_OFFSET = 16;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.height-offset */
const HEIGHT_OFFSET = 20;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.start-offset */
const START_OFFSET = 0;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.thin-height */
const THIN_HEIGHT = 1;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.jpeg-size */
const JPEG_SIZE = 17;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.jpeg-height-offset */
const JPEG_HEIGHT_OFFSET = 7;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.jpeg-width-offset */
const JPEG_WIDTH_OFFSET = 9;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.jpeg-header */
const JPEG_HEADER = new Uint8Array(Buffer.from("ffd8ffc0000b08", "hex"));
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.jpeg-tail */
const JPEG_TAIL = new Uint8Array(Buffer.from("01011100ffd9", "hex"));
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.jpeg-tail-offset */
const JPEG_TAIL_OFFSET = 11;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-223 */
const DIM_223 = 223;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-224 */
const DIM_224 = 224;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-225 */
const DIM_225 = 225;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-1600 */
const DIM_1600 = 1600;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-1601 */
const DIM_1601 = 1601;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-1440 */
const DIM_1440 = 1440;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-3200 */
const DIM_3200 = 3200;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-2880 */
const DIM_2880 = 2880;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-4000 */
const DIM_4000 = 4000;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-4020 */
const DIM_4020 = 4020;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-20 */
const DIM_20 = 20;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.dim-100 */
const DIM_100 = 100;
/** @hime5 sarashina-equipment.hooks.lib.image-prep.test.over-max-pixels */
const OVER_MAX_PIXELS = 2_304_001;

const inPixelBounds = Num.between({ minimum: MIN_IMAGE_PIXELS, maximum: MAX_IMAGE_PIXELS });

const makePng = (width: number, height: number): Uint8Array => {
  const bytes = new Uint8Array(PNG_HEADER_SIZE);
  bytes.set(PNG_SIG, START_OFFSET);
  const view = new DataView(bytes.buffer);
  view.setUint32(IHDR_LEN_OFFSET, IHDR_LEN, false);
  bytes.set(IHDR, IHDR_OFFSET);
  view.setUint32(WIDTH_OFFSET, width, false);
  view.setUint32(HEIGHT_OFFSET, height, false);
  return bytes;
};

const makeJpeg = (width: number, height: number): Uint8Array => {
  const bytes = new Uint8Array(JPEG_SIZE);
  bytes.set(JPEG_HEADER, START_OFFSET);
  const view = new DataView(bytes.buffer);
  view.setUint16(JPEG_HEIGHT_OFFSET, height, false);
  view.setUint16(JPEG_WIDTH_OFFSET, width, false);
  bytes.set(JPEG_TAIL, JPEG_TAIL_OFFSET);
  return bytes;
};

const makeFakeSpawner = (
  onInvoke: () => void,
): Layer.Layer<ChildProcessSpawner.ChildProcessSpawner> =>
  Layer.succeed(
    ChildProcessSpawner.ChildProcessSpawner,
    ChildProcessSpawner.make(() => {
      onInvoke();
      return Effect.fail(
        PlatformError.badArgument({
          module: "ChildProcess",
          method: "spawn",
          description: "mocked ffmpeg failure",
        }),
      );
    }),
  );

const pixelsInBounds = (
  dim: Option.Option<{ readonly width: number; readonly height: number }>,
): boolean => Option.exists(dim, ({ width, height }) => inPixelBounds(width * height));

const writeFixtures = Effect.fn(function* writeFixtures() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: "sarashina-img-test-" });
  const okFile = path.join(dir, "ok.png");
  const smallFile = path.join(dir, "small.png");
  yield* fs.writeFile(okFile, makePng(DIM_224, DIM_224));
  yield* fs.writeFile(smallFile, makePng(DIM_100, DIM_100));
  return { okFile, smallFile };
});

layer(nodeServices)("image-prep", (it) => {
  it("evaluates PNG and JPEG pixel boundaries 50175 / 50176 / 2304000 / 2304001", () => {
    expect(evaluateImage(makePng(DIM_223, DIM_225)).kind).toBe("needs_resize");
    expect(evaluateImage(makePng(DIM_224, DIM_224)).kind).toBe("ok");
    expect(evaluateImage(makeJpeg(DIM_1600, DIM_1440)).kind).toBe("ok");
    expect(evaluateImage(makePng(OVER_MAX_PIXELS, THIN_HEIGHT)).kind).toBe("invalid");
    expect(evaluateImage(makePng(DIM_1601, DIM_1440)).kind).toBe("needs_resize");
  });

  it("enforces aspect ratio and scales oversized/tiny dimensions", () => {
    expect(evaluateImage(makePng(DIM_4000, DIM_20)).kind).toBe("ok");
    expect(evaluateImage(makePng(DIM_4020, DIM_20)).kind).toBe("invalid");
    expect(Option.isSome(computeTargetDimensions(DIM_4000, DIM_20))).toBe(true);
    expect(Option.isNone(computeTargetDimensions(DIM_4020, DIM_20))).toBe(true);
    expect(pixelsInBounds(computeTargetDimensions(DIM_3200, DIM_2880))).toBe(true);
    expect(pixelsInBounds(computeTargetDimensions(DIM_100, DIM_100))).toBe(true);
  });

  it.effect("returns data URL directly for compliant PNG and invokes ffmpeg otherwise", () => {
    let invoked = false;
    const spawner = makeFakeSpawner(() => {
      invoked = true;
    });
    return Effect.gen(function* prepare() {
      const { okFile, smallFile } = yield* writeFixtures();
      const url = yield* prepareImageDataUrl(okFile);
      const beforeResize = invoked;
      const err = yield* Effect.flip(prepareImageDataUrl(smallFile));

      expect(Str.startsWith("data:image/png;base64,")(url)).toBe(true);
      expect(beforeResize).toBe(false);
      expect(invoked).toBe(true);
      expect(Schema.is(SarashinaError)(err) && err.kind === "input").toBe(true);
    }).pipe(Effect.provide([spawner]));
  });
});
