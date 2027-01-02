import { Array as Arr, Effect, pipe } from "effect";

import { copyFiles } from "./files.ts";
import type { Pulled } from "./folder.ts";
import {
  applyWaiting,
  enroll,
  meetPages,
  waitingPages,
  writeReadme,
} from "./project-pages/index.ts";
import type { Job } from "./recording/index.ts";
import { putPatches } from "./storage/index.ts";
import type { Draft } from "./storage/index.ts";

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
