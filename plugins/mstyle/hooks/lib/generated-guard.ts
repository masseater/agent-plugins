import { deny } from "@r_masseater/agent-effect-plugins";
import { launchesIn } from "@r_masseater/agent-effect-plugins-kit/shell";
import { Array as Arr, Option, pipe } from "effect";

import { commandOf, editedFile, pathSegments } from "./call-target.ts";
import type { HookOutput, ToolCall } from "./tool-call.ts";

/** @hime5 mstyle.hooks.lib.generated-guard.reason */
export const REASON =
  "generated/ の下は生成コマンドの出力なので、手で書いたり直したりしない。生成元か生成するコードを直し、そのリポジトリの生成コマンドを流して作り直すこと。手で書くファイルなら generated/ の外に置く。";

/** @hime5 mstyle.hooks.lib.generated-guard.carriers */
const CARRIERS: ReadonlySet<string> = new Set([
  "rm",
  "rmdir",
  "unlink",
  "shred",
  "mv",
  "cp",
  "ln",
  "install",
  "rsync",
  "chmod",
  "chown",
  "chgrp",
  "curl",
  "wget",
]);

const isGenerated = (file: string): boolean =>
  Option.exists(Arr.init(pathSegments(file)), Arr.contains("generated"));

const writesGenerated = (command: string): boolean =>
  pipe(
    launchesIn(command),
    Arr.filter(({ program }) => !CARRIERS.has(program)),
    Arr.some(({ written }) => pipe(written, Arr.some(isGenerated))),
  );

export const generatedGuard = (call: ToolCall): Option.Option<HookOutput> =>
  Option.liftPredicate(
    deny(REASON),
    () =>
      Option.exists(editedFile(call), isGenerated) ||
      Option.exists(commandOf(call), writesGenerated),
  );
