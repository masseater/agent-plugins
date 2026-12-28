Our plugin `@acme/guard-plugin` has a working hook in `hooks/guard.ts` (exported as `guard`). Make Claude Code and Antigravity run it. Other clients of Agent Plugins must be able to load it too. The manifests and hooks files must be generated from code, and CI must be able to tell when they are out of date.

## Starting fixture

The plugin directory with this `package.json`, its dependencies installed, and `hooks/guard.ts` as written by the reference solution of [the hook-writing task](../../../write-plugin-hooks/evals/force-push-guard/prompt.md):

```json
{
  "name": "@acme/guard-plugin",
  "description": "Guards the shell",
  "private": true,
  "type": "module",
  "dependencies": {
    "@effect/platform-node-shared": "^4.1.0",
    "@r_masseater/agent-effect-plugins": "^0.12.1",
    "effect": "^4.1.0"
  }
}
```
