# The translation of Antigravity's own format

Antigravity sends this format to a plugin whose `plugin.ts` sets `rootHooks: "antigravity"`. By default it sends [the format of Agent Plugins](agent-plugins.md).

`runHook` treats an input that has `hookEventName` and no `hook_event_name` as Antigravity's. It turns that input into the Claude Code input of the matching event, runs the hook, and turns the answer into Antigravity's. The hook code never branches on the agent.

## Events

| Antigravity     | Hook receives      | What the answer becomes                                                                                                                                                                                      |
| --------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SessionStart`  | `SessionStart`     | `additionalContext` is injected as a system message. `source` is always `"startup"`.                                                                                                                         |
| `PreInvocation` | `UserPromptSubmit` | Runs once per prompt, not on every invocation of the turn; the same text sent again is a new prompt. `additionalContext` is injected; `decision: "block"` or `continue: false` end the turn with the reason. |
| `PreToolUse`    | `PreToolUse`       | `allow`, `deny` and `ask` become the decision; `defer` and an empty answer become `allow`; `decision: "block"` becomes `deny`.                                                                               |
| `PostToolUse`   | `PostToolUse`      | Nothing: the answer is dropped. `tool_response` holds only `error` when the call failed.                                                                                                                     |
| `Stop`          | `Stop`             | `decision: "block"` continues the turn with the reason, unless `stop_hook_active` is already true.                                                                                                           |

Every other event, and the function hooks listed in `modules`, exists only in Claude Code. When Antigravity sends an event the hook does not take, the hook answers neutrally: `allow` for `PreToolUse`, nothing otherwise.

Antigravity goes on when a hook fails or runs out of time. For a hook with `onFailure: "block"`, the generated command answers in its place: `deny` on `PreToolUse`, and the end of the turn on `PreInvocation`. It also gets a limit of 27 seconds when it has no `timeout`, just below Antigravity's 30.

`UserPromptSubmit` remembers the last prompt and its `invocationNum` per conversation and hook file in the SQLite database `agent-effect-plugins/pre-invocation.db` under the cache directory (`$XDG_CACHE_HOME`, or `~/.cache`). When that database cannot be used, the hook runs on every invocation and logs a warning to stderr; the turn goes on.

## Tools

| Claude Code name        | Antigravity tool                       | Name the hook receives  |
| ----------------------- | -------------------------------------- | ----------------------- |
| `Bash`                  | `run_command`                          | `Bash`                  |
| `Read`                  | `read_file`                            | `Read`                  |
| `Write`                 | `write_file`                           | `Write`                 |
| `Edit`                  | `edit_file`                            | `Edit`                  |
| `WebSearch`             | `search_web`                           | `WebSearch`             |
| `AskUserQuestion`       | `ask_question`                         | `AskUserQuestion`       |
| `Skill`                 | `lookup_skill`, `lookup_skills`        | `Skill`                 |
| `mcp__<server>__<tool>` | `call_mcp_tool`, `mcp_<server>_<tool>` | `mcp__<server>__<tool>` |

Antigravity has no counterpart of the other tools, such as `Glob`, `Grep`, `NotebookEdit` and `WebFetch`: they are left out of its `hooks.json`, and a hook that lists nothing else does not run there. Antigravity searches files through `run_command`, so a guard that watches `Grep` must list `Bash` too.

`mcp_<server>_<tool>` does not say where the server's name ends when a name has an underscore. The hook gets the name that its `tools` or `matcher` accepts, so a hook for `mcp__my_server__push` runs for `mcp_my_server_push`. A hook that lists no tools gets the shortest server name, `mcp__my__server_push`, so list the tool instead of comparing `tool_name` in the code. `call_mcp_tool` gives both names and is never ambiguous.

`tool_input` carries only the fields Antigravity sends:

- `Bash`: `command` (from `CommandLine`).
- `Read`: `file_path` (from `Path`), `offset` (from `StartLine`) and `limit` (the number of lines up to and including `EndLine`).
- `Write`: `file_path` and `content` (from `Content`).
- `Edit`: `file_path`, `old_string` (from `Target`) and `new_string` (from `Replacement`); never `replace_all`.
- An MCP tool: the call's `Arguments`.

Read optional Claude Code fields, such as `description` of `Bash`, as possibly absent.

A raw `matcher` follows Claude Code's rules, so a list of plain names, such as `Edit|mcp__github__push`, is translated like `tools`. Any other matcher is a regular expression: Antigravity's `hooks.json` gets the tools whose Claude Code name above it matches, plus every MCP tool when it contains the letters MCP in lower case, and the hook answers neutrally for a tool that the expression does not match. A `SessionStart` matcher is compared with `source`, so `matcher: "compact"` never runs the hook in Antigravity.

`continue: false` ends the turn only from `UserPromptSubmit`. As in Claude Code, it does not block a tool call, and Antigravity has no way to end the turn there: return `deny` as well.
