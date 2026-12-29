import { deny } from "@r_masseater/agent-effect-plugins";
import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";

import { REASON, generatedGuard } from "./generated-guard.ts";
import type { HookOutput, ToolCall } from "./tool-call.ts";

/** @hime5 mstyle.hooks.lib.generated-guard.test.denied */
const denied = Option.some(deny(REASON));

/** @hime5 mstyle.hooks.lib.generated-guard.test.bundle */
const BUNDLE = "/home/user/repo/plugins/one/hooks/generated/guard.js";

const bash = (command: string): Option.Option<HookOutput> =>
  generatedGuard({ toolName: "Bash", toolInput: { command } });

const edit = (toolName: string, toolInput: ToolCall["toolInput"]): Option.Option<HookOutput> =>
  generatedGuard({ toolName, toolInput });

describe("generatedGuard: writing a file under generated/ by hand is denied", () => {
  it.each(["Write", "Edit", "MultiEdit"])("denies %s", (toolName) => {
    expect(edit(toolName, { file_path: BUNDLE })).toStrictEqual(denied);
    expect(edit(toolName, { file_path: "src/generated/deep/er/plover.ts" })).toStrictEqual(denied);
    expect(edit(toolName, { file_path: "src/x/../generated/plover.ts" })).toStrictEqual(denied);
  });

  it("denies NotebookEdit", () => {
    expect(edit("NotebookEdit", { notebook_path: "generated/a.ipynb" })).toStrictEqual(denied);
  });

  it.each([
    "echo x > src/generated/plover.ts",
    "cat > src/generated/plover.ts <<'EOF'\nexport {};\nEOF",
    "printf x >> generated/a.txt",
    "echo x | tee src/generated/plover.ts",
    "sed -i 's/a/b/' src/generated/plover.ts",
    "perl -pi -e 's/a/b/' src/generated/plover.ts",
    "cd src/generated && echo x > plover.ts",
    "truncate -s 0 src/generated/plover.ts",
  ])("denies %s", (command) => {
    expect(bash(command)).toStrictEqual(denied);
  });
});

describe("generatedGuard: generators and the handling of their output are let through", () => {
  it.each([
    "vp run hook-bundle",
    "node bin/hook-bundle.ts",
    "auth generate --config auth.config.ts --output src/db/generated/auth.table.ts --yes",
    "cp ../../tools/seikin-dance/out/track.json src/dance-stage/generated/track.json",
    "mv src/app/generated src/generated",
    "rm -rf plugins/one/hooks/generated",
    "git add src/generated/plover.ts",
    "git rm src/generated/plover.ts",
    "git checkout --theirs -- src/generated/plover.ts",
    "git restore src/generated",
    "mkdir -p src/generated",
  ])("lets %s through", (command) => {
    expect(bash(command)).toStrictEqual(Option.none());
  });
});

describe("generatedGuard: reading and other files are let through", () => {
  it.each([
    "cat src/generated/plover.ts",
    "sed -n 1,5p src/generated/plover.ts > /tmp/head.txt",
    "grep -rn x src/generated 2>/dev/null",
    "cat src/generated/plover.ts | tee /tmp/copy.ts",
    "echo 'src/generated/plover.ts' >> .gitattributes",
    "git commit -m 'fix: echo x > src/generated/plover.ts'",
    "sed -i 's#src/generated/a.ts#src/generated/b.ts#' README.md",
    "echo x > generated",
    "echo x > src/generated-directory.ts",
    "echo x > src/not-generated/a.ts",
  ])("lets %s through", (command) => {
    expect(bash(command)).toStrictEqual(Option.none());
  });

  it("lets a read of a generated file and edits of other files through", () => {
    expect(edit("Read", { file_path: BUNDLE })).toStrictEqual(Option.none());
    expect(edit("Edit", { file_path: "src/generated-directory.ts" })).toStrictEqual(Option.none());
    expect(edit("Write", { file_path: "docs/generated.md" })).toStrictEqual(Option.none());
    expect(edit("Write", {})).toStrictEqual(Option.none());
  });
});
