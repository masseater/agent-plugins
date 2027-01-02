import { SCRIPT_EXTENSION } from "@r_masseater/glossary";
import { extname } from "pathe";

/** @hime5 cc-jev-pruner.jevgrep-source-language-of.python-extensions */
const PYTHON_EXTENSIONS: ReadonlySet<string> = new Set([".py", ".pyi"]);
const SCRIPT_EXTENSIONS: ReadonlySet<string> = new Set([
  SCRIPT_EXTENSION.js,
  SCRIPT_EXTENSION.jsx,
  SCRIPT_EXTENSION.ts,
  SCRIPT_EXTENSION.tsx,
  SCRIPT_EXTENSION.mjs,
  SCRIPT_EXTENSION.mts,
  SCRIPT_EXTENSION.cjs,
  SCRIPT_EXTENSION.cts,
]);
/** @hime5 cc-jev-pruner.jevgrep-source-language-of.native-extensions */
const NATIVE_EXTENSIONS: ReadonlySet<string> = new Set([".go", ".rs"]);

export const isPython = (path: string): boolean => PYTHON_EXTENSIONS.has(extname(path));

export const isScript = (path: string): boolean => SCRIPT_EXTENSIONS.has(extname(path));

export const isNative = (path: string): boolean => NATIVE_EXTENSIONS.has(extname(path));

export const isParseable = (path: string): boolean =>
  isPython(path) || isScript(path) || isNative(path);
