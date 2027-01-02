import {
  DECLARATION_EXTENSION,
  NODE_MODULES_DIRECTORY,
  SCRIPT_EXTENSION,
} from "@r_masseater/glossary";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Number as Num,
  Option,
  Path,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";

import { syncDirectory } from "#/generated-directory.ts";
import type { Files } from "#/generated-directory.ts";
import { modsIn } from "#/mods.ts";
import type { Mod } from "#/mods.ts";

import { vendorFiles } from "./vendor-build.ts";
import { importedNames, vendorPackageOf } from "./vendor-imports.ts";

/** @hime5 plugin-checks.mod-vendor-mod-vendor.vendor */
const VENDOR = "vendor";
const SOURCE_EXTENSIONS: ReadonlySet<string> = new Set([
  SCRIPT_EXTENSION.js,
  SCRIPT_EXTENSION.jsx,
  SCRIPT_EXTENSION.ts,
  SCRIPT_EXTENSION.tsx,
  SCRIPT_EXTENSION.mjs,
  SCRIPT_EXTENSION.mts,
  SCRIPT_EXTENSION.cjs,
  SCRIPT_EXTENSION.cts,
]);
/** @hime5 plugin-checks.mod-vendor-mod-vendor.current-dir */
const CURRENT_DIR = "./";
/** @hime5 plugin-checks.mod-vendor-mod-vendor.parent-dir */
const PARENT_DIR = "../";
/** @hime5 plugin-checks.mod-vendor-mod-vendor.file-limit */
const FILE_LIMIT = 1_048_576;
/** @hime5 plugin-checks.mod-vendor-mod-vendor.total-limit */
const TOTAL_LIMIT = 8_388_608;
/** @hime5 plugin-checks.mod-vendor-mod-vendor.concurrency */
const CONCURRENCY = 4;
/** @hime5 plugin-checks.mod-vendor-mod-vendor.no-text */
const NO_TEXT = "";
/** @hime5 plugin-checks.mod-vendor-mod-vendor.separator */
const SEPARATOR = "/";

/**
 * @hime5 plugin-checks.mod-vendor-mod-vendor.vendor-problem
 * @internal
 */
export interface VendorProblem {
  readonly vendor: string;
  readonly message: string;
}

/** @hime5 plugin-checks.mod-vendor-mod-vendor.wanted-names */
interface WantedNames {
  readonly names: readonly string[];
  readonly types: readonly string[];
}
/** @hime5 plugin-checks.mod-vendor-mod-vendor.wanted */
type Wanted = Readonly<Record<string, WantedNames>>;

/** @hime5 plugin-checks.mod-vendor-mod-vendor.vendored-mod */
interface VendoredMod {
  readonly vendor: string;
  readonly sources: readonly string[];
  readonly from: string;
}

const isModSource = (path: Path.Path, file: string): boolean => {
  const parts = Str.split(file, SEPARATOR);
  return (
    Arr.head(parts).pipe(Option.exists((first) => first !== VENDOR)) &&
    !Arr.contains(parts, NODE_MODULES_DIRECTORY) &&
    SOURCE_EXTENSIONS.has(path.extname(file))
  );
};

const isRelativeSpecifier = (specifier: string): boolean =>
  Str.startsWith(CURRENT_DIR)(specifier) || Str.startsWith(PARENT_DIR)(specifier);

const vendoredOf = Effect.fn(function* vendoredOf(mod: Mod) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const listed = yield* fs
    .readDirectory(mod.directory, { recursive: true })
    .pipe(
      Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed<readonly string[]>([])),
    );
  const sources = pipe(
    listed,
    Arr.map((file) => Str.replaceAll(path.sep, SEPARATOR)(file)),
    Arr.filter((file) => isModSource(path, file)),
    Arr.map((file) => path.join(mod.directory, file)),
  );
  return {
    vendor: path.join(mod.directory, VENDOR),
    sources,
    from: mod.plugin,
  } satisfies VendoredMod;
});

const wantedIn = Effect.fn(function* wantedIn(mod: VendoredMod, file: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const source = yield* fs
    .readFileString(file)
    .pipe(Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(NO_TEXT)));
  const directory = path.dirname(file);
  const packagesOf = (specifier: string): readonly string[] =>
    vendorPackageOf(mod.vendor, path.join(directory, specifier));
  return pipe(
    importedNames(source),
    Arr.filter(({ specifier }) => isRelativeSpecifier(specifier)),
    Arr.flatMap(({ specifier, names, types }) =>
      pipe(
        packagesOf(specifier),
        Arr.map((name) => [name, { names, types }] as const),
      ),
    ),
  );
});

const wantedOf = Effect.fn(function* wantedOf(mod: VendoredMod) {
  const found = yield* Effect.forEach(mod.sources, (file) => wantedIn(mod, file), {
    concurrency: CONCURRENCY,
  });
  return pipe(
    Arr.flatten(found),
    Arr.groupBy(([name]) => name),
    Rec.map((entries) => ({
      names: pipe(
        entries,
        Arr.flatMap(([, { names }]) => names),
      ),
      types: pipe(
        entries,
        Arr.flatMap(([, { types }]) => types),
      ),
    })),
  ) satisfies Wanted;
});

const expectedOf = Effect.fn(function* expectedOf(mod: VendoredMod, wanted: Wanted) {
  return (yield* vendorFiles(
    pipe(
      Rec.toEntries(wanted),
      Arr.map(([name, { names, types }]) => ({ name, names, types, from: mod.from })),
    ),
  )) satisfies Files;
});

const byteLength = (text: string): number => new TextEncoder().encode(text).length;

const fileProblems = (
  mod: VendoredMod,
  sizes: Readonly<Record<string, number>>,
): readonly VendorProblem[] =>
  pipe(
    Rec.toEntries(sizes),
    Arr.filter(([, size]) => size > FILE_LIMIT),
    Arr.map(([name]) => ({
      vendor: mod.vendor,
      message: `${name} is over ${FILE_LIMIT} bytes, and Claude Code does not read a file of a mod that large. Import fewer names from the vendor entry.`,
    })),
  );

const totalProblems = (
  mod: VendoredMod,
  sizes: Readonly<Record<string, number>>,
): readonly VendorProblem[] =>
  pipe(
    sizes,
    Rec.filter((_size, name) => !Str.endsWith(DECLARATION_EXTENSION.ts)(name)),
    Rec.values,
    Num.sumAll,
    Option.liftPredicate((total) => total > TOTAL_LIMIT),
    Option.map((total) => ({
      vendor: mod.vendor,
      message: `The vendored JavaScript takes ${total} bytes, over the ${TOTAL_LIMIT} bytes Claude Code loads for one mod.`,
    })),
    Option.toArray,
  );

const sizeProblems = (mod: VendoredMod, expected: Files): readonly VendorProblem[] => {
  const sizes = pipe(expected, Rec.map(byteLength));
  return [...fileProblems(mod, sizes), ...totalProblems(mod, sizes)];
};

/** @hime5 plugin-checks.mod-vendor-mod-vendor.rewritten */
const REWRITTEN =
  "A mod imports packages only as files of its own, so this check bundles the names the mod imports from vendor/<package>.js out of the installed package, unminified. It rewrote the vendor directory; commit the result.";

const syncMod = Effect.fn(function* syncMod(mod: VendoredMod) {
  const wanted = yield* wantedOf(mod);
  const expected = yield* expectedOf(mod, wanted);
  const sized = sizeProblems(mod, expected);
  const rewritten = yield* syncDirectory(mod.vendor, expected);
  if (!rewritten) {
    return sized;
  }
  return [{ vendor: mod.vendor, message: REWRITTEN }, ...sized];
});

const failedBundle =
  (mod: VendoredMod) =>
  (detail: string): readonly VendorProblem[] => [
    { vendor: mod.vendor, message: `The vendor directory could not be bundled. ${detail}` },
  ];

const checkMod = Effect.fn(function* checkMod(mod: VendoredMod) {
  return yield* syncMod(mod).pipe(
    Effect.catch((error) => Effect.succeed(failedBundle(mod)(String(error)))),
  );
});

/** @internal */
export const checkModVendor = Effect.fn(function* checkModVendor(root: string) {
  const mods = yield* modsIn(root);
  const vendored = yield* Effect.forEach(mods, (mod) => vendoredOf(mod), {
    concurrency: CONCURRENCY,
  });
  const found = yield* Effect.forEach(vendored, checkMod, { concurrency: CONCURRENCY });
  return Arr.flatten(found);
});
