import { looksReference } from "./bash-retention-reference.js";
import { Array as Arr, Option, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-bash-retention.information-category */
export type InformationCategory = "reference" | "diagnostic" | "result" | "progress" | "unknown";

/** @hime5 cc-jev-pruner.hooks-bash-retention.diagnostic-pattern */
const DIAGNOSTIC_PATTERN = new RegExp(
  pipe(
    [
      String.raw`\b(ERROR|FATAL|FAILED|FAILURE|PANIC|WARN|WARNING)\b`,
      String.raw`\b(error|warning|failure|exception|panic|traceback|assertion)s?\s*:`,
      String.raw`\berror TS\d+:|^E\s+\S`,
      String.raw`\b(failed|failing|cannot|could not|unable to|denied|refused|timed out)\s+\w`,
      String.raw`\b\w*(Error|Exception)\b\s*[:(]`,
      String.raw`\bTraceback \(most recent call last\)`,
      String.raw`^\s*at\s+\S+\(.*:\d+`,
      String.raw`\b(severity )?vulnerabilit(y|ies)\b`,
      String.raw`\bCrashLoopBackOff\b|\bOOMKilled\b`,
      String.raw`\bHTTP/[0-9.]+ [45]\d\d\b|\bstatus[=: ]\s*[45]\d\d\b`,
    ],
    Arr.join("|"),
  ),
  "mu",
);
/** @hime5 cc-jev-pruner.hooks-bash-retention.result-pattern */
const RESULT_PATTERN =
  /^\s*(?:(?:Test Suites|Tests|Snapshots|Coverage|Results?|Summary|Exit code|Exit status)\s*:|(?:Build|Compilation|Tests?)\s+(?:succeeded|completed|finished|passed|failed)\b|(?:Artifact|Output file|Report|Coverage report)(?: path)?\s*[:=]\s*\S)/imu;
/** @hime5 cc-jev-pruner.hooks-bash-retention.pytest-result-pattern */
const PYTEST_RESULT_PATTERN =
  /^=+ .*\b\d+ (?:passed|failed|skipped|deselected|xfailed|xpassed|errors?|warnings?)\b.*=+\s*$/imu;
/** @hime5 cc-jev-pruner.hooks-bash-retention.test-progress-pattern */
const TEST_PROGRESS_PATTERN = /^\S+::\S+\s+PASSED(?:\s+\[\s*\d+%\])?\s*$/iu;
/** @hime5 cc-jev-pruner.hooks-bash-retention.progress-pattern */
const PROGRESS_PATTERN =
  /^\s*(?:\[[^\]\n]+\]\s*)?(?:INFO\s+)?(?:progress\b|cache(?:d)?\b|download(?:ing)?\b|compil(?:ing|ed)\b)/iu;
/** @hime5 cc-jev-pruner.hooks-bash-retention.max-disposable-keep-probability */
const MAX_DISPOSABLE_KEEP_PROBABILITY = 0.1;

export const isProtectedLine = (text: string): boolean =>
  DIAGNOSTIC_PATTERN.test(text) || RESULT_PATTERN.test(text) || PYTEST_RESULT_PATTERN.test(text);

const isProgress = (line: string): boolean =>
  PROGRESS_PATTERN.test(line) || TEST_PROGRESS_PATTERN.test(line);

const allProgress = (text: string): boolean => {
  const lines = pipe(
    Str.split("\n")(text),
    Arr.filter((line) => Str.isNonEmpty(Str.trim(line))),
  );
  return (
    Arr.isReadonlyArrayNonEmpty(lines) &&
    pipe(
      lines,
      Arr.every((line) => isProgress(line)),
    )
  );
};

const classified = (text: string): InformationCategory => {
  if (looksReference(text)) {
    return "reference";
  }
  if (DIAGNOSTIC_PATTERN.test(text)) {
    return "diagnostic";
  }
  if (RESULT_PATTERN.test(text) || PYTEST_RESULT_PATTERN.test(text)) {
    return "result";
  }
  if (allProgress(text)) {
    return "progress";
  }
  return "unknown";
};

/** @hime5 cc-jev-pruner.hooks-bash-retention.category-cache */
const CATEGORY_CACHE = new Map<string, InformationCategory>();
/** @hime5 cc-jev-pruner.hooks-bash-retention.category-cache-limit */
const CATEGORY_CACHE_LIMIT = 1024;

const evictOldest = (): void => {
  pipe(
    Arr.fromIterable(CATEGORY_CACHE.keys()),
    Arr.head,
    Option.map((oldest) => CATEGORY_CACHE.delete(oldest)),
  );
};

const remember = (text: string): InformationCategory => {
  if (CATEGORY_CACHE.size >= CATEGORY_CACHE_LIMIT) {
    evictOldest();
  }
  const category = classified(text);
  CATEGORY_CACHE.set(text, category);
  return category;
};

export const classifyInformation = (text: string): InformationCategory =>
  pipe(
    Option.fromNullishOr(CATEGORY_CACHE.get(text)),
    Option.getOrElse(() => remember(text)),
  );

export const keepScore = (score: number, threshold: number): boolean =>
  score >= threshold || score > MAX_DISPOSABLE_KEEP_PROBABILITY;
