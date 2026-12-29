# cpe-claude-project-expander

This plugin saves what a Claude Project produces to a private repository of its user and continues it in a project of another account.

- Other people use this plugin on its own, so keep the owner's instructions, names, services and other plugins out of it, and never write the name of anyone's private repository.
- Only sessions with `CLAUDE_CODE_PROJECTS_SESSION=1` are touched. A coordinator is told apart from a thread by `mcp__hearthbot__start_thread` in `CLAUDE_CODE_TERMINAL_MCP_TOOLS`.
- A coordinator only writes down what happened, because it may be older than the repository's attachment and its transcript cannot be read. Threads push for it.
- Registration reads what existed before it in a thread, not in the coordinator, because a coordinator keeps everything it reads for the rest of the project.
- Hooks never stop a conversation: a thread that started before the storage repository was attached leaves its records for the next thread with access, and any other failure is counted and kept for the next turn. After every three in a row Claude is told to fix the cause, without reporting it to the owner.
- The version that the memory tools return is the first 12 digits of the SHA-256 of the text. Edits from threads arrive in any order, and this version decides which one comes next.
