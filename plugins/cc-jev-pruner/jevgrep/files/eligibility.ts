import { NODE_MODULES_DIRECTORY } from "@r_masseater/glossary";
import { Array as Arr, String as Str, pipe } from "effect";

/** @hime5 cc-jev-pruner.jevgrep-eligibility.dependency-directories */
const DEPENDENCY_DIRECTORIES: readonly string[] = [
  NODE_MODULES_DIRECTORY,
  "vendor",
  "venv",
  ".venv",
  ".tox",
  "__pycache__",
  "dist",
  "build",
  "coverage",
  "target",
  ".next",
  ".nuxt",
  ".turbo",
];

/** @hime5 cc-jev-pruner.jevgrep-eligibility.sensitive-names */
const SENSITIVE_NAMES: readonly string[] = [
  "credentials",
  "credentials.json",
  "secrets.json",
  "secrets.yaml",
  "secrets.yml",
  "id_rsa",
  "id_dsa",
  "id_ecdsa",
  "id_ed25519",
  ".netrc",
  ".npmrc",
  ".pypirc",
];

/** @hime5 cc-jev-pruner.jevgrep-eligibility.sensitive-suffixes */
const SENSITIVE_SUFFIXES: readonly string[] = [".pem", ".key", ".p12", ".pfx"];

export const isDependencyDirectory = (name: string): boolean =>
  Arr.contains(DEPENDENCY_DIRECTORIES, name);

export const isSensitiveName = (name: string): boolean => {
  const lower = Str.toLowerCase(name);
  return (
    lower === ".env" ||
    Str.startsWith(".env.")(lower) ||
    Arr.contains(SENSITIVE_NAMES, lower) ||
    pipe(
      SENSITIVE_SUFFIXES,
      Arr.some((suffix) => Str.endsWith(suffix)(lower)),
    )
  );
};

export const isHidden = (name: string): boolean => Str.startsWith(".")(name);
