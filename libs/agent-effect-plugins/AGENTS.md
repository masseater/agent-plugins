# @r_masseater/agent-effect-plugins

This workspace lets an agent plugin define its hooks with Effect once and generates each agent's plugin manifest and hooks file from the same definitions. The targets are Claude Code, Antigravity and Agent Plugins. Read [PRINCIPLE.md](PRINCIPLE.md) before adding a feature.

- Claude Code's hook model is the internal one: hooks are written against the Claude Agent SDK's events, inputs and answers, and `runHook` translates the input and answer of Antigravity's own format and of Agent Plugins to and from it at run time.
- The Claude Agent SDK's types are the reference for every Claude Code hook event, input and answer. The type tests next to the schemas fail when an SDK update adds or changes one; update the schemas to match, never the tests.
- Antigravity's manifest follows `https://antigravity.google/schemas/v1/plugin.json`, and its hooks file and hook input and answer follow <https://antigravity.google/docs/hooks>. Keep its schemas in `src/antigravity`, apart from Claude Code's in `src/claude`.
- The root `plugin.json` and `hooks.json` follow version 1.1.0 of <https://github.com/agentplugins/agent-plugins-spec>, whose schemas are in `src/agent-plugins`. Antigravity runs those hooks too, but reads its own format from the same root `hooks.json` when `.antigravity-plugin/plugin.json` exists, so `rootHooks` in `plugin.ts` picks one format, and with Antigravity's the root `plugin.json` follows version 1.0.0, which has no hooks.
- Take ideas from cc-hooks-ts only; do not copy its code or depend on it.
- Keep the Agent SDK an optional peer used only for types: it installs a Claude Code binary, and a plugin's hooks must stay quick to install.
- The schemas drop fields they do not know, so a hook keeps working when an agent sends a new field before this package knows it.
