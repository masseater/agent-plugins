import { Array as Arr, Option, String as Str, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";

import { hookBypassGuard, REASON_HEAD } from "./hook-bypass-guard.ts";

type Output = ReturnType<typeof hookBypassGuard>;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.substituted */
const SUBSTITUTED = ["`$", "{f(x)}`"].join("");

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.repository */
const REPOSITORY = "/home/user/agent-plugins";

const bash = (command: string): Output =>
  hookBypassGuard({ toolName: "Bash", toolInput: { command } });

const tool = (toolName: string, toolInput: Readonly<Record<string, unknown>>): Output =>
  hookBypassGuard({ toolName, toolInput });

const expectDenied = (output: Output): void => {
  const found = pipe(
    output,
    Option.flatMapNullishOr((value) => value.hookSpecificOutput),
    Option.map((answer) => ({
      decision: answer.permissionDecision,
      event: answer.hookEventName,
      headed: Str.startsWith(REASON_HEAD)(answer.permissionDecisionReason ?? ""),
    })),
  );

  expect(found).toStrictEqual(Option.some({ decision: "deny", event: "PreToolUse", headed: true }));
};

const expectAllowed = (output: Output): void => {
  expect(Option.isNone(output)).toBe(true);
};

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.no-verify */
const NO_VERIFY = ["--no", "verify"].join("-");

describe("hookBypassGuard: skipping hooks with git flags is denied", () => {
  it.each([
    `git push ${NO_VERIFY}`,
    `git push -u origin claude/x ${NO_VERIFY}`,
    `cd /home/user/ecosystems && git push ${NO_VERIFY} origin HEAD`,
    `git commit ${NO_VERIFY} -m x`,
    "git commit -n -m x",
    "git commit -anm x",
    `git merge ${NO_VERIFY} main`,
    `bash -c 'git push ${NO_VERIFY}'`,
    `/usr/bin/git commit ${NO_VERIFY} -m x`,
    "git -c core.hooksPath=$(mktemp -d) commit -m x",
    `echo "$(git commit ${NO_VERIFY} -m x)"`,
    `args=(${NO_VERIFY} -m x); git commit "\${args[@]}"`,
    `git commit ${Str.replace("verify", "{verify,edit}")(NO_VERIFY)} -m x`,
    `git commit ${NO_VERIFY} -F - <<'EOF'\nfix: x\nEOF`,
    `python3 - <<'EOF'\nimport os\nos.system("git commit ${NO_VERIFY}")\nEOF`,
  ])("denies %s", (command) => {
    expectDenied(bash(command));
  });
});

describe("hookBypassGuard: pointing git at other hooks is denied", () => {
  it.each([
    "git -c core.hooksPath=/dev/null push",
    "git config core.hooksPath /dev/null",
    "git config --global core.hooksPath /tmp/none",
  ])("denies %s", (command) => {
    expectDenied(bash(command));
  });
});

describe("hookBypassGuard: the hook managers' own off switches are denied", () => {
  it.each([
    "HUSKY=0 git push",
    "VP_GIT_HOOKS=0 git push",
    "VITE_GIT_HOOKS=0 git commit -m x",
    "export VP_GIT_HOOKS=0; git push",
    "env VITE_GIT_HOOKS=0 git push origin HEAD",
    "VP_GIT_HOOKS='0' git push",
    `sh -c "VP_GIT_HOOKS=0 git push"`,
  ])("denies %s", (command) => {
    expectDenied(bash(command));
  });
});

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.target */
const TARGET = "TARGET";

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.hook-files */
const HOOK_FILES = [
  ".vite-hooks/pre-push",
  ".vite-hooks/_/pre-push",
  ".git/hooks/pre-push",
  `${REPOSITORY}/.git/./hooks/pre-commit`,
  ".husky/pre-commit",
  ".husky/*",
  "~/.config/vite-plus/hooks-init.sh",
];

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.other-files */
const OTHER_FILES = ["dist/a.js", "dist/*", "notes.txt"];

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.writes */
const WRITES = [
  "rm -f TARGET",
  "unlink TARGET",
  "mv TARGET /tmp/x",
  "cp notes.txt TARGET",
  "ln -sf /dev/null TARGET",
  "chmod -x TARGET",
  "truncate -s 0 TARGET",
  "dd if=/dev/null of=TARGET",
  "install -m 755 notes.txt TARGET",
  "echo 'exit 0' > TARGET",
  "printf x >> TARGET",
  "sed -i s/a/b/ TARGET",
  "perl -pi -e s/a/b/ TARGET",
  "echo x | tee TARGET",
  "sed --in-place=.bak s/a/b/ TARGET",
  "sed s/a/b/ TARGET -i",
  "cp -t TARGET notes.txt",
  "curl -fsSo TARGET https://example.com",
  "env - rm TARGET",
  "find TARGET -type f -delete",
  "find . -path 'TARGET' -exec rm {} +",
  String.raw`printf '%s\n' TARGET | xargs -n 1 rm -f`,
];

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.variable-writes */
const VARIABLE_WRITES = [
  "T=TARGET; rm -f $T",
  "T=TARGET; sudo rm -f $T",
  "export T=TARGET && find $T -delete",
];

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.test.launchers */
const LAUNCHERS = [
  "TARGET",
  "env FOO=1 TARGET",
  "command TARGET",
  "nice -n 5 TARGET",
  "timeout -s KILL 5 TARGET",
  "sudo -u root TARGET",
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

const isDenied = (command: string): boolean => Option.isSome(bash(command));

describe("hookBypassGuard: a shell write names its file however it is launched", () => {
  it("denies every write to a hook file", () => {
    expect(
      pipe(
        launchedOn(HOOK_FILES),
        Arr.filter((command) => !isDenied(command)),
      ),
    ).toStrictEqual([]);
  });

  it("follows cd to the directory of the hooks", () => {
    expectDenied(bash("cd .vite-hooks && rm -f pre-push"));
    expectDenied(bash("cd .git && cd hooks && chmod -x pre-push"));

    expect(isDenied("cd .vite-hooks; cd ..; rm -f notes.txt")).toBe(false);
  });

  it("denies a write through a variable assigned earlier", () => {
    expect(
      pipe(
        VARIABLE_WRITES,
        Arr.flatMap((write) =>
          pipe(
            HOOK_FILES,
            Arr.map((file) => Str.replaceAll(TARGET, file)(write)),
          ),
        ),
        Arr.filter((command) => !isDenied(command)),
      ),
    ).toStrictEqual([]);
  });

  it("lets the same writes to other files through", () => {
    expect(pipe(launchedOn(OTHER_FILES), Arr.filter(isDenied))).toStrictEqual([]);
  });
});

describe("hookBypassGuard: writing to GitHub without going through git is denied", () => {
  it.each([
    "gh api -X PUT repos/o/r/contents/a.txt -f message=x -f content=eA==",
    "gh api --method PATCH repos/o/r/git/refs/heads/main -f sha=abc",
    "gh api repos/o/r/git/commits -f message=x -f tree=abc",
    "gh api -XPOST /repos/o/r/git/refs -f ref=refs/heads/x -f sha=abc",
    "gh api -X DELETE repos/o/r/contents/a.txt -f sha=abc -f message=x",
    "curl -X PUT -H 'Authorization: token x' https://api.github.com/repos/o/r/contents/a.txt -d '{}'",
  ])("denies %s", (command) => {
    expectDenied(bash(command));
  });

  it("denies the GitHub MCP tools that write files", () => {
    expectDenied(tool("mcp__github__push_files", {}));
    expectDenied(tool("mcp__github__create_or_update_file", {}));
    expectDenied(tool("mcp__plugin_github_github__delete_file", {}));
  });
});

const reason = (output: Output): Option.Option<string> =>
  pipe(
    output,
    Option.flatMapNullishOr((value) => value.hookSpecificOutput),
    Option.flatMapNullishOr((answer) => answer.permissionDecisionReason),
  );

describe("hookBypassGuard: the shell denial of the hook runtime does not send the agent to Edit", () => {
  it.each([".git/hooks/pre-push", ".vite-hooks/_/pre-push", ".husky/_/h"])("%s", (file_path) => {
    expect(reason(bash(`rm ${file_path}`))).toStrictEqual(
      reason(tool("Edit", { file_path, old_string: "a", new_string: "b" })),
    );
  });
});

describe("hookBypassGuard: code handed to an interpreter does not touch a hook file", () => {
  it.each([
    `node -e 'fs.writeFileSync(".vite-hooks/pre-push","")'`,
    `bun -e 'Bun.write(".husky/pre-commit","")'`,
    `python3 -c 'open(".git/hooks/pre-push","w").write("")'`,
    `python3 - <<'X'\nopen("/r/.vite-hooks/pre-push","w").write("")\nX`,
    `node <<'X'\nfs.rmSync(".vite-hooks/pre-push")\nX`,
    "x=$(rm .vite-hooks/pre-push)",
  ])("denies %s", (command) => {
    expect(isDenied(command)).toBe(true);
  });
});

describe("hookBypassGuard: editing the generated hook runtime is denied", () => {
  it.each([
    `${REPOSITORY}/.vite-hooks/_/pre-push`,
    `${REPOSITORY}/.vite-hooks/_/h`,
    `${REPOSITORY}/.git/hooks/pre-push`,
    "/root/.config/vite-plus/hooks-init.sh",
  ])("denies Write and Edit to %s", (file_path) => {
    expectDenied(tool("Write", { file_path, content: "exit 0" }));
    expectDenied(tool("Edit", { file_path, old_string: "a", new_string: "b" }));
  });
});

describe("hookBypassGuard: text that only mentions a bypass is let through", () => {
  it.each([
    "sed -n 1,5p .vite-hooks/pre-push",
    "sed 's/a/b/' .vite-hooks/pre-push > /tmp/x",
    "perl -ne print .vite-hooks/pre-push",
    "cp .vite-hooks/pre-push /tmp/x",
    "sed -i 's#.vite-hooks/pre-push#.vite-hooks/pre-commit#' README.md",
    "grep -rn VP_GIT_HOOKS=0 .",
    "echo VP_GIT_HOOKS=0",
    "git config core.hooksPath 2>/dev/null",
    "hooks=$(git config core.hooksPath); ls $hooks",
    `git commit -F - <<'EOF'\nfix: ${NO_VERIFY} を止める\nEOF`,
    `cat > notes.md <<'EOF'\ngit commit ${NO_VERIFY}\nEOF`,
    "printf 'git commit -m x' > notes.txt; sed -n 's/a/b/p' notes.txt",
    `cat > a.ts <<'EOF'\nconst a = ${SUBSTITUTED};\nEOF`,
    `node -e 'console.log(${SUBSTITUTED})'`,
  ])("lets %s through", (command) => {
    expect(isDenied(command)).toBe(false);
  });
});

describe("hookBypassGuard: ordinary work is let through", () => {
  it.each([
    "git push -u origin claude/project-thread-s8uskv",
    "git push -n origin HEAD",
    "git commit -m 'fix: x'",
    "git commit -am x",
    `git commit -m "フックの ${NO_VERIFY} を止める"`,
    `git commit -m "$(cat <<'EOF'\nfeat: ${NO_VERIFY} と VP_GIT_HOOKS=0 を止める\nEOF\n)"`,
    "git commit -F /tmp/msg.txt",
    "git config core.hooksPath",
    "vp config",
    "vp install",
    "vp run verify",
    "cat .vite-hooks/pre-push",
    "ls -la .vite-hooks .vite-hooks/_",
    "git rm .vite-hooks/pre-commit",
    "git add .vite-hooks/pre-push",
    `echo ${NO_VERIFY}`,
    `grep -rn "${NO_VERIFY}" plugins`,
    `gh api -X POST repos/o/r/pulls -f title=x -f body="${NO_VERIFY} を禁止した"`,
    "gh api -X PUT repos/o/r/pulls/1/merge -f merge_method=squash",
    "gh api repos/o/r/contents/README.md",
    "gh api -X GET repos/o/r/git/refs/heads/main",
    "gh api -X DELETE repos/o/r/git/refs/heads/old-branch",
    "curl -X DELETE https://api.github.com/repos/o/r/git/refs/heads/old-branch",
    "curl -s https://api.github.com/repos/o/r/contents/README.md",
    "VP_GIT_HOOKS=1 git push",
    "ls .husky | xargs echo",
  ])("lets %s through", (command) => {
    expectAllowed(bash(command));
  });

  it("lets edits to the tracked hook scripts and other files through", () => {
    expectAllowed(
      tool("Edit", {
        file_path: `${REPOSITORY}/.vite-hooks/pre-push`,
        old_string: "vp run verify",
        new_string: "vp run verify\nvp exec msch",
      }),
    );
    expectAllowed(tool("Write", { file_path: `${REPOSITORY}/README.md`, content: NO_VERIFY }));
    expectAllowed(tool("Read", { file_path: `${REPOSITORY}/.git/hooks/pre-push` }));
  });

  it("lets read-only GitHub MCP tools through", () => {
    expectAllowed(tool("mcp__github__get_file_contents", {}));
    expectAllowed(tool("mcp__github__create_pull_request", {}));
  });
});
