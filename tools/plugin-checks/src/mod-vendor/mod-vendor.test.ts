import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";

import { checkModVendor } from "./mod-vendor.ts";

const { repositoryWithMod } = skillsTest;

/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.register */
const REGISTER =
  'import { Option } from "./vendor/effect.js";\nexport const register = () => Option.none();\n';
/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.vendor */
const VENDOR = "plugins/mod/hooks/vendor";
/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.sole-count */
const SOLE_COUNT = 1;

const withEffect = Effect.fn(function* withEffect(register: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* repositoryWithMod(register);
  const effect = yield* fs.realPath(path.join(import.meta.dirname, "../../node_modules/effect"));
  yield* fs.makeDirectory(path.join(root, "node_modules"), { recursive: true });
  yield* fs.symlink(effect, path.join(root, "node_modules/effect"));
  return root;
});

const isFile = Effect.fn(function* isFile(file: string) {
  const fs = yield* FileSystem.FileSystem;
  const info = yield* fs.stat(file);
  return info.type === "File";
});

const vendoredFiles = Effect.fn(function* vendoredFiles(root: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const vendor = path.join(root, VENDOR);
  const entries = yield* fs.readDirectory(vendor, { recursive: true });
  return yield* Effect.filter(entries, (name) => isFile(path.join(vendor, name)), {
    concurrency: 1,
  });
});

const firstMessage = (problems: readonly { readonly message: string }[]): string =>
  pipe(
    Arr.head(problems),
    Option.map(({ message }) => message),
    Option.getOrElse(() => ""),
  );

const vendoredText = Effect.fn(function* vendoredText(root: string, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  return yield* fs.readFileString(path.join(root, VENDOR, name));
});

const vendoredEffect = Effect.fn(function* vendoredEffect(root: string) {
  const entry = yield* vendoredText(root, "effect.js");
  const types = yield* vendoredText(root, "effect.d.ts");
  const option = yield* vendoredText(root, "effect/dist/Option.d.ts");
  return {
    entry: Str.includes("Option")(entry),
    types,
    comments: Str.includes("/**")(option),
    none: Str.includes("export declare const none")(option),
  };
});

/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.bundles-once */
const bundlesOnce = Effect.gen(function* bundlesOnce() {
  const root = yield* withEffect(REGISTER);
  const first = yield* checkModVendor(root);

  expect(first).toHaveLength(SOLE_COUNT);
  expect(firstMessage(first)).toContain("rewrote the vendor directory");

  const vendored = yield* vendoredEffect(root);

  expect(vendored).toStrictEqual({
    entry: true,
    types: 'export * as Option from "./effect/dist/Option.js";\n',
    comments: false,
    none: true,
  });

  const second = yield* checkModVendor(root);

  expect(second).toStrictEqual([]);
});

/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.removes-stale */
const removesStale = Effect.gen(function* removesStale() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* withEffect(REGISTER);
  yield* checkModVendor(root);
  yield* fs.writeFileString(
    path.join(root, "plugins/mod/hooks/register.ts"),
    "export const register = () => 1;\n",
  );
  const problems = yield* checkModVendor(root);

  expect(problems).toHaveLength(SOLE_COUNT);

  const left = yield* vendoredFiles(root);

  expect(left).toStrictEqual([]);
});

/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.store-files */
const STORE_FILES: Readonly<Record<string, string>> = {
  "outer/package.json":
    '{ "name": "outer", "type": "module", "types": "./index.d.ts", "exports": "./index.js" }\n',
  "outer/index.d.ts":
    'import type { Inner } from "inner";\n/** Calls inner. */\nexport declare const outer: () => Inner;\n',
  "outer/index.js": 'import { inner } from "inner";\nexport const outer = () => inner();\n',
  "inner/package.json":
    '{ "name": "inner", "type": "module", "types": "./index.d.ts", "exports": "./index.js" }\n',
  "inner/index.d.ts": "export type Inner = string;\n",
  "inner/index.js": 'export const inner = () => "\u200B";\n',
};
/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.version */
const VERSION = "1.0.0";
/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.next-version */
const NEXT_VERSION = "1.0.1";

const withStoredPackage = Effect.fn(function* withStoredPackage(version: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* repositoryWithMod(
    'import { outer } from "./vendor/outer.js";\nexport const register = () => outer();\n',
  );
  const storeOf = (name: string): string =>
    path.join(root, `node_modules/.store/${name}@${version}/node_modules`);
  yield* Effect.forEach(
    Rec.toEntries(STORE_FILES),
    ([name, text]) => {
      const file = path.join(storeOf(path.dirname(name)), name);
      return fs
        .makeDirectory(path.dirname(file), { recursive: true })
        .pipe(Effect.andThen(fs.writeFileString(file, text)));
    },
    { concurrency: 1, discard: true },
  );
  yield* fs.symlink(path.join(storeOf("inner"), "inner"), path.join(storeOf("outer"), "inner"));
  yield* fs.symlink(path.join(storeOf("outer"), "outer"), path.join(root, "node_modules/outer"));
  return root;
});

/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.names-by-package */
const namesByPackage = Effect.gen(function* namesByPackage() {
  const root = yield* withStoredPackage(VERSION);
  yield* checkModVendor(root);
  const files = yield* vendoredFiles(root);

  expect(Arr.sort(files, Str.Order)).toStrictEqual([
    "inner/index.d.ts",
    "inner/index.js",
    "outer.d.ts",
    "outer.js",
    "outer/index.d.ts",
    "outer/index.js",
  ]);

  const declaration = yield* vendoredText(root, "outer/index.d.ts");

  expect(declaration).toBe(
    'import type { Inner } from "../inner/index.js";\n\nexport declare const outer: () => Inner;\n',
  );

  const outer = yield* vendoredText(root, "outer/index.js");

  expect(outer).toContain('from "../inner/index.js"');

  const inner = yield* vendoredText(root, "inner/index.js");

  expect(inner).toContain(String.raw`"\u200B"`);
});

const vendoredFrom = Effect.fn(function* vendoredFrom(version: string) {
  const root = yield* withStoredPackage(version);
  yield* checkModVendor(root);
  const files = yield* vendoredFiles(root);
  const texts = yield* Effect.forEach(
    files,
    (name) => vendoredText(root, name).pipe(Effect.map((text) => [name, text] as const)),
    { concurrency: 1 },
  );
  return Rec.fromEntries(texts);
});

/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.keeps-same-code */
const keepsSameCode = Effect.gen(function* keepsSameCode() {
  const before = yield* vendoredFrom(VERSION);
  const after = yield* vendoredFrom(NEXT_VERSION);

  expect(after).toStrictEqual(before);
});

/** @hime5 plugin-checks.mod-vendor-mod-vendor-test.reports-missing */
const reportsMissing = Effect.gen(function* reportsMissing() {
  const root = yield* repositoryWithMod(REGISTER);
  const problems = yield* checkModVendor(root);

  expect(Str.includes("effect is not installed")(firstMessage(problems))).toBe(true);
});

layer(nodeServices)("checkModVendor", (it) => {
  it.effect("bundles what the mod imports from vendor/effect.js, once", () =>
    Effect.scoped(bundlesOnce),
  );

  it.effect("removes the vendored files once no source imports them", () =>
    Effect.scoped(removesStale),
  );

  it.effect("names a dependency installed outside the package by its own name, in ASCII", () =>
    Effect.scoped(namesByPackage),
  );

  it.effect("writes the same files for a new version with the same code", () =>
    Effect.scoped(keepsSameCode),
  );

  it.effect("reports a package that is not installed", () => Effect.scoped(reportsMissing));
});
