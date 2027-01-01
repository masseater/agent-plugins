# cc-jev-pruner

This plugin keeps Claude's context small: the judge model Clef Flash on Workers AI, called through Cloudflare AI Gateway, drops obsolete tool calls and trims long Bash output, and its MCP server locates the code behind a behavior described in natural language.

- The hooks require the plugin's `cloudflare_account_id` and `cloudflare_api_token` settings, and compaction and output trimming require `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1`.
