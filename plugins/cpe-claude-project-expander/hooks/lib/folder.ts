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

import { fetchBlobs, localFiles, shasUnder, writeBlobs } from "./blobs.ts";
import type { Local } from "./blobs.ts";
import type { Draft } from "./draft.ts";
import { UNSENT, readManifest, writeManifest } from "./manifest.ts";
import type { Entry, Manifest } from "./manifest.ts";
import { wholeFiles } from "./parts.ts";
import { FILES, INCOMING_FOLDER, REPLACED_FOLDER, inHome, projectFiles } from "./place.ts";
import type { Home } from "./place.ts";
import { isIgnored } from "./skipped.ts";
import { readState, sharedWith } from "./state.ts";
import type { Tree } from "./store.ts";
import { isAnswered, readTold } from "./told.ts";
import type { News, Told } from "./told.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.folder.conflict */
export interface Conflict extends News {
  readonly name: string;
  readonly theirs: string;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.folder.pulled */
export interface Pulled {
  readonly manifest: Manifest;
  readonly conflicts: readonly Conflict[];
  readonly told: Told;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.folder.pulling */
interface Pulling {
  readonly told: Told;
  readonly ignored: readonly string[];
  readonly sole: boolean;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.folder.remote */
type Remote = Readonly<Record<string, readonly string[]>>;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.folder.step */
type Step = "drop" | "remove" | "write" | "settle" | "mine" | "conflict" | "leave";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.folder.plan */
interface Plan {
  readonly name: string;
  readonly step: Step;
  readonly shas: readonly string[];
  readonly entry: Option.Option<Entry>;
  readonly local: Option.Option<Local>;
}

const versionOf = (shas: readonly string[]): string => Arr.join(shas, "+");

const keyOf = (name: string): string => `${FILES}/${name}`;

const remoteFiles = Effect.fn(function* remoteFiles(tree: Tree) {
  const shas = yield* shasUnder(tree, FILES);
  return pipe(
    wholeFiles(Rec.keys(shas)),
    Rec.toEntries,
    Arr.map(
      ([name, parts]) =>
        [
          Str.slice(keyOf("").length)(name),
          pipe(
            parts,
            Arr.map((part) => shas[part] ?? ""),
          ),
        ] as const,
    ),
    Rec.fromEntries,
  ) satisfies Remote;
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.folder.facts */
type Facts = Omit<Plan, "step"> & Readonly<{ sole: boolean; told: Told }>;

const isUntouched = ({ entry, local }: Facts): boolean =>
  Option.isSome(entry) && Option.isSome(local) && entry.value.local === local.value.sha;

const goneStep = (facts: Facts): Step => {
  if (isUntouched(facts)) {
    return "remove";
  }
  return "drop";
};

const missingStep = ({ sole, entry }: Facts): Step => {
  if (sole && Option.isNone(entry)) {
    return "leave";
  }
  return "write";
};

const isPutTogether = ({ told, name, shas }: Facts, { sha, modified }: Local): boolean =>
  isAnswered(told, { key: keyOf(name), version: versionOf(shas), ours: sha }, modified);

const differentStep = (facts: Facts, local: Local): Step => {
  if (isUntouched(facts)) {
    return "write";
  }
  if ((facts.sole && Option.isNone(facts.entry)) || isPutTogether(facts, local)) {
    return "mine";
  }
  return "conflict";
};

const stepOf = (facts: Facts): Step => {
  const { shas, local } = facts;
  if (Arr.isReadonlyArrayEmpty(shas)) {
    return goneStep(facts);
  }
  if (Option.isNone(local)) {
    return missingStep(facts);
  }
  if (versionOf(shas) === local.value.sha) {
    return "settle";
  }
  return differentStep(facts, local.value);
};

const remoteOf = ({ files }: Manifest, name: string): Option.Option<string> =>
  pipe(
    Rec.get(files, name),
    Option.map(({ remote }) => remote),
  );

const planned = Effect.fn(function* planned(
  tree: Tree,
  manifest: Manifest,
  { ignored, sole, told }: Pulling,
) {
  const remote = yield* remoteFiles(tree);
  const isLeft = isIgnored(ignored);
  const names = pipe(
    [...Rec.keys(remote), ...Rec.keys(manifest.files)],
    Arr.dedupe,
    Arr.filter((name) => !isLeft(name)),
    Arr.filter((name) => {
      const now = versionOf(remote[name] ?? []);
      return !Option.contains(remoteOf(manifest, name), now);
    }),
  );
  const locals = yield* localFiles(names);
  return pipe(
    names,
    Arr.map((name): Plan => {
      const known = {
        name,
        shas: remote[name] ?? [],
        entry: Rec.get(manifest.files, name),
        local: Rec.get(locals, name),
      };
      return { ...known, step: stepOf({ ...known, told, sole }) };
    }),
  );
});

const keepMasked = Effect.fn(function* keepMasked({ name, entry, local }: Plan, file: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const known = Option.exists(entry, (before) => before.remote === before.local);
  if (Option.isNone(local) || known) {
    return;
  }
  const spare = yield* inHome(REPLACED_FOLDER, name);
  yield* fs.makeDirectory(path.dirname(spare), { recursive: true });
  yield* fs.copyFile(file, spare);
});

const incomingFile = (name: string): ReturnType<typeof inHome> =>
  inHome(INCOMING_FOLDER, FILES, name);

const ownFile = Effect.fn(function* ownFile(name: string) {
  const path = yield* Path.Path;
  const root = yield* projectFiles;
  return path.join(root, name);
});

const targetOf = ({ step, name }: Plan): ReturnType<typeof incomingFile> => {
  if (step === "conflict") {
    return incomingFile(name);
  }
  return ownFile(name);
};

const carryOut = Effect.fn(function* carryOut(directory: string, plan: Plan) {
  const fs = yield* FileSystem.FileSystem;
  const file = yield* ownFile(plan.name);
  if (plan.step === "write" || plan.step === "remove") {
    yield* keepMasked(plan, file);
  }
  if (plan.step === "remove") {
    yield* fs.remove(file, { force: true });
  }
  if (plan.step === "write" || plan.step === "conflict") {
    const target = yield* targetOf(plan);
    yield* writeBlobs(directory, plan.shas, target);
  }
});

const carryOutAll = Effect.fn(function* carryOutAll(directory: string, plans: readonly Plan[]) {
  const needed = pipe(
    plans,
    Arr.filter(({ step }) => step === "write" || step === "conflict"),
    Arr.flatMap(({ shas }) => shas),
  );
  yield* fetchBlobs(directory, needed);
  yield* Effect.forEach(plans, (plan) => carryOut(directory, plan), {
    concurrency: 8,
    discard: true,
  });
});

const entriesAfter = Effect.fn(function* entriesAfter(plans: readonly Plan[]) {
  const written = pipe(
    plans,
    Arr.filter(({ step }) => step === "write"),
    Arr.map(({ name }) => name),
  );
  const locals = yield* localFiles(written);
  return pipe(
    plans,
    Arr.filter(({ step }) => step === "write" || step === "settle" || step === "mine"),
    Arr.map(({ name, step, shas, local }): readonly [string, Entry] => {
      const remote = versionOf(shas);
      if (step === "mine") {
        return [name, { remote, local: UNSENT }];
      }
      const now = Option.orElse(Rec.get(locals, name), () => local);
      return [
        name,
        { remote, local: Option.match(now, { onNone: () => "", onSome: ({ sha }) => sha }) },
      ];
    }),
    Rec.fromEntries,
  );
});

const conflictsIn = Effect.fn(function* conflictsIn(plans: readonly Plan[]) {
  const clashing = pipe(
    plans,
    Arr.filter(({ step }) => step === "conflict"),
  );
  return yield* Effect.forEach(
    clashing,
    Effect.fnUntraced(function* clash({ name, shas, local }) {
      const theirs = yield* incomingFile(name);
      const ours = Option.match(local, { onNone: () => "", onSome: ({ sha }) => sha });
      return { name, theirs, ours, key: keyOf(name), version: versionOf(shas) } satisfies Conflict;
    }),
    { concurrency: 8 },
  );
});

const settlePlans = Effect.fn(function* settlePlans(
  before: Manifest,
  plans: readonly Plan[],
  ignored: readonly string[],
) {
  const gone = pipe(
    plans,
    Arr.filter(({ step }) => step === "drop" || step === "remove"),
    Arr.map(({ name }) => name),
  );
  const added = yield* entriesAfter(plans);
  const kept = pipe(
    before.files,
    Rec.filter((_entry, name) => !Arr.contains(gone, name)),
  );
  const manifest = { ...before, files: { ...kept, ...added }, ignored };
  yield* writeManifest(manifest);
  return manifest;
});

/** @internal */
export const pullFiles = Effect.fn(function* pullFiles(
  draft: Draft,
  { project, self }: Home,
  ignored: readonly string[],
) {
  const before = yield* readManifest(project);
  const told = yield* readTold();
  if (Option.isNone(draft.tree.commit)) {
    return { manifest: before, conflicts: [], told } satisfies Pulled;
  }
  const state = yield* readState(draft);
  const sole = !Option.exists(state, sharedWith(self));
  const plans = yield* planned(draft.tree, before, { told, ignored, sole });
  yield* carryOutAll(draft.tree.directory, plans);
  const manifest = yield* settlePlans(before, plans, ignored);
  return { manifest, conflicts: yield* conflictsIn(plans), told } satisfies Pulled;
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.folder.sent */
export interface Sent {
  readonly project: string;
  readonly at: string;
  readonly hashes: Readonly<Record<string, string>>;
}

/** @internal */
export const settleFiles = Effect.fn(function* settleFiles(
  tree: Tree,
  { project, at, hashes }: Sent,
) {
  const remote = yield* remoteFiles(tree);
  const manifest = yield* readManifest(project);
  const sent = pipe(
    Rec.toEntries(hashes),
    Arr.map(([name, local]) => [name, { remote: versionOf(remote[name] ?? []), local }] as const),
    Rec.fromEntries,
  );
  const files = pipe(
    { ...manifest.files, ...sent },
    Rec.filter((_entry, name) => Rec.has(remote, name)),
  );
  yield* writeManifest({ ...manifest, at, files });
});
