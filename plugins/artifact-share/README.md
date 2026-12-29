# artifact-share

Shares the pages that an AI agent makes at fixed URLs on your own [`@r_masseater/artifact-host`](../../libs/artifact-host/README.md), and brings the comments, answers and approvals of people back into the session. It works in Claude Code and Antigravity.

```sh
/plugin marketplace add masseater/agent-plugins
/plugin install artifact-share@masseater
```

Node.js 26 or later is required. Connect the MCP server of the host, `https://<host>/mcp`, and sign in as an owner. There is no key or address to set in the plugin. `/artifact-share:connect-host` covers the other ways to connect.

## What the hook does

| When                              | What the session gets                                                                                                            |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| The first use of an artifact tool | The names to pass to the tools, and the request to call `artifact_listen`, so that answers come back. Repeated after compaction. |
| `artifact_listen`                 | Nothing. The hook keeps the address of the host and a key that reads only this session's inbox.                                  |
| Every prompt after that           | What people did since the last one                                                                                               |
| The end of a turn after that      | Feedback that needs work, which continues the turn once                                                                          |
| The host is slow                  | Nothing. It waits two seconds at most.                                                                                           |

A session that uses no artifact tool gets nothing. An event is shown to one session only and only once. Text that looks like a prompt injection is left out. Antigravity does not show the results of tools to hooks, so its sessions read `artifact_inbox` themselves.

The environment variable `ARTIFACT_SHARE_PROJECT` names the sessions of one project together, in place of the id of the claude.ai project.

## Skills

<!-- skills:generated -->

| 呼び出し                         | 使う場面                                                                                                                                                                                                                                    | 本体のスキル |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `/artifact-share:connect-host`   | Use when the artifact-share plugin has no host yet, when the artifact_* tools are missing or refuse the sign-in, or when comments and approvals do not come back to the session.                                                            |              |
| `/artifact-share:share-artifact` | Use when a person should look at, comment on, choose from or approve something an agent made, such as a report, mock-up, comparison or dashboard, through the artifact_* tools, or when another agent must read such a page or its answers. |              |

<!-- /skills:generated -->
