# artifact-share

This plugin connects Claude Code and Antigravity to a host of `libs/artifact-host`.

- The hook uses only `POST /api/inbox/poll` and `POST /api/inbox/ack` of the host. It keeps its own small schemas in `hooks/lib/inbox.ts`, so that the plugin does not install the package. Change them together with the package's contract.
- The hook fails open: a missing setting, an error or two seconds without an answer never stop a prompt or a turn.
- It prints only the events that its own acknowledgement claimed, because sessions with the same name can run at the same time.
- Text from other people is quoted as data, and text flagged as an injection never reaches the session.
- `consumerId` and `notify` hold the id that the claude.ai project had when it was first created, whatever account runs it.
