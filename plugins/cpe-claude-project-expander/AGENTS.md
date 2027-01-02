# cpe-claude-project-expander

This plugin saves what a Claude Project produces to a private repository of its user and keeps it in step with the projects of other accounts that do the same work.

- Other people use this plugin on its own, so keep the owner's instructions, names, services and other plugins out of it, and never write the name of anyone's private repository.
- Only sessions with `CLAUDE_CODE_PROJECTS_SESSION=1` are touched. A coordinator is told apart from a thread by `mcp__hearthbot__start_thread` in `CLAUDE_CODE_TERMINAL_MCP_TOOLS`.
- A coordinator only writes down what happened, because it may be older than the repository's attachment and its transcript cannot be read. Threads push for it.
- Registration reads what existed before it in a thread, not in the coordinator, because a coordinator keeps everything it reads for the rest of the project.
- Projects that share a record are equals: none of them stops, turns read-only or wins over another. What only one side changed is taken as it is, and what both sides changed stays on both until Claude puts it together.
- Hooks cannot write the memory or the instructions of a project, because only tools inside a session can. Each project keeps a copy of its own under `mirrors/`, and what it says there counts as its answer only when it wrote the whole text after Claude was told of the other version.
- A tool of Claude Projects that is given `project_id` answers about another project. Its call stays in the turn, and nothing else in the record may be built from it.
- An archived project cannot report that it was archived. Another project of the same account reads `list_projects`, and only a member of that account can be marked from it.
- Hooks never stop a conversation: a thread that started before the storage repository was attached leaves its records for the next thread with access, and any other failure is counted and kept for the next turn. After every three in a row Claude is told to fix the cause, without reporting it to the owner.
- The version that the memory tools return is the first 12 digits of the SHA-256 of the text. Edits from threads arrive in any order, and this version decides which one comes next.
- The secret rules match a token only between the delimiters that source code has, and a conversation puts tokens next to Japanese, tags, escaped line breaks and line wraps. `hooks/views.ts` rewrites the text for the scan so that the rules still match there. Fix a leak by adding its shape to `hooks/redact.test.ts`.
