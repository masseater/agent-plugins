import { Console, Effect, FileSystem, Path } from "effect";
import { Argument, Command, Flag } from "effect/cli";

import { FORMAT, FORMATS, THEMES } from "#/figure/request/index.ts";
import type { Format } from "#/figure/request/index.ts";
import { attempt } from "#/render-error/index.ts";

import { renderFigure } from "./render.ts";

/** @hime5 agent-visualize.figure.cli.default-format */
const DEFAULT_FORMAT: Format = FORMAT.svg;

/** @hime5 agent-visualize.figure.cli.sequential */
const SEQUENTIAL = { concurrency: 1 } as const;

const writeFigures = Effect.fn(function* writeFigures(input: {
  readonly file: string;
  readonly format: Format;
}) {
  const path = yield* Path.Path;
  const fileSystem = yield* FileSystem.FileSystem;
  const { file, format } = input;
  const stem = path.join(path.dirname(file), path.basename(file, path.extname(file)));
  yield* Effect.forEach(
    THEMES,
    (theme) =>
      Effect.gen(function* writeFigure() {
        const output = yield* attempt(() => renderFigure({ file, theme, format }));
        const target = `${stem}.${theme}.${format}`;
        yield* fileSystem.writeFile(target, output);
        yield* Console.log(target);
      }),
    SEQUENTIAL,
  );
});

/**
 * @hime5 agent-visualize.figure.cli.figure-command
 * @internal
 */
export const figure = Command.make(
  "figure",
  {
    file: Argument.String("file").pipe(Argument.withDescription("The draft to draw")),
    format: Flag.Literals("format", FORMATS).pipe(
      Flag.withDescription("The file format to write"),
      Flag.withDefault(DEFAULT_FORMAT),
    ),
  },
  writeFigures,
).pipe(Command.withDescription("Draws a figure next to its draft, once for each theme"));
