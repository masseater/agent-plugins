import { Array as Arr, Effect, pipe } from "effect";

import type { Draft } from "./draft.ts";
import { copyFiles } from "./files.ts";
import type { Pulled } from "./folder.ts";
import { writeReadme } from "./front-page.ts";
import type { Job } from "./job.ts";
import { enroll } from "./members.ts";
import { meetPages, waitingPages } from "./mirrors.ts";
import { putPatches } from "./patches.ts";
import { applyWaiting } from "./turns.ts";

const filesOf = (job: Job, { manifest, conflicts }: Pulled): Parameters<typeof copyFiles>[1] => ({
  ...job,
  manifest,
  unsettled: pipe(
    conflicts,
    Arr.map((conflict) => conflict.name),
  ),
});

/** @internal */
export const fill = Effect.fn(function* fill(draft: Draft, job: Job, pulled: Pulled) {
  const { self, repository } = job.home;
  const state = yield* enroll(draft, job.home, job.name);
  const turned = yield* applyWaiting(draft, { project: self, withheld: job.withheld });
  const incoming = yield* meetPages(draft, self, pulled.told);
  const hashes = yield* copyFiles(draft, filesOf(job, pulled));
  yield* putPatches(draft, { ...job, except: repository });
  yield* writeReadme(draft, state);
  const waiting = yield* waitingPages(draft, self);
  return { state, waiting, turned, incoming, hashes };
});
