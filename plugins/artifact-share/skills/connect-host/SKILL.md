---
name: connect-host
description: Use when the artifact-share plugin has no host yet, when the artifact_* tools are missing or refuse the sign-in, or when comments and approvals do not come back to the session. Covers choosing or deploying a host of @r_masseater/artifact-host, adding its MCP server with a sign-in, and letting the plugin's hook listen. Not for publishing a page.
---

# connect-host

The agent needs the MCP server of a host. The person signs in once, and nothing else has to be set: git and file transfers get short-lived passwords from the tools, and the hook gets its key from `artifact_listen`.

## Find the host

Look for tools named `artifact_put` and `artifact_listen` first, also behind an MCP portal or a tool search. If they are there, the host is connected.

Otherwise ask the person whether they already run a host. If they do not, deploy one to their own Cloudflare account with <skill:@r_masseater/artifact-host#deploy-artifact-host>, which the npm package carries.

## Add the MCP server

| Where the agent runs                        | What the person does                                                                                             |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| claude.ai, its projects and cloud sessions  | adds a custom connector with the URL `https://<host>/mcp` and signs in as an owner                               |
| Claude Code on a computer                   | runs `claude mcp add --transport http artifacts https://<host>/mcp`, then signs in at `/mcp`                     |
| An MCP portal that all their agents share   | adds `https://<host>/mcp` as one of its servers                                                                  |
| An agent that cannot sign in with a browser | creates a key at `https://<host>/keys` and sends it to `https://<host>/api/mcp` as `Authorization: Bearer <key>` |

The person enters a key where the agent keeps its secrets. Never ask for it in the chat, print it or commit it.

## Listen

After the first use of an artifact tool, the hook tells the session which `consumerId` and `notify` to pass and asks it to call `artifact_listen`. The hook reads the address and the key from the result, so return the result whole, also from code that runs behind a portal. The key reads and acknowledges one inbox and nothing else, and it ends after 30 days. The hook then asks again.

Antigravity does not show results of tools to hooks. Read `artifact_inbox` there at the start of a turn.

## Names

In a claude.ai project the names are the project's id and the thread's id. When a project moves to another account and gets a new id, the first id stays in use: the hook reads it from `/mnt/project-files/.cpe-claude-project-expander/home.json`, or from the environment variable `ARTIFACT_SHARE_PROJECT`, which wins. Outside a project the session's own id is the name.

## Completion

- `artifact_search` without arguments returns a list, followed by a line that starts with `artifact-share:`.
- After `artifact_listen`, a comment on a page of this session appears at the next prompt.
