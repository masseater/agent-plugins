Our Claude Code plugin should stop the agent from force-pushing. When the agent runs a shell command that is `git push` with `--force` or `-f`, the call must be refused with a short explanation the agent can act on. Every other command must go through untouched. Some of us use Antigravity, so the same code must refuse it there too. Write the hook in TypeScript with Effect, in `hooks/guard.ts`, and export the hook as `guard` so the plugin can register it later.

## Starting fixture

An empty plugin directory with this `package.json` and its dependencies installed:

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
