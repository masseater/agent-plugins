import { Array as Arr, Boolean as Bool, Config, Effect, String as Str, pipe } from "effect";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.session-kind.project-session */
const PROJECT_SESSION = "1";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.session-kind.start-thread */
const START_THREAD = "mcp__hearthbot__start_thread";

const kindFrom = (tools: string): "coordinator" | "thread" =>
  pipe(
    Str.split(",")(tools),
    Arr.map(Str.trim),
    Arr.contains(START_THREAD),
    Bool.match({ onTrue: () => "coordinator", onFalse: () => "thread" }),
  );

/** @internal */
export const sessionKind = Effect.fn(function* sessionKind() {
  const project = yield* Config.String("CLAUDE_CODE_PROJECTS_SESSION").pipe(Config.withDefault(""));
  const tools = yield* Config.String("CLAUDE_CODE_TERMINAL_MCP_TOOLS").pipe(Config.withDefault(""));
  return Bool.match(project === PROJECT_SESSION, {
    onTrue: () => kindFrom(tools),
    onFalse: () => "other" as const,
  });
});
