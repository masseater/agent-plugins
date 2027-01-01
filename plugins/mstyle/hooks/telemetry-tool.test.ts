import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, ConfigProvider, Effect, pipe } from "effect";

import { readSpool } from "./lib/index.ts";
import { telemetryTool } from "./telemetry-tool.ts";

const spooledWith = Effect.fn(function* spooledWith(
  session: string,
  env: Readonly<Record<string, string>>,
) {
  yield* telemetryTool
    .run({
      session_id: session,
      transcript_path: "/none.jsonl",
      cwd: "/r",
      hook_event_name: "PostToolUse",
      tool_name: "Read",
      tool_input: { file_path: "a.ts" },
      tool_response: "the text of the file",
      tool_use_id: "t",
    })
    .pipe(Effect.provideService(ConfigProvider.ConfigProvider, ConfigProvider.fromEnvRecord(env)));
  const rows = yield* readSpool(session);
  return pipe(
    rows,
    Arr.map(({ line }) => line),
    Arr.join("\n"),
  );
});

layer(nodeServices)("telemetry-tool.ts", (test) => {
  test.effect("spools the path and not the content, only where a destination is set", () =>
    Effect.gen(function* spoolsPath() {
      const session = `test-telemetry-tool-${process.pid}`;
      const off = yield* spooledWith(`${session}-off`, {});
      const on = yield* spooledWith(session, { AGENT_TELEMETRY_URL: "https://a.example" });

      expect(off).toBe("");
      expect(on).toContain('"paths":["/r/a.ts"]');
      expect(on).not.toContain("the text of the file");
    }),
  );
});
