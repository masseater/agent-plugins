import { fileURLToPath } from "node:url";

import { Context, Effect, Layer, Option } from "effect";
import { Language, Parser } from "web-tree-sitter";
import type { Node, Tree } from "web-tree-sitter";

import type { Mode } from "./types.ts";

export type LanguageName = Exclude<Mode, "typescript" | "text">;

type Reader<Value> = (root: Node, language: Language) => Effect.Effect<Option.Option<Value>>;

/** @hime5 cc-jev-pruner.jevgrep-tree.parsers-shape */
export interface ParsersShape {
  readonly parse: <Value>(
    language: LanguageName,
    source: string,
    read: Reader<Value>,
  ) => Effect.Effect<Option.Option<Value>>;
}

export class Parsers extends Context.Service<Parsers, ParsersShape>()(
  "cc-jev-pruner/jevgrep/parsers",
) {}

const WASM: Readonly<Record<LanguageName, () => string>> = {
  python: () => fileURLToPath(import.meta.resolve("tree-sitter-python/tree-sitter-python.wasm")),
  go: () => fileURLToPath(import.meta.resolve("tree-sitter-go/tree-sitter-go.wasm")),
  rust: () => fileURLToPath(import.meta.resolve("tree-sitter-rust/tree-sitter-rust.wasm")),
};

const wasmOf = (language: LanguageName): string => WASM[language]();

const loader = Effect.fn(function* loader(language: LanguageName) {
  return yield* Effect.cached(Effect.promise(() => Language.load(wasmOf(language))));
});

const deleted = (resource: Parser | Tree): Effect.Effect<void> =>
  Effect.sync(() => {
    resource.delete();
  });

const parsedWith = <Value>(
  language: Language,
  source: string,
  read: Reader<Value>,
): Effect.Effect<Option.Option<Value>> =>
  Effect.acquireUseRelease(
    Effect.sync(() => new Parser()),
    (parser) =>
      Effect.acquireUseRelease(
        Effect.sync(() => Option.fromNullishOr(parser.setLanguage(language).parse(source))),
        (tree) =>
          tree.pipe(
            Option.filter(({ rootNode }) => !rootNode.hasError),
            Option.match({
              onNone: () => Effect.succeedNone,
              onSome: ({ rootNode }) => read(rootNode, language),
            }),
          ),
        Option.match({ onNone: () => Effect.void, onSome: deleted }),
      ),
    deleted,
  );

/** @hime5 cc-jev-pruner.jevgrep-tree.parsers-live */
export const ParsersLive = Layer.effect(Parsers)(
  Effect.gen(function* parsersLive() {
    yield* Effect.promise(() => Parser.init());
    const languages = {
      python: yield* loader("python"),
      go: yield* loader("go"),
      rust: yield* loader("rust"),
    };
    return {
      parse: <Value>(
        language: LanguageName,
        source: string,
        read: Reader<Value>,
      ): Effect.Effect<Option.Option<Value>> =>
        languages[language].pipe(Effect.flatMap((loaded) => parsedWith(loaded, source, read))),
    } satisfies ParsersShape;
  }),
);
