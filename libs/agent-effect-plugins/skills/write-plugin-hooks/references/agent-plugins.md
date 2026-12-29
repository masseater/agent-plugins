# The Agent Plugins translation

`runHook` treats an input that has `hook_event_name` and no `transcript_path` as one of [Agent Plugins 1.1.0](https://github.com/agentplugins/agent-plugins-spec/blob/3d00b03add3144cf21697ece5b233cb2af41d886/spec/1.1.0.md). It turns that input into the Claude Code input of the same event, runs the hook, and turns the answer back. The hook code never branches on the client.

## Events

| Event              | What the hook receives                                                                              | What the answer becomes                                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SessionStart`     | `source` is always `"startup"`                                                                      | `additionalContext` becomes `additional_context`                                                                                                                        |
| `UserPromptSubmit` | `prompt`                                                                                            | `additionalContext` becomes `additional_context`; `decision: "block"` and `continue: false` deny the prompt with the reason                                             |
| `PreToolUse`       | the tool call below                                                                                 | `deny` and `decision: "block"` deny the call, `allow` allows it; `ask`, `defer` and an `allow` that carries `updatedInput` give no opinion, so the client asks as usual |
| `PostToolUse`      | the tool call below, with the profile's `result` or else the client's own result as `tool_response` | `additionalContext` and the reason of a block become `additional_context`                                                                                               |
| `Stop`             | `stop_hook_active` from `continuation_active`                                                       | `decision: "block"` continues the turn with the reason, unless `stop_hook_active` is already true                                                                       |

`transcript_path` is always empty, because Agent Plugins has none. A tool call that failed also reaches `PostToolUse`; there is no `PostToolUseFailure`. Every other event, and the function hooks listed in `modules`, exists only in Claude Code.

A client goes on when a hook fails or runs out of time. For a hook with `onFailure: "block"`, the generated command answers `deny` in its place on `PreToolUse` and `UserPromptSubmit`, and it stops the hook after 27 seconds at the latest, just below the limit of 30 seconds in Antigravity.

## Tools

The hook receives the Claude Code name and fields that the call's `tool_profile` stands for, on top of the client's own fields:

| Profile                 | Name the hook receives                                                              | Fields in `tool_input`                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `shell`                 | `Bash`                                                                              | `command`                                                                                                |
| `file.read`             | `Read`                                                                              | `file_path`                                                                                              |
| `file.modify`           | `Write` for a written file and the new path of a moved one, `Edit` for the others   | `file_path`; `content`, `old_string` and `new_string` are empty unless the client's own fields give them |
| `web.fetch`             | `WebFetch`                                                                          | `url`                                                                                                    |
| `web.search`            | `WebSearch`                                                                         | `query`                                                                                                  |
| a tool of an MCP server | the client's own name if it starts with `mcp__`, or else `mcp__<that name>__<tool>` | the arguments of the tool                                                                                |

The profile of an MCP tool does not name its server, so match such a tool by the end of its name, such as `mcp__.*push_files$`.

A call that changes several files or runs several searches runs the hook once for each. One denial denies the call, and it is allowed only when every answer allows it.

Antigravity sends no profile for its own tools. They get the names and fields in [the translation of its own format](antigravity.md#tools). Any other tool without a profile keeps the client's name and fields.

The hooks file has no matcher, so a client starts the hook for every tool call. The hook stays silent for a call that its `tools` or `matcher` does not list.
