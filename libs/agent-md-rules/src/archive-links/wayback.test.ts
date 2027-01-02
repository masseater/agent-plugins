import { differs, oracleProperty, pass } from "@tanstack/oracles";
import type { Observation } from "@tanstack/oracles";
import { Array as Arr, Option, pipe } from "effect";
import { array, boolean, constant, constantFrom, oneof, record } from "fast-check";

import { savedTimestamp, timestampIn } from "./wayback.ts";

/** @hime5 agent-md-rules.test.wayback.runs */
const RUNS = 100;

/** @hime5 agent-md-rules.test.wayback.fixed-seed */
const FIXED_SEED = 1;

/** @hime5 agent-md-rules.test.wayback.fixed-seeds */
const FIXED_SEEDS: readonly number[] = [FIXED_SEED];

/** @hime5 agent-md-rules.test.wayback.authority */
const AUTHORITY =
  "https://archive.org/help/wayback_api.php and the redirect of https://web.archive.org/save/";

/** @hime5 agent-md-rules.test.wayback.returned */
const RETURNED = "result";

/** @hime5 agent-md-rules.test.wayback.nothing */
const NOTHING = "no snapshot";

/** @hime5 agent-md-rules.test.wayback.page */
const PAGE = "https://example.com/";

/** @hime5 agent-md-rules.test.wayback.timestamps */
const TIMESTAMPS = ["20260101000000", "20261204084313", "20261204084641"] as const;

const observedResult = (observations: readonly Observation[]): unknown => {
  for (const entry of observations) {
    if (entry.checkpoint === RETURNED) {
      return entry.value;
    }
  }
  return { missingCheckpoint: RETURNED };
};

/** @hime5 agent-md-rules.test.wayback.closest */
interface Closest {
  readonly available: boolean;
  readonly timestamp: string;
}

/** @hime5 agent-md-rules.test.wayback.answer */
type Answer =
  | { readonly kind: "closest"; readonly closest: Closest }
  | { readonly kind: "empty" | "malformed" };

const bodyOf = (answer: Answer): unknown => {
  if (answer.kind === "closest") {
    return { url: PAGE, archived_snapshots: { closest: answer.closest } };
  }
  if (answer.kind === "empty") {
    return { url: PAGE, archived_snapshots: {} };
  }
  return { error: "unavailable" };
};

/** @hime5 agent-md-rules.test.wayback.timestamp-arbitrary */
const timestamp = constantFrom(...TIMESTAMPS);

/** @hime5 agent-md-rules.test.wayback.closest-arbitrary */
const closest = record({ available: boolean(), timestamp });

/** @hime5 agent-md-rules.test.wayback.closest-answer-arbitrary */
const closestAnswer = record({ kind: constant("closest" as const), closest });

/** @hime5 agent-md-rules.test.wayback.other-answer-arbitrary */
const otherAnswer = record({ kind: constantFrom("empty" as const, "malformed" as const) });

oracleProperty({
  id: "agent-md-rules.wayback.timestamp-in",
  owns: ["src/archive-links/wayback.ts#timestampIn"],
  law: {
    statement:
      "timestampIn reads the time of the closest snapshot when the answer says that it is available, and finds nothing in any other answer.",
    authority: AUTHORITY,
    limits: "Evaluated on answers with a closest snapshot, without one, and of another shape.",
  },
  histories: {
    arbitrary: oneof(closestAnswer, otherAnswer),
    runs: RUNS,
    fixedSeeds: FIXED_SEEDS,
  },
  model: (answer: Answer) => {
    if (answer.kind === "closest" && answer.closest.available) {
      return answer.closest.timestamp;
    }
    return NOTHING;
  },
  driver: (answer: Answer, observe) => {
    const read = pipe(
      timestampIn(bodyOf(answer)),
      Option.getOrElse(() => NOTHING),
    );
    observe(RETURNED, read);
  },
  check: (_answer, observations, expected) =>
    differs(RETURNED, "the available snapshot is read", observedResult(observations), expected) ??
    pass,
});

/** @hime5 agent-md-rules.test.wayback.form */
type Form = "redirect" | "path" | "save" | "short";

/** @hime5 agent-md-rules.test.wayback.place */
interface Place {
  readonly form: Form;
  readonly timestamp: string;
}

/** @hime5 agent-md-rules.test.wayback.written */
const WRITTEN: Readonly<Record<Form, (time: string) => string>> = {
  redirect: (time) => `https://web.archive.org/web/${time}/${PAGE}`,
  path: (time) => `/web/${time}/${PAGE}`,
  short: () => `/web/2026/${PAGE}`,
  save: () => `https://web.archive.org/save/${PAGE}`,
};

/** @hime5 agent-md-rules.test.wayback.form-arbitrary */
const form = constantFrom<Form[]>("redirect", "path", "save", "short");

/** @hime5 agent-md-rules.test.wayback.place-arbitrary */
const place = record({ form, timestamp });

oracleProperty({
  id: "agent-md-rules.wayback.saved-timestamp",
  owns: ["src/archive-links/wayback.ts#savedTimestamp"],
  law: {
    statement:
      "savedTimestamp reads the time from the first place that names a snapshot, whether as a full URL or as the path of Content-Location, and finds nothing when no place names one.",
    authority: AUTHORITY,
    limits: "Evaluated on up to 4 places; a snapshot is named by a time of 14 digits.",
  },
  histories: {
    arbitrary: array(place, { maxLength: 4 }),
    runs: RUNS,
    fixedSeeds: FIXED_SEEDS,
  },
  model: (places: readonly Place[]) => {
    for (const each of places) {
      if (each.form === "redirect" || each.form === "path") {
        return each.timestamp;
      }
    }
    return NOTHING;
  },
  driver: (places: readonly Place[], observe) => {
    const read = pipe(
      places,
      Arr.map((each) => WRITTEN[each.form](each.timestamp)),
      savedTimestamp,
      Option.getOrElse(() => NOTHING),
    );
    observe(RETURNED, read);
  },
  check: (_places, observations, expected) =>
    differs(RETURNED, "the first named snapshot is read", observedResult(observations), expected) ??
    pass,
});
