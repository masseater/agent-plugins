# plugin-checks

This workspace checks what covers every plugin of the repository: the bundles of `hook-bundle`, the packages that `mod-vendor` writes for the mods, the `claude-code` types that `mod-types` writes, and what `claude plugin validate` and `claude plugin test` report. The rules for the files it writes are in the root `AGENTS.md`.

- The tasks run in this directory and find the repository two levels up.
- The tests named `*.cli.test.ts` start the `claude` of `@anthropic-ai/claude-code` installed here, so the version in the catalog decides which Claude Code the plugins are checked with.
