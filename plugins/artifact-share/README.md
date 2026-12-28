# artifact-share

Shares the pages that an AI agent makes at fixed URLs on your own [`@r_masseater/artifact-host`](../../libs/artifact-host/README.md), and brings the comments, answers and approvals of people back into the session. It works in Claude Code and Antigravity.

```sh
/plugin marketplace add masseater/agent-plugins
/plugin install artifact-share@masseater
```

Node.js 26 or later is required. Run `/artifact-share:connect-host` to connect a host.

## What the hook does

| When                        | What the session gets                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| The first prompt            | The names to pass to the tools, so that answers come back to this session. Repeated after compaction. |
| Every prompt                | What people did since the last one                                                                    |
| The end of a turn           | Feedback that needs work, which continues the turn once                                               |
| The host is slow or not set | Nothing. It waits two seconds at most.                                                                |

An event is shown to one session only and only once. Text that looks like a prompt injection is left out.

## Settings

| Option         | Environment variable     | Meaning                                                                                 |
| -------------- | ------------------------ | --------------------------------------------------------------------------------------- |
| `server_url`   | `ARTIFACT_SHARE_URL`     | Address of the host                                                                     |
| `access_token` | `ARTIFACT_SHARE_TOKEN`   | Key with the `agent` scope from the page `/keys`                                        |
|                | `ARTIFACT_SHARE_PROJECT` | Name shared by the sessions of one project, in place of the id of the claude.ai project |

## Skills

<!-- skills:generated -->

| 呼び出し                         | 使う場面                                                                                                                                                                                                                                    | 本体のスキル |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `/artifact-share:connect-host`   | Use when the artifact-share plugin has no host yet, when the artifact_* tools are missing or answer that the key is wrong, or when comments and approvals do not come back to the session.                                                  |              |
| `/artifact-share:share-artifact` | Use when a person should look at, comment on, choose from or approve something an agent made, such as a report, mock-up, comparison or dashboard, through the artifact_* tools, or when another agent must read such a page or its answers. |              |

<!-- /skills:generated -->
