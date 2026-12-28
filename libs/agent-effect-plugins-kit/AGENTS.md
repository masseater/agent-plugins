# @r_masseater/agent-effect-plugins-kit

This workspace holds what plugins written with `@r_masseater/agent-effect-plugins` need beyond the plugin formats.

- Add only what two or more plugins use. What one plugin needs stays in that plugin.
- This package depends on `@r_masseater/agent-effect-plugins`, never the other way round. What a plugin format defines belongs there.
- `./dependency-install` runs only when the plugin's files are generated. `./history` and `./shell` run inside installed hooks and mods, so they import no Node.js module and stay quick to install.
- Keep `launchesIn` the only export of `./shell`. A new way to start a program, such as another wrapper, becomes a case behind it, with a test of a line that uses it. Read the syntax tree that `unbash` builds, never the text of the line.
