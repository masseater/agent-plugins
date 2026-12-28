---
name: setup
description: Use when the artifact-share plugin has no host yet, when the artifact_* tools are missing or answer that the key is wrong, or when comments and approvals do not come back to the session. Covers choosing or deploying a host of @r_masseater/artifact-host, creating a key, adding the MCP server, and giving the plugin the address and the key. Not for publishing a page.
---

# setup

The plugin needs a host and a key. The MCP server publishes pages, and the plugin's hook reads what people answered. Both use the same key.

## Find the host

Ask the person whether they already run a host. If they do not, deploy one to their own Cloudflare account with the `deploy-artifact-host` skill in the npm package [`@r_masseater/artifact-host`](https://www.npmjs.com/package/@r_masseater/artifact-host).

## Create the key

Ask the person to open `https://<host>/keys`, sign in as an owner and create a key with the `agent` scope, named after the service that uses it. They enter it themselves in the places below. Never ask for the key in the chat, print it or commit it.

## Give the key to the agent

| Where the agent runs      | MCP server                                                                                                 | Hook                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Claude Code on a computer | `claude mcp add --transport http artifact-share https://<host>/mcp --header "Authorization: Bearer <key>"` | the options of this plugin in `/plugin`                                                           |
| Claude Code in the cloud  | a custom connector for `https://<host>/mcp` with the header `Authorization: Bearer <key>`                  | `ARTIFACT_SHARE_URL` and `ARTIFACT_SHARE_TOKEN` in the environment, whose network allows the host |
| Antigravity               | an entry in `mcp_config.json` with `serverUrl` and `headers`                                               | `ARTIFACT_SHARE_URL` and `ARTIFACT_SHARE_TOKEN` in the environment                                |

Without the hook's settings the plugin stays silent, and the tools still work.

## Names

The hook tells each session which `consumerId` and `notify` to pass. In a claude.ai project the names are the project's id and the thread's id. When a project moves to another account and gets a new id, the first id stays in use: the hook reads it from `/mnt/project-files/.claude-project-expander/home.json`, or from the environment variable `ARTIFACT_SHARE_PROJECT`, which wins. Outside a project the session's own id is the name.

## Completion

- `artifact_search` without arguments returns a list.
- The first prompt of a new session shows a line that starts with `artifact-share:`.
- A comment that the person sends to the AI on a page appears in the session at the next prompt.
