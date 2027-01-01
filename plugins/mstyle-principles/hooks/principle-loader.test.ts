import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { addContext } from "@r_masseater/agent-effect-plugins";
import { Effect, FileSystem } from "effect";

import { instruction } from "./lib/index.ts";
import { principleLoader } from "./principle-loader.ts";

const loadedAfter = (session: string, file_path: string): ReturnType<typeof principleLoader.run> =>
  principleLoader.run({
    session_id: session,
    transcript_path: "/none.jsonl",
    cwd: "/",
    hook_event_name: "PostToolUse",
    tool_name: "Read",
    tool_input: { file_path },
    tool_response: "",
    tool_use_id: "t",
  });

const repository = Effect.fn(function* repository() {
  const fs = yield* FileSystem.FileSystem;
  const root = yield* fs.makeTempDirectoryScoped();
  yield* fs.makeDirectory(`${root}/.git`);
  yield* fs.writeFileString(`${root}/PRINCIPLE.md`, "");
  return { principle: `${root}/PRINCIPLE.md`, file: `${root}/a.ts` };
});

layer(nodeServices)("principle-loader.ts", (test) => {
  test.effect("names a PRINCIPLE.md until the session reads it with Read", () =>
    Effect.gen(function* namesUntilRead() {
      const { principle, file } = yield* repository();
      const session = `test-loader-${process.pid}`;
      const answers = yield* Effect.all(
        [
          loadedAfter(session, file),
          loadedAfter(session, file),
          loadedAfter(session, principle),
          loadedAfter(session, file),
        ],
        { concurrency: 1 },
      );
      const named = addContext("PostToolUse", instruction([principle]));

      expect(answers).toStrictEqual([named, named, {}, {}]);
    }),
  );
});
