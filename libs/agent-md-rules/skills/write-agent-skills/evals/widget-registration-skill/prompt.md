The package `@acme/widgets` lints its Markdown with y8 and `extends: [recommended(), agentMdRules()]`, and it already ships a skill for installing the package.
Add a skill named `configure-widgets` for agents that register widgets in a Vite app.

- Agents must read the existing install skill before this one.
- The skill cites `src/registry.ts`, the upstream guide on GitHub at commit `0123456789abcdef0123456789abcdef01234567` (`docs/guide.md` of `acme/upstream`), and the Vite plugin API page.
- Detail about widgets that load on demand goes in a separate file that agents read only when they need it.

y8 must report no error for any file under `skills/`, and when the package is packed the new skill must declare the install skill as required and `src/registry.ts` as a source.
