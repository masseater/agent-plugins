# sarashina-equipment

This plugin uses the free beta Sarashina API (`https://api.sarashina.ai`) standalone for Japanese display translation, bidirectional Markdown translation, background workspace embedding and prompt context injection, search candidate reranking, image/diagram reading, pre-publish safety checks, and keyword-biased Japanese ASR transcription.

- Every equipment toggle and the required `sarashina_api_key` (`sensitive: true`) are controlled via `manifest.userConfig` (`CLAUDE_PLUGIN_OPTION_*`) and shared with the bundled `sarashina` MCP server (`mcp/server.ts`).
- Hooks fail open on API errors, `429`, `403`, and timeouts so sessions never stall; only `guard-publish` blocks when `sarashina3-guard` returns `有害`.
- Do not add private-repo guards, `SARASHINA_BASE_URL` overrides, `sarashina3-nano` compression, `sarashina3.2-mini-thinking` supervision, or `sarashina3.2-tts` speech output (rejected in `masseater/masseater.dev#2701`).
