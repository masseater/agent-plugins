import { findPackageJSON } from "node:module";
import { pathToFileURL } from "node:url";

import { Array as Arr, Effect, FileSystem, Option, Path, Schema, String as Str } from "effect";

import { packUnserved } from "./files.ts";
import type { Vite } from "./vite.ts";
import { ViteFailed, projectVite, viteCall } from "./vite.ts";

/** @hime5 cogload.tuning-page.build.page-name */
const PAGE_NAME = "tuning-page.html";
/** @hime5 cogload.tuning-page.build.page-id */
const PAGE_ID = /[\\/]tuning-page\.html$/u;
/** @hime5 cogload.tuning-page.build.output */
const OUTPUT = {
  entryFileNames: "[name].js",
  chunkFileNames: "[name].js",
  assetFileNames: "[name][extname]",
};

const taggedError = Schema.TaggedError;

export class ProjectMissing extends taggedError<
  ProjectMissing,
  { readonly brand: unique symbol }
>()("ProjectMissing", { definition: Schema.String }) {}

const quoted = Schema.encodeEffect(Schema.fromJsonString(Schema.String));

const projectOf = Effect.fn(function* projectOf(definition: string) {
  const path = yield* Path.Path;
  const manifest = yield* Effect.try({
    try: () => Option.fromUndefinedOr(findPackageJSON(pathToFileURL(definition))),
    catch: () => ProjectMissing.make({ definition }),
  });
  if (Option.isNone(manifest)) {
    return yield* ProjectMissing.make({ definition });
  }
  return path.dirname(manifest.value);
});

const panelFor = Effect.fn(function* panelFor(definition: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const panel = yield* fs.readFileString(path.join(import.meta.dirname, "../assets/panel.html"));
  const specifier = yield* quoted(definition);
  return Str.replace('"__DEFINITION__"', specifier)(panel);
});

/** @hime5 cogload.tuning-page.build.page-hook */
interface PageHook {
  readonly filter: { readonly id: RegExp };
  readonly handler: () => string;
}

/** @hime5 cogload.tuning-page.build.page-plugin */
interface PagePlugin {
  readonly name: string;
  readonly enforce: "pre";
  readonly resolveId: PageHook;
  readonly load: PageHook;
}

const pagePlugin = (entry: string, html: string): PagePlugin => ({
  name: "tuning-page",
  enforce: "pre",
  resolveId: { filter: { id: PAGE_ID }, handler: () => entry },
  load: { filter: { id: PAGE_ID }, handler: () => html },
});

const nameUnserved = Effect.fn(function* nameUnserved(pageDir: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const names = yield* packUnserved(pageDir);
  const written = yield* Effect.forEach(names, (name) => quoted(name), { concurrency: 1 });
  const built = path.join(pageDir, PAGE_NAME);
  const html = yield* fs.readFileString(built);
  yield* fs.writeFileString(
    path.join(pageDir, "index.html"),
    Str.replace('"__PACKED__"', Arr.join(written, ", "))(html),
  );
  yield* fs.remove(built);
});

const serve = Effect.fn(function* serve(vite: Vite, root: string, outDir: string) {
  const server = yield* Effect.acquireRelease(
    viteCall(() =>
      vite.preview({ root, logLevel: "error", build: { outDir }, preview: { open: false } }),
    ),
    (running) => viteCall(() => running.close()).pipe(Effect.ignore()),
  );
  const url = Option.fromNullOr(server.resolvedUrls).pipe(
    Option.flatMap(({ local }) => Arr.head(local)),
  );
  return yield* Effect.fromOption(url).pipe(
    Effect.mapError(() => ViteFailed.make({ reason: "vite preview did not print a local URL" })),
  );
});

/** @internal */
export const buildPage = Effect.fn(function* buildPage(definition: string, outDir: string) {
  const path = yield* Path.Path;
  const root = yield* projectOf(definition);
  const vite = yield* projectVite(root);
  const html = yield* panelFor(definition);
  const input = path.join(root, PAGE_NAME);
  yield* viteCall(() =>
    vite.build({
      root,
      base: "./",
      logLevel: "error",
      plugins: [pagePlugin(input, html)],
      build: {
        target: "esnext",
        outDir,
        emptyOutDir: true,
        rolldownOptions: { input, output: OUTPUT },
      },
      worker: { format: "es", rolldownOptions: { output: OUTPUT } },
    }),
  );
  yield* nameUnserved(outDir);
  return yield* serve(vite, root, outDir);
});
