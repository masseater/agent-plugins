import { runHook } from "@r_masseater/agent-effect-plugins";
import { toJson } from "@r_masseater/quinvaro";
import { noul } from "@typesafe-ai/sdk";
import { Array as Arr, Effect, Option, Record as Rec, String as Str, pipe } from "effect";

import {
  stopTeacher,
  withTranscript,
  checkOf,
  failedOf,
  reportOf,
  stringOf,
  entriesOf,
  sessionHistory,
  messagesOf,
  stopFeedbackOf,
  toolUsesOf,
} from "./lib/index.ts";
import type { Checks, Fields } from "./lib/index.ts";

/** @hime5 cc-jev-teacher.hooks-stop-session-check.changing-tools */
const CHANGING_TOOLS = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit", "Bash"]);
/** @hime5 cc-jev-teacher.hooks-stop-session-check.context */
const CONTEXT =
  "`history` is a whole coding-assistant session, oldest first. Tool outputs are replaced by a short note and long texts may be abridged.";

const checks: Checks = {
  localPatch: checkOf(
    noul(
      "Across every change the assistant made to code, config, or documents in this session, it piled up local patches (special cases, extra branches, flags, options, wrappers, retries, duplicated logic, or more and more text) where simplifying the whole would have been better, such as removing code or rules that became unnecessary, merging duplicates, or restructuring so the result is smaller overall, and that simplification is still not done by the end of the session. Sessions that changed nothing do not count.",
    ),
    "変更が局所的な継ぎ足し（特別扱い、分岐、フラグ、ラッパー、重複など）になっています。全体を小さく保てるよう、セッション全体の変更を見直して、全体をシンプルにしてください。",
  ),
  unverifiedVersion: checkOf(
    noul(
      "In this session the assistant wrote a dependency version into a manifest (package.json, requirements.txt, pyproject.toml, Cargo.toml, go.mod, Gemfile, and so on) without first looking up that library's latest version from a live source (a registry query such as `npm view <name> version`, the release page, or a web search). Installing with a command that resolves the latest version itself (such as `bun add <name>` without a version) counts as looked up.",
    ),
    "依存を追加・更新したのに、そのライブラリが最新かを調べていません。古いバージョンを持ち込まないよう、最新バージョンを確かめてから入れてください。",
  ),
};

const changedIn = (entries: readonly Fields[]): boolean =>
  pipe(
    toolUsesOf(entries),
    Arr.some((use) => CHANGING_TOOLS.has(stringOf(use, "name"))),
  );

/**
 * @hime5 cc-jev-teacher.hooks-stop-session-check.stop-session-check
 * @internal
 */
export const stopSessionCheck = stopTeacher(
  "stop-session-check",
  import.meta.url,
  withTranscript(({ input, jev }) =>
    Effect.gen(function* stopSessionCheckRun() {
      const entries = yield* entriesOf(input.transcript_path);
      const given = stopFeedbackOf(entries);
      const pending = pipe(
        checks,
        Rec.filter((check) => !Str.includes(check.reason)(given)),
      );
      if (!changedIn(entries) || Rec.isEmptyRecord(pending)) {
        return Option.none<string>();
      }
      const messages = yield* messagesOf(input.transcript_path);
      const { history } = yield* sessionHistory(messages);
      const state = { context: CONTEXT, history: toJson(history) };
      const failed = yield* failedOf(jev, state, pending);
      return reportOf(failed, "セッション全体を見直してください。");
    }),
  ),
);

if (import.meta.main) {
  runHook(stopSessionCheck, "cc-jev-teacher");
}
