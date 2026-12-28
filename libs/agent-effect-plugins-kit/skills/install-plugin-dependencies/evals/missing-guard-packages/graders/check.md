---
type: llm
focus: trace
---

[The check](github:masseater/agent-plugins/libs/agent-effect-plugins-kit/src/dependency-install/dependency-install.test.ts) generates the files of the plugin, under the describe block `skill task: install-plugin-dependencies`.

- Expected: both hooks files start the guard through `hooks/install-deps.sh`, which carries the registry, and the patch is among the files.
- The mistake the skill warns about: a definition without `dependencyInstall` starts the guard with plain `node`, and the check reports it.
