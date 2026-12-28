import { describe, expect, it } from "vite-plus/test";

import { launchedScripts } from "./launched.ts";

/** @hime5 agent-effect-plugins.test.launched.launcher */
const LAUNCHER = `\${CLAUDE_PLUGIN_ROOT}/hooks/start.sh`;

const hook = (args: readonly string[]): unknown => ({ type: "command", command: "sh", args });

describe("launchedScripts", () => {
  it("lists the modules and the scripts that a launcher starts for hooks and MCP servers", () => {
    const hooks = {
      modules: ["./register.ts"],
      hooks: {
        SessionStart: [
          { hooks: [hook([LAUNCHER, "session-start.ts", "--process-timeout=9000ms"])] },
        ],
        PreToolUse: [
          {
            matcher: "^Bash$",
            hooks: [hook([LAUNCHER, "guard.ts"]), hook([LAUNCHER, "session-start.ts"])],
          },
        ],
      },
    };
    const manifest = {
      name: "plugin",
      mcpServers: { search: { command: "sh", args: [LAUNCHER, "../search/server.ts"] } },
    };

    expect(launchedScripts(hooks, manifest)).toStrictEqual([
      "hooks/guard.ts",
      "hooks/register.ts",
      "hooks/session-start.ts",
      "search/server.ts",
    ]);
  });

  it("lists nothing for a command that no launcher starts or a file it cannot read", () => {
    const hooks = { hooks: { Stop: [{ hooks: [hook(["node", "hooks/stop.ts"])] }] } };

    expect([
      launchedScripts(hooks, { name: "plugin" }),
      launchedScripts("not json", "not json"),
    ]).toStrictEqual([[], []]);
  });
});
