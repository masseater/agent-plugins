import { Array as Arr, Effect, pipe } from "effect";

import { openBranch, saveBranch } from "./branch.ts";
import type { BranchChange } from "./branch.ts";
import { leftOut, updateCatalog } from "./catalog.ts";
import { fill } from "./fill.ts";
import { pullFiles, settleFiles } from "./folder.ts";
import { openRepository, retryRejected } from "./git.ts";
import { layOut } from "./incoming.ts";
import type { Job } from "./job.ts";
import { discard } from "./outbox.ts";
import { WAITING_FILE, inHome, nowIso, pretty, writeText } from "./place.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.publish.redacted */
type Redacted = BranchChange["files"];

type Saving<Failure, Requirements> = Omit<Job, "withheld" | "ignored"> &
  Readonly<{ redact: (files: Redacted) => Effect.Effect<Redacted, Failure, Requirements> }>;

const attempt = Effect.fn(function* attempt<Failure, Requirements>(
  directory: string,
  job: Job & Saving<Failure, Requirements>,
) {
  const { project } = job.home;
  const at = yield* nowIso;
  const draft = yield* openBranch(directory, project);
  const pulled = yield* pullFiles(draft, job.home, job.ignored);
  const filled = yield* fill(draft, job, pulled);
  const files = yield* job.redact(draft.changed());
  const message = `${job.thread} の動きを残す`;
  const saved = yield* saveBranch(draft, { project, files, message });
  yield* settleFiles(saved.tree, { project, at, hashes: filled.hashes });
  return { ...filled, saved, conflicts: pulled.conflicts };
});

/** @internal */
export const publish = Effect.fn(function* publish<Failure, Requirements>(
  session: Saving<Failure, Requirements>,
) {
  const { home } = session;
  const directory = yield* openRepository(home.repository);
  const left = yield* leftOut(directory);
  const filled = yield* attempt(directory, { ...session, ...left }).pipe(
    Effect.retry(retryRejected),
  );
  const done = pipe(
    filled.turned,
    Arr.map(({ file }) => file),
  );
  yield* discard(done);
  yield* layOut(filled.saved, home, { pages: filled.incoming, conflicts: filled.conflicts });
  yield* updateCatalog(directory, home, filled).pipe(Effect.retry(retryRejected));
  const file = yield* inHome(WAITING_FILE);
  yield* writeText(file, pretty(filled.waiting));
});
