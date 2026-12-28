import { Array as Arr, String as Str, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";

import { touchesPrinciple } from "./principle-guard.ts";

/** @hime5 mstyle-principles.hooks.lib.principle-guard.test.principle */
const PRINCIPLE =
  "/home/user/agent-plugins/plugins/mstyle-principles/skills/principle-measure/SKILL.md";

/** @hime5 mstyle-principles.hooks.lib.principle-guard.test.target */
const TARGET = "TARGET";

const bash = (command: string): boolean =>
  touchesPrinciple({ toolName: "Bash", toolInput: { command } });

describe("touchesPrinciple on a directory entered with cd", () => {
  it.each(["cd skills/principle-measure && rm -f *", "cd libs/msch; sed -i s/a/b/ PRINCIPLE.md"])(
    "catches %s",
    (command) => {
      expect(bash(command)).toBe(true);
    },
  );
});

describe("touchesPrinciple on file tools", () => {
  it.each([
    ["Edit", PRINCIPLE],
    ["Write", "plugins/x/skills/principle-new/SKILL.md"],
    ["Edit", "/r/libs/msch/PRINCIPLE.md"],
    ["MultiEdit", "libs/h56m/PRINCIPLE.md"],
  ])("catches %s on %s", (toolName, file_path) => {
    expect(touchesPrinciple({ toolName, toolInput: { file_path } })).toBe(true);
  });

  it.each([
    ["Write", "/home/user/agent-plugins/plugins/mstyle-principles/hooks/lib/principle-guard.ts"],
    ["Edit", "plugins/mstyle-principles/README.md"],
    ["Edit", "/r/libs/msch/PRINCIPLE.md.bak"],
    ["Edit", "/r/plugins/mstyle/skills/writing/SKILL.md"],
    ["Edit", "/r/plugins/mstyle/skills/principles-old/SKILL.md"],
  ])("leaves %s on %s alone", (toolName, file_path) => {
    expect(touchesPrinciple({ toolName, toolInput: { file_path } })).toBe(false);
  });
});

describe("touchesPrinciple on GitHub writes", () => {
  it("catches a file written or deleted through the GitHub MCP server", () => {
    expect(
      touchesPrinciple({
        toolName: "mcp__github__create_or_update_file",
        toolInput: { path: "plugins/mstyle-principles/skills/principle-measure/SKILL.md" },
      }),
    ).toBe(true);
    expect(
      touchesPrinciple({
        toolName: "mcp__github__push_files",
        toolInput: { files: [{ path: "README.md" }, { path: "libs/msch/PRINCIPLE.md" }] },
      }),
    ).toBe(true);
    expect(
      touchesPrinciple({
        toolName: "mcp__github__delete_file",
        toolInput: { path: "plugins/mstyle/skills/writing/SKILL.md" },
      }),
    ).toBe(false);
  });
});

/** @hime5 mstyle-principles.hooks.lib.principle-guard.test.principle-files */
const PRINCIPLE_FILES = [
  PRINCIPLE,
  "skills/principle-*/SKILL.md",
  "skills/./principle-a/SKILL.md",
  "libs/msch/PRINCIPLE.md",
  "plugins/mstyle-principles",
  "plugins/mstyle-principles/skills/",
];

/** @hime5 mstyle-principles.hooks.lib.principle-guard.test.other-files */
const OTHER_FILES = ["plugins/mstyle/skills/writing/SKILL.md", "dist/*", "notes.txt"];

/** @hime5 mstyle-principles.hooks.lib.principle-guard.test.writes */
const WRITES = [
  "rm -rf TARGET",
  "unlink TARGET",
  "mv TARGET /tmp/x",
  "cp notes.txt TARGET",
  "ln -sf /dev/null TARGET",
  "truncate -s 0 TARGET",
  "dd if=/dev/null of=TARGET",
  "install notes.txt TARGET",
  "echo x > TARGET",
  "printf x >> TARGET",
  "sed -i s/a/b/ TARGET",
  "sed --in-place s/a/b/ TARGET",
  "chmod 000 TARGET",
  "env - rm TARGET",
  "git -C . rm -r TARGET",
  "git --no-pager restore TARGET",
  "perl -pi -e s/a/b/ TARGET",
  "python3 edit.py TARGET",
  "node edit.js TARGET",
  "echo x | tee TARGET",
  "git rm -r TARGET",
  "git checkout -- TARGET",
  "find TARGET -delete",
  "find . -path 'TARGET' -exec sed -i s/a/b/ {} +",
  String.raw`printf '%s\n' TARGET | xargs rm -f`,
];

/** @hime5 mstyle-principles.hooks.lib.principle-guard.test.variable-writes */
const VARIABLE_WRITES = [
  "T=TARGET; rm -f $T",
  "T=TARGET; sudo rm -f $T",
  "export T=TARGET && find $T -delete",
];

/** @hime5 mstyle-principles.hooks.lib.principle-guard.test.launchers */
const LAUNCHERS = [
  "TARGET",
  "env FOO=1 TARGET",
  "command TARGET",
  "nice -n 5 TARGET",
  "timeout 5 TARGET",
  "sudo TARGET",
  `bash -c "TARGET"`,
];

const launchedOn = (files: readonly string[]): readonly string[] =>
  pipe(
    LAUNCHERS,
    Arr.flatMap((launcher) =>
      pipe(
        WRITES,
        Arr.flatMap((write) =>
          pipe(
            files,
            Arr.map((file) =>
              Str.replaceAll(TARGET, Str.replaceAll(TARGET, file)(write))(launcher),
            ),
          ),
        ),
      ),
    ),
  );

describe("touchesPrinciple on a shell write, however it is launched", () => {
  it("catches every write that names a principle", () => {
    expect(
      pipe(
        launchedOn(PRINCIPLE_FILES),
        Arr.filter((command) => !bash(command)),
      ),
    ).toStrictEqual([]);
  });

  it("leaves the same writes to other files alone", () => {
    expect(pipe(launchedOn(OTHER_FILES), Arr.filter(bash))).toStrictEqual([]);
  });

  it("catches a write through a variable assigned earlier", () => {
    const commands = pipe(
      VARIABLE_WRITES,
      Arr.flatMap((write) =>
        pipe(
          PRINCIPLE_FILES,
          Arr.map((file) => Str.replaceAll(TARGET, file)(write)),
        ),
      ),
    );

    expect(
      pipe(
        commands,
        Arr.filter((command) => !bash(command)),
      ),
    ).toStrictEqual([]);
  });

  it.each([
    `cat ${PRINCIPLE}`,
    `sed -n 1,5p ${PRINCIPLE}`,
    `cp ${PRINCIPLE} /tmp/x`,
    `perl -ne print ${PRINCIPLE}`,
    "grep -rn x plugins/mstyle-principles",
    "sed -i 's#skills/principle-a/SKILL.md#skills/principle-b/SKILL.md#' README.md",
  ])("leaves the read %s alone", (command) => {
    expect(bash(command)).toBe(false);
  });
});
